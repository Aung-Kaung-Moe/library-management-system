import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookMarked, BookOpen, Star } from "lucide-react";
import { Book } from "../../types";
import { getGenreBadgeClass } from "../../lib/genreColors";
import { useLanguage } from "../../context/LanguageContext";

export function BookCard({ book, index = 0 }: { book: Book; index?: number }) {
  const { t, formatGenre } = useLanguage();
  const [imgError, setImgError] = useState(false);
  const out = book.availableCopies <= 0;
  const preview =
    book.description.length > 96 ? `${book.description.slice(0, 96)}...` : book.description;
  const rating = book.averageRating ?? 0;
  const reviews = book.reviewCount ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.28), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Link
        to={`/books/${book.id}`}
        className={`surface-card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:border-brand-500/50 hover:shadow-lifted ${
          out ? "opacity-85" : ""
        }`}
      >
        <div className="relative h-56 overflow-hidden bg-paper-100 dark:bg-charcoal-800">
          {!imgError ? (
            <img
              src={book.coverImage}
              alt={book.title}
              loading="lazy"
              onError={() => setImgError(true)}
              className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
                out ? "grayscale-[30%] brightness-90" : ""
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-500/15 to-sky-500/15 p-6 text-center">
              <BookOpen className="mb-2 h-8 w-8 text-brand-500" />
              <span className="text-lg font-bold text-slate-800 dark:text-zinc-100">
                {book.title}
              </span>
            </div>
          )}

          <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-sm ${getGenreBadgeClass(
                book.genre
              )}`}
            >
              {formatGenre(book.genre)}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm ${
                out ? "bg-rose-600 text-white" : "bg-forest-600 text-white"
              }`}
            >
              {out ? t("outOfStock") : t("available")}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-brand-600 dark:text-zinc-100 dark:group-hover:text-brand-400">
              {book.title}
            </h3>
            {reviews > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {rating.toFixed(1)}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
            by {book.author}
          </p>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
            {preview}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-paper-200 pt-3.5 text-xs font-semibold dark:border-charcoal-800">
            <span
              className={`inline-flex items-center gap-1.5 ${
                out
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-forest-600 dark:text-forest-400"
              }`}
            >
              <BookMarked className="h-3.5 w-3.5" />
              {book.availableCopies} / {book.totalCopies} {t("copiesLeft")}
            </span>
            <span className="text-slate-500 transition-colors group-hover:text-brand-600 dark:text-zinc-400 dark:group-hover:text-brand-400">
              {t("viewBook")} &rarr;
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
