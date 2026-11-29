package com.aurelia.library.service;

import com.aurelia.library.dto.AdminBorrowDto;
import com.aurelia.library.dto.AdminMemberDto;
import com.aurelia.library.dto.AdminStatsDto;
import com.aurelia.library.dto.BookDto;
import com.aurelia.library.dto.BookUpsertRequest;
import com.aurelia.library.entity.Book;
import com.aurelia.library.entity.BorrowRecord;
import com.aurelia.library.entity.BorrowStatus;
import com.aurelia.library.entity.User;
import com.aurelia.library.exception.ApiException;
import com.aurelia.library.repository.BookRepository;
import com.aurelia.library.repository.BorrowRecordRepository;
import com.aurelia.library.repository.ReviewRepository;
import com.aurelia.library.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class AdminService {

    private static final long DAY_MILLIS = 86_400_000L;
    private static final int LOAN_DAYS = 7;
    private static final int FINE_PER_DAY = 1000;

    private final BookRepository bookRepository;
    private final BorrowRecordRepository borrowRecordRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;

    public AdminService(
            BookRepository bookRepository,
            BorrowRecordRepository borrowRecordRepository,
            UserRepository userRepository,
            ReviewRepository reviewRepository
    ) {
        this.bookRepository = bookRepository;
        this.borrowRecordRepository = borrowRecordRepository;
        this.userRepository = userRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public AdminStatsDto getStats() {
        List<Book> books = bookRepository.findAll();
        long totalBooks = books.size();
        long totalCopies = books.stream().mapToLong(Book::getTotalCopies).sum();
        long availableCopies = books.stream().mapToLong(Book::getAvailableCopies).sum();
        long totalMembers = userRepository.count();

        Instant now = Instant.now();
        List<BorrowRecord> borrows = borrowRecordRepository.findAll();

        long activeBorrows = 0;
        long overdueBorrows = 0;
        long unpaidFine = 0;
        long collectedFine = 0;

        for (BorrowRecord r : borrows) {
            int od = r.getStatus() == BorrowStatus.BORROWED
                    ? calculateOverdueDays(r.getDueDate(), now)
                    : r.getOverdueDays();
            int fine = r.getStatus() == BorrowStatus.BORROWED ? od * FINE_PER_DAY : r.getFineAmount();

            if (r.getStatus() == BorrowStatus.BORROWED) {
                activeBorrows++;
                if (od > 0) overdueBorrows++;
            }
            if (fine > 0) {
                if (r.isFinePaid()) {
                    collectedFine += fine;
                } else {
                    unpaidFine += fine;
                }
            }
        }

        return new AdminStatsDto(
                totalBooks,
                totalCopies,
                availableCopies,
                totalMembers,
                activeBorrows,
                overdueBorrows,
                unpaidFine,
                collectedFine
        );
    }

    @Transactional
    public BookDto createBook(BookUpsertRequest req) {
        if (req.availableCopies() > req.totalCopies()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Available copies cannot exceed total copies");
        }
        Book book = new Book(
                req.title().trim(),
                req.author().trim(),
                req.genre().trim(),
                req.description().trim(),
                req.coverImage().trim(),
                req.totalCopies(),
                req.availableCopies()
        );
        return BookDto.from(bookRepository.save(book));
    }

    @Transactional
    public BookDto updateBook(Long id, BookUpsertRequest req) {
        if (req.availableCopies() > req.totalCopies()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "Available copies cannot exceed total copies");
        }
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found"));

        book.setTitle(req.title().trim());
        book.setAuthor(req.author().trim());
        book.setGenre(req.genre().trim());
        book.setDescription(req.description().trim());
        book.setCoverImage(req.coverImage().trim());
        book.setTotalCopies(req.totalCopies());
        book.setAvailableCopies(req.availableCopies());

        return BookDto.from(bookRepository.save(book));
    }

    @Transactional
    public void deleteBook(Long id) {
        if (!bookRepository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Book not found");
        }
        if (borrowRecordRepository.existsByBookIdAndStatusIn(id, List.of(BorrowStatus.RESERVED, BorrowStatus.BORROWED))) {
            throw new ApiException(HttpStatus.CONFLICT, "Cannot delete a book with active reservations or borrows");
        }
        reviewRepository.deleteByBookId(id);
        borrowRecordRepository.deleteByBookId(id);
        bookRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<AdminBorrowDto> getAllBorrows() {
        Instant now = Instant.now();
        return borrowRecordRepository.findAllWithUserAndBookOrderByBorrowDateDesc().stream()
                .map(r -> {
                    int od = r.getStatus() == BorrowStatus.BORROWED
                            ? calculateOverdueDays(r.getDueDate(), now)
                            : r.getOverdueDays();
                    int fine = r.getStatus() == BorrowStatus.BORROWED
                            ? od * FINE_PER_DAY
                            : r.getFineAmount();
                    return AdminBorrowDto.from(r, od, fine);
                })
                .toList();
    }

    @Transactional
    public AdminBorrowDto markFinePaid(Long borrowId) {
        BorrowRecord record = borrowRecordRepository.findByIdWithUserAndBook(borrowId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found"));

        Instant now = Instant.now();
        int od = record.getStatus() == BorrowStatus.BORROWED
                ? calculateOverdueDays(record.getDueDate(), now)
                : record.getOverdueDays();
        int fine = record.getStatus() == BorrowStatus.BORROWED
                ? od * FINE_PER_DAY
                : record.getFineAmount();

        if (fine <= 0) {
            throw new ApiException(HttpStatus.CONFLICT, "This borrow record has no fine to settle");
        }

        record.setFinePaid(true);
        if (record.getStatus() == BorrowStatus.RETURNED && record.getFineAmount() == 0) {
            record.setFineAmount(fine);
        }
        BorrowRecord saved = borrowRecordRepository.save(record);
        return AdminBorrowDto.from(saved, od, fine);
    }

    @Transactional(readOnly = true)
    public AdminBorrowDto lookupByPickupCode(String code) {
        if (code == null || code.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Pickup code is required");
        }
        String normalized = code.trim();
        BorrowRecord record = borrowRecordRepository.findByPickupCodeWithUserAndBook(normalized)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No reservation or loan found for code: " + normalized));

        Instant now = Instant.now();
        int od = record.getStatus() == BorrowStatus.BORROWED
                ? calculateOverdueDays(record.getDueDate(), now)
                : record.getOverdueDays();
        int fine = record.getStatus() == BorrowStatus.BORROWED
                ? od * FINE_PER_DAY
                : record.getFineAmount();
        return AdminBorrowDto.from(record, od, fine);
    }

    @Transactional
    public AdminBorrowDto confirmPickup(Long borrowId) {
        BorrowRecord record = borrowRecordRepository.findByIdWithUserAndBook(borrowId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Reservation not found"));

        if (record.getStatus() != BorrowStatus.RESERVED) {
            throw new ApiException(HttpStatus.CONFLICT, "Only RESERVED bookings can be checked out");
        }

        Instant now = Instant.now();
        record.setStatus(BorrowStatus.BORROWED);
        record.setPickupDate(now);
        record.setDueDate(now.plus(LOAN_DAYS, ChronoUnit.DAYS));
        BorrowRecord saved = borrowRecordRepository.save(record);
        return AdminBorrowDto.from(saved, 0, 0);
    }

    @Transactional
    public AdminBorrowDto confirmReturn(Long borrowId) {
        BorrowRecord record = borrowRecordRepository.findByIdWithUserAndBook(borrowId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found"));

        if (record.getStatus() != BorrowStatus.BORROWED) {
            throw new ApiException(HttpStatus.CONFLICT, "Only BORROWED books can be checked back in");
        }

        Instant returnDate = Instant.now();
        int days = calculateOverdueDays(record.getDueDate(), returnDate);
        int fine = days * FINE_PER_DAY;

        bookRepository.incrementAvailableCopies(record.getBook().getId());

        record.setStatus(BorrowStatus.RETURNED);
        record.setReturnDate(returnDate);
        record.setOverdueDays(days);
        record.setFineAmount(fine);
        BorrowRecord saved = borrowRecordRepository.save(record);
        return AdminBorrowDto.from(saved, days, fine);
    }

    @Transactional(readOnly = true)
    public List<AdminMemberDto> getAllMembers() {
        Instant now = Instant.now();
        List<User> users = userRepository.findAll();
        List<BorrowRecord> allBorrows = borrowRecordRepository.findAllWithUserAndBookOrderByBorrowDateDesc();

        return users.stream()
                .map(user -> {
                    List<BorrowRecord> userBorrows = allBorrows.stream()
                            .filter(b -> b.getUser().getId().equals(user.getId()))
                            .toList();
                    return buildMemberSummary(user, userBorrows, now);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminMemberDto.Detail getMemberDetail(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Member not found"));

        Instant now = Instant.now();
        List<BorrowRecord> records = borrowRecordRepository.findByUserIdOrderByBorrowDateDesc(userId);
        AdminMemberDto summary = buildMemberSummary(user, records, now);
        List<AdminBorrowDto> borrowDtos = records.stream()
                .map(r -> {
                    int od = r.getStatus() == BorrowStatus.BORROWED
                            ? calculateOverdueDays(r.getDueDate(), now)
                            : r.getOverdueDays();
                    int fine = r.getStatus() == BorrowStatus.BORROWED
                            ? od * FINE_PER_DAY
                            : r.getFineAmount();
                    return AdminBorrowDto.from(r, od, fine);
                })
                .toList();

        return new AdminMemberDto.Detail(summary, borrowDtos);
    }

    private AdminMemberDto buildMemberSummary(User user, List<BorrowRecord> records, Instant now) {
        long activeCount = 0;
        long unpaidFine = 0;
        long paidFine = 0;

        for (BorrowRecord r : records) {
            int od = r.getStatus() == BorrowStatus.BORROWED
                    ? calculateOverdueDays(r.getDueDate(), now)
                    : r.getOverdueDays();
            int fine = r.getStatus() == BorrowStatus.BORROWED
                    ? od * FINE_PER_DAY
                    : r.getFineAmount();

            if (r.getStatus() == BorrowStatus.BORROWED) {
                activeCount++;
            }
            if (fine > 0) {
                if (r.isFinePaid()) {
                    paidFine += fine;
                } else {
                    unpaidFine += fine;
                }
            }
        }

        return AdminMemberDto.from(user, activeCount, records.size(), unpaidFine, paidFine);
    }

    private int calculateOverdueDays(Instant dueDate, Instant now) {
        long diffMillis = now.toEpochMilli() - dueDate.toEpochMilli();
        if (diffMillis <= 0) return 0;
        return (int) Math.ceil((double) diffMillis / DAY_MILLIS);
    }
}
