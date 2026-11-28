import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "my";

const GENRE_EN_MAP: Record<string, string> = {
  "ကာတွန်း": "Comics",
  "ဝတ္ထုရှည်": "Novels",
  "ဝတ္ထုတိုပေါင်းချုပ်": "Short Stories",
  "ဒဿန": "Philosophy",
  "ဘာသာပြန်": "Translated",
};

const DICT = {
  en: {
    navHome: "Home",
    navCatalog: "Catalog",
    navDashboard: "Dashboard",
    navAdmin: "Admin",
    login: "Login",
    joinFree: "Join Free",
    signOut: "Sign Out",
    myBorrowedBooks: "My Borrowed Books",
    heroBadge: "Aurelia Digital Library",
    heroTitle: "A quiet place to discover your next great read.",
    heroSub:
      "Explore curated Myanmar novels, comics, philosophy, and translated classics. Reserve online, share reviews, and manage your reading shelf.",
    searchPlaceholder: "Search a book title, author, or topic...",
    searchCatalogBtn: "Search Catalog",
    browseAll: "Browse All Books",
    goToDashboard: "Go to My Dashboard",
    getMemberId: "Get Your Free Member ID",
    voicesOnReading: "Voices on Reading",
    featuredTitle: "Featured on the Shelves",
    featuredSub: "Top-rated highlights handpicked from our collection.",
    viewFullCatalog: "View full catalog",
    exploreByCategory: "Explore by Category",
    undecided: "Undecided?",
    surpriseTitle: "Let Aurelia pick your next book",
    surpriseSub: "Not sure what to read tonight? Spin the shelf and discover an available title.",
    surpriseBtn: "Surprise Me",
    pickAnotherBtn: "Pick Another Book",
    inspectBook: "Inspect this book",
    catalogTitle: "Library Catalog",
    catalogSub: "Search, filter by category, and sort every volume in the collection.",
    titles: "Titles",
    copiesReady: "Copies Ready",
    categoryLabel: "Category",
    allBooks: "All Books",
    sortNewest: "Sort: Newest",
    sortRated: "Sort: Highest Rated",
    sortBorrowed: "Sort: Most Borrowed",
    sortTitle: "Sort: Title (A–Z)",
    available: "Available",
    outOfStock: "Out of Stock",
    copiesLeft: "left",
    viewBook: "View book",
    backToCatalog: "Back to Catalog",
    similarBooks: "Similar Books You Might Enjoy",
    dashboardLabel: "Reader Dashboard",
    welcomeBack: "Welcome back",
    yourMemberId: "Your Member ID",
    activeLoans: "Active Loans",
    overdueBooks: "Overdue Books",
    estimatedFine: "Estimated Fine",
    activeBorrowedTitle: "Active Borrowed Books",
    noActiveBorrows: "No active borrowed books",
    noActiveBorrowsSub: "Your reading shelf is currently empty. Browse the catalog to borrow your next volume.",
    exploreCatalog: "Explore Catalog",
  },
  my: {
    navHome: "ပင်မစာမျက်နှာ",
    navCatalog: "စာအုပ်စာရင်း",
    navDashboard: "ကျွန်ုပ်၏စင်",
    navAdmin: "စီမံခန့်ခွဲမှု",
    login: "ဝင်ရန်",
    joinFree: "အဖွဲ့ဝင်ရန်",
    signOut: "ထွက်ရန်",
    myBorrowedBooks: "ငှားထားသောစာအုပ်များ",
    heroBadge: "Aurelia စာကြည့်တိုက်",
    heroTitle: "စာအုပ်ကောင်းတစ်အုပ်ကို အေးဆေးစွာ ရှာဖွေဖတ်ရှုပါ။",
    heroSub:
      "မြန်မာ့နာမည်ကြီး ဝတ္ထုရှည်၊ ကာတွန်း၊ ဝတ္ထုတိုပေါင်းချုပ်၊ ဒဿနနှင့် ဘာသာပြန်စာအုပ်များကို အွန်လိုင်းမှ ကြိုတင်ငှားရမ်းပြီး စာဖတ်မှတ်တမ်းများ စီမံနိုင်ပါသည်။",
    searchPlaceholder: "စာအုပ်နာမည်၊ စာရေးဆရာ သို့မဟုတ် အကြောင်းအရာ ရှာပါ...",
    searchCatalogBtn: "စာအုပ်ရှာမည်",
    browseAll: "စာအုပ်အားလုံးကြည့်မည်",
    goToDashboard: "ကျွန်ုပ်၏စင်သို့သွားရန်",
    getMemberId: "အခမဲ့ Member ID ရယူရန်",
    voicesOnReading: "စာဖတ်ခြင်းဆိုင်ရာ အဆိုအမိန့်များ",
    featuredTitle: "အထူးရွေးချယ်ထားသော စာအုပ်များ",
    featuredSub: "စာဖတ်သူများ အကြိုက်များဆုံး စာအုပ်များကို ရွေးချယ်တင်ပြထားပါသည်။",
    viewFullCatalog: "စာအုပ်အားလုံးကြည့်ရန်",
    exploreByCategory: "အမျိုးအစားအလိုက် ရွေးချယ်ရန်",
    undecided: "ဘာဖတ်ရမလဲ မရွေးတတ်ဘူးလား?",
    surpriseTitle: "နောက်ထပ်ဖတ်မယ့်စာအုပ်ကို ရွေးပေးမယ်",
    surpriseSub: "ဒီနေ့ ဘယ်စာအုပ်ဖတ်ရမလဲ မသေချာရင် ခလုတ်နှိပ်ပြီး ကျပန်းရွေးချယ်ကြည့်ပါ။",
    surpriseBtn: "ကျပန်းရွေးမည်",
    pickAnotherBtn: "နောက်တစ်အုပ်ထပ်ရွေးမည်",
    inspectBook: "စာအုပ်အသေးစိတ်ကြည့်ရန်",
    catalogTitle: "စာအုပ်စာရင်း",
    catalogSub: "စာအုပ်အားလုံးကို ရှာဖွေခြင်း၊ အမျိုးအစားခွဲခြင်းနှင့် အစီအစဉ်စီခြင်း ပြုလုပ်နိုင်ပါသည်။",
    titles: "အုပ်",
    copiesReady: "အုပ် ငှားနိုင်သည်",
    categoryLabel: "အမျိုးအစား",
    allBooks: "အားလုံး",
    sortNewest: "အသစ်ဆုံး",
    sortRated: "အမှတ်အများဆုံး",
    sortBorrowed: "အငှားအများဆုံး",
    sortTitle: "အမည်အလိုက်",
    available: "ငှားနိုင်သည်",
    outOfStock: "လက်ကျန်မရှိ",
    copiesLeft: "အုပ်ကျန်",
    viewBook: "အသေးစိတ်ကြည့်",
    backToCatalog: "စာအုပ်စာရင်းသို့ ပြန်သွားရန်",
    similarBooks: "သင်နှစ်သက်နိုင်မည့် ဆက်စပ်စာအုပ်များ",
    dashboardLabel: "စာဖတ်သူ စာမျက်နှာ",
    welcomeBack: "ကြိုဆိုပါတယ်",
    yourMemberId: "သင်၏ Member ID",
    activeLoans: "လက်ရှိငှားထားသောစာအုပ်",
    overdueBooks: "ရက်ကျော်စာအုပ်",
    estimatedFine: "ခန့်မှန်းဒဏ်ကြေး",
    activeBorrowedTitle: "လက်ရှိငှားထားသော စာအုပ်များ",
    noActiveBorrows: "လက်ရှိငှားထားသော စာအုပ်မရှိသေးပါ",
    noActiveBorrowsSub: "စာအုပ်စာရင်းထဲမှ သင်နှစ်သက်ရာ စာအုပ်ကို ရွေးချယ်ငှားရမ်းနိုင်ပါသည်။",
    exploreCatalog: "စာအုပ်စာရင်းကြည့်မည်",
  },
} as const;

type DictKey = keyof typeof DICT.en;

type LanguageContextValue = {
  lang: Lang;
  toggleLang: () => void;
  t: (key: DictKey) => string;
  formatGenre: (genre: string) => string;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  toggleLang: () => {},
  t: (k) => DICT.en[k],
  formatGenre: (g) => g,
});

export function useLanguage() {
  return useContext(LanguageContext);
}

const STORAGE_KEY = "aurelia_lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "my" || saved === "en" ? saved : "en";
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === "en" ? "my" : "en"));

  const t = (key: DictKey) => DICT[lang][key];

  const formatGenre = (genre: string) => {
    if (lang === "en") {
      return GENRE_EN_MAP[genre] || genre;
    }
    return genre;
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t, formatGenre }}>
      {children}
    </LanguageContext.Provider>
  );
}
