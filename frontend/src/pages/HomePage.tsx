import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Quote,
  Search,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "../lib/api";
import { Book } from "../types";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { getGenreBadgeClass } from "../lib/genreColors";
import { PageShell } from "../components/ui/PageShell";
import { BookCard } from "../components/books/BookCard";
import { BookCardSkeleton } from "../components/ui/Skeletons";

const READING_QUOTES = [
  {
    quote: "A reader lives a thousand lives before he dies. The man who never reads lives only one.",
    author: "George R. R. Martin",
    role: "Novelist, A Dance with Dragons",
    benefit: "Empathy & Perspective",
  },
  {
    quote: "A book is proof that humans are capable of working magic.",
    author: "Carl Sagan",
    role: "Astronomer & Science Communicator",
    benefit: "Curiosity & Wonder",
  },
  {
    quote: "I have always imagined that Paradise will be a kind of library.",
    author: "Jorge Luis Borges",
    role: "Essayist, Poet & Librarian",
    benefit: "Lifelong Discovery",
  },
  {
    quote: "If you only read the books that everyone else is reading, you can only think what everyone else is thinking.",
    author: "Haruki Murakami",
    role: "Author, Norwegian Wood",
    benefit: "Independent Thinking",
  },
  {
    quote: "Any book that helps a child to form a habit of reading, to make reading one of his deep and continuing needs, is good for him.",
    author: "Maya Angelou",
    role: "Poet & Memoirist",
    benefit: "Inner Growth",
  },
];

