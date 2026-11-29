package com.aurelia.library.config;

import com.aurelia.library.entity.Book;
import com.aurelia.library.entity.User;
import com.aurelia.library.entity.UserRole;
import com.aurelia.library.repository.BookRepository;
import com.aurelia.library.repository.BorrowRecordRepository;
import com.aurelia.library.repository.ReviewRepository;
import com.aurelia.library.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private static final Set<String> LEGACY_ENGLISH_TITLES = Set.of(
            "The Orchard Beyond Winter",
            "The Clockmaker's Cipher",
            "Harbor of Letters",
            "Starlight and Gravity",
            "Empire at River's Bend",
            "Systems in Motion",
            "In the Footsteps of Aster",
            "Crown of Emberglass",
            "Learning by Lantern",
            "Glass City Protocol",
            "Rain Over Red Market",
            "The Warmth Between Pages"
    );

    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final BorrowRecordRepository borrowRecordRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;
    private final boolean seedEnabled;

    public DataSeeder(
            BookRepository bookRepository,
            UserRepository userRepository,
            BorrowRecordRepository borrowRecordRepository,
            ReviewRepository reviewRepository,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbcTemplate,
            @Value("${app.seed.enabled:true}") boolean seedEnabled
    ) {
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
        this.borrowRecordRepository = borrowRecordRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
        this.seedEnabled = seedEnabled;
    }

    @Override
    @Transactional
    public void run(String... args) {
        ensureStatusColumnSupportsAllStatuses();

        if (!seedEnabled) {
            return;
        }

        seedDefaultAdmin();

        // Replace legacy English dummy books if present
        List<Book> existingBooks = bookRepository.findAll();
        boolean hasLegacyEnglish = existingBooks.stream()
                .anyMatch(b -> LEGACY_ENGLISH_TITLES.contains(b.getTitle()));
        if (hasLegacyEnglish) {
            for (Book old : existingBooks) {
                if (LEGACY_ENGLISH_TITLES.contains(old.getTitle())) {
                    reviewRepository.deleteByBookId(old.getId());
                    borrowRecordRepository.deleteByBookId(old.getId());
                    bookRepository.delete(old);
                }
            }
            bookRepository.flush();
            log.info("Removed legacy English dummy books.");
        }

        List<Book> myanmarBooks = List.of(
            new Book(
                "မြိုင်ရာဇာ တွတ်ပီ",
                "ဆွေမင်း (ဓနုဖြူ)",
                "ကာတွန်း",
                "မြန်မာ့ကာတွန်းလောက၏ အကျော်ကြားဆုံး မုဆိုးကြီး တွတ်ပီနှင့် ဗိုက်ကလေးတို့၏ တောတွင်းစွန့်စားခန်းများနှင့် ဟာသဇာတ်လမ်းများ။",
                "/covers/twat-pi.jpg",
                8, 6
            ),
            new Book(
                "ဘိုဘိုနှင့် အီးတီ",
                "ကာတွန်း မင်းဇော်",
                "ကာတွန်း",
                "ဉာဏ်ကောင်းပြီး စပ်စုတတ်သော ဘိုဘိုနှင့် ဂြိုဟ်သားလေး အီးတီတို့၏ ဟာသနှင့် စိတ်ကူးယဉ်စွန့်စားခန်း ရုပ်ပြကာတွန်းပေါင်းချုပ်။",
                "/covers/bobo-et.jpg",
                7, 5
            ),
            new Book(
                "အမှတ်တရ",
                "ဂျူး",
                "ဝတ္ထုရှည်",
                "ဆေးကျောင်းသားဘဝ၏ ချစ်ခြင်းမေတ္တာ၊ နာကျင်မှုနှင့် ဘဝရွေးချယ်မှုများကို နက်ရှိုင်းစွာ ဖော်ကျူးထားသော မြန်မာ့ခေတ်သစ် ဂန္ထဝင်ဝတ္ထုရှည်။",
                "/covers/ah-hmat-ta-ya.jpg",
                6, 3
            ),
            new Book(
                "ဓားတောင်ကိုကျော်၍ မီးပင်လယ်ကိုဖြတ်မည်",
                "မြသန်းတင့်",
                "ဝတ္ထုရှည်",
                "ကိုလိုနီခေတ်အတွင်း မြန်မာ့လူမှုဘဝနှင့် လွတ်လပ်ရေးကြိုးပမ်းမှုနောက်ခံပေါ်တွင် ရေးဖွဲ့ထားသော သမိုင်းဝင် ဂန္ထဝင်ဝတ္ထုကြီး။",
                "/covers/da-taung.jpg",
                5, 0
            ),
            new Book(
                "မအိမ်ကံ",
                "ခင်ခင်ထူး",
                "ဝတ္ထုရှည်",
                "အညာကျေးလက်ဒေသ၏ ဓလေ့စရိုက်၊ အမျိုးသမီးတစ်ဦး၏ မာနနှင့် ဘဝအလှည့်အပြောင်းများကို အသက်ဝင်စွာ ပုံဖော်ထားသော နာမည်ကြီးဝတ္ထုရှည်။",
                "/covers/ma-eain-kan.jpg",
                6, 4
            ),
            new Book(
                "ရယ်မောခြင်းလက်ကျန်",
                "မင်းလူ",
                "ဝတ္ထုတိုပေါင်းချုပ်",
                "နေ့စဉ်လူမှုဘဝ၏ ဟာသနှင့် သရော်ချက်များကို ပါးနပ်စွာ ရေးသားထားသော ဆရာမင်းလူ၏ ရသမြောက် ဝတ္ထုတိုပေါင်းချုပ်။",
                "/covers/min-lu-stories.jpg",
                7, 5
            ),
            new Book(
                "ရွှေဖိနပ်မှာ အစိမ်းရောင်ကြက်ခြေခတ်နဲ့ ကောင်မလေး",
                "တာရာမင်းဝေ",
                "ဝတ္ထုတိုပေါင်းချုပ်",
                "ကဗျာဆန်သော စကားလုံးများ၊ စိတ်ကူးယဉ်ဆန်သော အတွေးအခေါ်များဖြင့် လူငယ်များကြား ထင်ရှားလှသော ဝတ္ထုတိုများစုစည်းမှု။",
                "/covers/tara-min-wai.jpg",
                6, 2
            ),
            new Book(
                "ကိုယ်ကျင့်အဘိဓမ္မာ",
                "အရှင်ဇနကာဘိဝံသ",
                "ဒဿန",
                "စိတ်၊ စေတသိက်တို့၏ သဘာဝနှင့် နေ့စဉ်ဘဝတွင် ကျင့်သုံးနိုင်သော ကိုယ်ကျင့်တရားဆိုင်ရာ ဗုဒ္ဓအဘိဓမ္မာ အခြေခံကျမ်း။",
                "/covers/abhidhamma.jpg",
                9, 7
            ),
            new Book(
                "ခရောင်းလမ်းကို ဖြတ်ကျော်ခြင်း",
                "နန္ဒာသိန်းဇံ",
                "ဒဿန",
                "ဘဝအခက်အခဲများကို ဉာဏ်ပညာနှင့် စိတ်ဓာတ်ခွန်အားဖြင့် ကျော်ဖြတ်နည်းများကို ဖော်ပြထားသော မြန်မာ့နာမည်ကြီး ဒဿနစာအုပ်။",
                "/covers/nanda-thein-zan.jpg",
                5, 3
            ),
            new Book(
                "နှလုံးသားအာဟာရ",
                "ဖေမြင့်",
                "ဒဿန",
                "စိတ်ခွန်အားဖြစ်စေသော ဘဝအတွေ့အကြုံများနှင့် အတွေးအမြင်ကောင်းများကို စုစည်းတင်ပြထားသော ရသနှင့် အတွေးအခေါ်စာအုပ်။",
                "/covers/pe-myint-heart.jpg",
                8, 6
            ),
            new Book(
                "လေရူးသုန်သုန် (Gone with the Wind)",
                "မြသန်းတင့် (ဘာသာပြန်)",
                "ဘာသာပြန်",
                "Margaret Mitchell ၏ ကမ္ဘာကျော်ဝတ္ထုကြီးကို ဆရာမြသန်းတင့်က မြန်မာ့စာပေလက်ရာမြောက်စွာ ပြန်ဆိုထားသော အမျိုးသားစာပေဆုရ ဘာသာပြန်ဝတ္ထု။",
                "/covers/gone-with-wind.jpg",
                5, 0
            ),
            new Book(
                "ဘေဘီလုံမှာ အချမ်းသာဆုံးပုဂ္ဂိုလ် (The Richest Man in Babylon)",
                "ဖေမြင့် (ဘာသာပြန်)",
                "ဘာသာပြန်",
                "George S. Clason ၏ ငွေကြေးစီမံခန့်ခွဲမှုနှင့် ကြွယ်ဝချမ်းသာခြင်းအခြေခံနိယာမများကို ပုံပြင်ဆန်ဆန် ဘာသာပြန်ဆိုထားသော ကမ္ဘာကျော်စာအုပ်။",
                "/covers/babylon.jpg",
                7, 4
            )
        );

        if (bookRepository.count() == 0) {
            bookRepository.saveAll(myanmarBooks);
            log.info("Seeded {} Myanmar books into the database.", myanmarBooks.size());
            return;
        }

        // Sync updated PNG cover paths for existing Myanmar books
        Map<String, Book> existingByTitle = bookRepository.findAll().stream()
                .collect(Collectors.toMap(Book::getTitle, Function.identity(), (a, b) -> a));
        int updated = 0;
        for (Book seed : myanmarBooks) {
            Book existing = existingByTitle.get(seed.getTitle());
            if (existing != null && !seed.getCoverImage().equals(existing.getCoverImage())) {
                existing.setCoverImage(seed.getCoverImage());
                bookRepository.save(existing);
                updated++;
            }
        }
        if (updated > 0) {
            log.info("Updated {} book cover paths to illustrated PNG covers.", updated);
        }
    }

    private void ensureStatusColumnSupportsAllStatuses() {
        try {
            jdbcTemplate.execute("ALTER TABLE borrow_records MODIFY COLUMN status VARCHAR(20) NOT NULL");
            log.info("Ensured borrow_records.status column is VARCHAR(20).");
        } catch (Exception ignored) {
            // H2 or already compatible schema
        }
    }

    private void seedDefaultAdmin() {
        String adminEmail = "admin@aurelia.lib";
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = new User();
            admin.setName("Chief Librarian");
            admin.setEmail(adminEmail);
            admin.setPhone("09000000000");
            admin.setPasswordHash(passwordEncoder.encode("admin1234"));
            admin.setMemberId("LIB-ADMIN-0001");
            admin.setRole(UserRole.ADMIN);
            userRepository.save(admin);
            log.info("Seeded default admin account: {} / admin1234", adminEmail);
        }
    }
}
