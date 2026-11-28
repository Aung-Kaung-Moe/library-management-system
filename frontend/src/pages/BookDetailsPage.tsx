import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, CalendarDays, ShieldCheck, Star } from "lucide-react";
import { apiFetch } from "../lib/api";
import { Book } from "../types";
import { getGenreBadgeClass } from "../lib/genreColors";
import { useLanguage } from "../context/LanguageContext";
import { PageShell } from "../components/ui/PageShell";
import { BorrowButton } from "../components/books/BorrowButton";
import { ReviewsSection } from "../components/books/ReviewsSection";
import { BookCard } from "../components/books/BookCard";

export function BookDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { t, formatGenre } = useLanguage();
  const [book, setBook] = useState<Book | null>(null);
  const [similar, setSimilar] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgError, setImgError] = useState(false);

  const fetchBook = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    setImgError(false);
    try {
      const [bookRes, similarRes] = await Promise.all([
        apiFetch(`/books/${id}`),
        apiFetch(`/books/${id}/similar`).catch(() => ({ data: [] })),
      ]);
      setBook(bookRes.data);
      setSimilar(similarRes.data || []);
    } catch (e) {
      setError((e as Error).message || "Unable to load book details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchBook();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [fetchBook]);

  if (loading) {
    return (
      <PageShell>
        <div className="surface-card grid gap-8 p-6 md:grid-cols-12">
          <div className="h-[420px] animate-pulse rounded-2xl bg-paper-200/70 md:col-span-5 dark:bg-charcoal-800" />
          <div className="space-y-4 md:col-span-7">
            <div className="h-6 w-24 animate-pulse rounded-full bg-paper-200 dark:bg-charcoal-800" />
            <div className="h-10 w-3/4 animate-pulse rounded-xl bg-paper-200 dark:bg-charcoal-800" />
            <div className="h-5 w-1/3 animate-pulse rounded-lg bg-paper-200 dark:bg-charcoal-800" />
            <div className="h-28 w-full animate-pulse rounded-xl bg-paper-100 dark:bg-charcoal-800" />
          </div>
        </div>
      </PageShell>
    );
  }

  if (error || !book) {
    return (
      <PageShell>
        <div className="surface-card p-10 text-center">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-zinc-100">Book Not Found</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
            {error || "This book could not be located."}
          </p>
          <Link to="/" className="btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Catalog
          </Link>
        </div>
      </PageShell>
    );
  }

  const out = book.availableCopies <= 0;
  const stockPercent =
    book.totalCopies > 0 ? Math.round((book.availableCopies / book.totalCopies) * 100) : 0;

  return (
    <PageShell>
      <Link
        to="/books"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-brand-600 dark:text-zinc-400 dark:hover:text-brand-400"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("backToCatalog")}
      </Link>

      <article className="surface-card grid gap-8 p-5 sm:p-8 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-2xl border border-paper-200 bg-paper-100 lg:col-span-5 dark:border-charcoal-700 dark:bg-charcoal-800"
        >
          {!imgError ? (
            <img
              src={book.coverImage}
              alt={book.title}
              onError={() => setImgError(true)}
              className={`h-[360px] w-full object-cover sm:h-[460px] ${
                out ? "grayscale-[30%] brightness-90" : ""
              }`}
            />
          ) : (
            <div className="flex h-[360px] flex-col items-center justify-center bg-gradient-to-br from-brand-500/15 to-sky-500/15 p-8 text-center sm:h-[460px]">
              <BookOpen className="mb-3 h-12 w-12 text-brand-500" />
              <span className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
                {book.title}
              </span>
            </div>
          )}

          <div className="absolute left-4 top-4">
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-bold shadow-sm ${
                out ? "bg-rose-600 text-white" : "bg-forest-600 text-white"
              }`}
            >
              {out ? "Out of Stock" : "Available Now"}
            </span>
          </div>
        </motion.div>

        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${getGenreBadgeClass(
                  book.genre
                )}`}
              >
                {formatGenre(book.genre)}
              </span>
              {(book.reviewCount ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {(book.averageRating ?? 0).toFixed(1)} ({book.reviewCount} reviews)
                </span>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-zinc-100">
              {book.title}
            </h1>
            <p className="mt-1.5 text-base font-medium text-slate-500 dark:text-zinc-400">
              by {book.author}
            </p>

            <p className="mt-5 text-sm leading-7 text-slate-700 sm:text-base dark:text-zinc-300">
              {book.description}
            </p>

            {/* Availability Box */}
            <div className="mt-6 rounded-2xl border border-paper-200 bg-paper-50 p-5 dark:border-charcoal-700 dark:bg-charcoal-800">
              <div className="flex items-center justify-between text-sm">
                <span className="inline-flex items-center gap-2 font-medium text-slate-600 dark:text-zinc-300">
                  <BookOpen className="h-4 w-4 text-brand-500" />
                  Shelf Availability
                </span>
                <span
                  className={`font-bold ${
                    out
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-forest-600 dark:text-forest-400"
                  }`}
                >
                  {book.availableCopies} / {book.totalCopies} copies
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-paper-200 dark:bg-charcoal-700">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stockPercent}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    out
                      ? "bg-rose-500"
                      : stockPercent < 40
                      ? "bg-amber-500"
                      : "bg-forest-600 dark:bg-forest-400"
                  }`}
                />
              </div>

              <div className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-2 dark:text-zinc-400">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-brand-500" />
                  Standard loan: 7 days (+1 week extension)
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand-500" />
                  Overdue policy: 1,000 MMK / day
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <BorrowButton
              bookId={book.id}
              available={book.availableCopies}
              onBorrowed={fetchBook}
            />
          </div>
        </div>
      </article>

      {/* Community Reviews */}
      <ReviewsSection bookId={book.id} onRatingUpdated={fetchBook} />

      {/* Similar Books Recommendation */}
      {similar.length > 0 && (
        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
              {t("similarBooks")}
            </h2>
            <Link
              to={`/books?genre=${encodeURIComponent(book.genre)}`}
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              {formatGenre(book.genre)} &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item, idx) => (
              <BookCard key={item.id} book={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