export function HomePage() {
  const { user } = useAuth();
  const { t, formatGenre } = useLanguage();
  const navigate = useNavigate();

  const [books, setBooks] = useState<Book[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickQuery, setQuickQuery] = useState("");
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [pickedBook, setPickedBook] = useState<Book | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch("/books?sort=highest_rated")
      .then((res) => {
        if (!active) return;
        setBooks(res?.data?.books || []);
        setGenres(res?.data?.genres || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % READING_QUOTES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/books?search=${encodeURIComponent(q)}` : "/books");
  }

  function pickRandomBook() {
    const available = books.filter((b) => b.availableCopies > 0);
    const pool = available.length > 0 ? available : books;
    if (pool.length === 0) return;
    const candidates = pool.length > 1 && pickedBook
      ? pool.filter((b) => b.id !== pickedBook.id)
      : pool;
    const choice = candidates[Math.floor(Math.random() * candidates.length)];
    setPickedBook(choice);
  }

  const featuredBooks = books.slice(0, 3);
  const genreCounts = genres.map((g) => ({
    name: g,
    count: books.filter((b) => b.genre === g).length,
  }));
  const currentQuote = READING_QUOTES[quoteIndex];

  return (
    <PageShell>
      {/* Hero Section */}
      <section className="surface-card mb-10 p-6 sm:p-10 lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <Sparkles className="h-3.5 w-3.5" />
              {t("heroBadge")}
            </span>

            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-zinc-100">
              {t("heroTitle")}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-zinc-400">
              {t("heroSub")}
            </p>

            {/* Quick Search */}
            <form onSubmit={handleQuickSearch} className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="field-input pl-11"
                />
              </div>
              <button type="submit" className="btn-primary shrink-0 px-6">
                {t("searchCatalogBtn")}
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link to="/books" className="btn-secondary text-xs sm:text-sm">
                <BookOpen className="h-4 w-4 text-brand-500" />
                {t("browseAll")}
              </Link>
              <Link
                to={user ? "/dashboard" : "/register"}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:underline dark:text-brand-400"
              >
                {user ? t("goToDashboard") : t("getMemberId")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Interactive Quote Card */}
          <div className="lg:col-span-5">
            <div className="relative flex min-h-[270px] flex-col justify-between rounded-2xl border border-paper-200 bg-paper-50 p-6 dark:border-charcoal-700 dark:bg-charcoal-800">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                  <Quote className="h-4 w-4" />
                  Voices on Reading
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 shadow-sm dark:bg-charcoal-900 dark:text-zinc-300">
                  {currentQuote.benefit}
                </span>
              </div>

              <div className="my-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={quoteIndex}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="text-base font-medium leading-relaxed text-slate-800 sm:text-lg dark:text-zinc-100">
                      &ldquo;{currentQuote.quote}&rdquo;
                    </p>
                    <div className="mt-4">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        — {currentQuote.author}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        {currentQuote.role}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="flex items-center justify-between border-t border-paper-200 pt-3 dark:border-charcoal-700">
                <div className="flex items-center gap-1.5">
                  {READING_QUOTES.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setQuoteIndex(idx)}
                      aria-label={`Show quote ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === quoteIndex
                          ? "w-6 bg-brand-500"
                          : "w-1.5 bg-slate-300 hover:bg-slate-400 dark:bg-zinc-600"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() =>
                      setQuoteIndex((prev) => (prev - 1 + READING_QUOTES.length) % READING_QUOTES.length)
                    }
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-charcoal-700 dark:hover:text-white"
                    aria-label="Previous quote"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setQuoteIndex((prev) => (prev + 1) % READING_QUOTES.length)}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-charcoal-700 dark:hover:text-white"
                    aria-label="Next quote"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Picks */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mb-12"
      >
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-zinc-100">
              {t("featuredTitle")}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
              {t("featuredSub")}
            </p>
          </div>
          <Link
            to="/books"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-600 transition hover:underline dark:text-brand-400"
          >
            {t("viewFullCatalog")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <BookCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredBooks.map((book, idx) => (
              <BookCard key={book.id} book={book} index={idx} />
            ))}
          </div>
        )}
      </motion.section>

      {/* Browse by Genre */}
      {genreCounts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12"
        >
          <div className="mb-4 flex items-center gap-2">
            <Compass className="h-5 w-5 text-brand-500" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
              {t("exploreByCategory")}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {genreCounts.map((g, idx) => (
              <motion.div
                key={g.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.28, delay: idx * 0.04 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  to={`/books?genre=${encodeURIComponent(g.name)}`}
                  className="surface-card group flex items-center justify-between p-4 transition-all hover:border-brand-500/50 hover:shadow-lifted"
                >
                  <span className="text-sm font-semibold text-slate-800 group-hover:text-brand-600 dark:text-zinc-200 dark:group-hover:text-brand-400">
                    {formatGenre(g.name)}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${getGenreBadgeClass(
                      g.name
                    )}`}
                  >
                    {g.count}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}

      {/* Surprise Me — Book Picker */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="surface-card p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              <Shuffle className="h-3.5 w-3.5" />
              {t("undecided")}
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-zinc-100">
              {t("surpriseTitle")}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-zinc-400">
              {t("surpriseSub")}
            </p>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={pickRandomBook}
              className="btn-primary mt-5"
            >
              <Shuffle className="h-4 w-4" />
              {pickedBook ? t("pickAnotherBtn") : t("surpriseBtn")}
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            {pickedBook && (
              <motion.div
                key={pickedBook.id}
                initial={{ opacity: 0, scale: 0.95, x: 12 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95, x: -12 }}
                transition={{ duration: 0.25 }}
                className="flex w-full max-w-md items-center gap-4 rounded-2xl border border-paper-200 bg-paper-50 p-4 dark:border-charcoal-700 dark:bg-charcoal-800"
              >
                <img
                  src={pickedBook.coverImage}
                  alt={pickedBook.title}
                  className="h-24 w-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getGenreBadgeClass(
                      pickedBook.genre
                    )}`}
                  >
                    {pickedBook.genre}
                  </span>
                  <h3 className="mt-1 truncate text-base font-bold text-slate-900 dark:text-zinc-100">
                    {pickedBook.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">by {pickedBook.author}</p>
                  <Link
                    to={`/books/${pickedBook.id}`}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                  >
                    Inspect this book &rarr;
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.section>
    </PageShell>
  );
}
