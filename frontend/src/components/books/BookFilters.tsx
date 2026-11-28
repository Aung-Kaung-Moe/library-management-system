import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpDown, Search, SlidersHorizontal, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

type Props = {
  genres: string[];
  search: string;
  selectedGenre: string;
  sort: string;
  onSearchChange: (value: string) => void;
  onGenreChange: (genre: string) => void;
  onSortChange: (sort: string) => void;
};

export function BookFilters({
  genres,
  search,
  selectedGenre,
  sort,
  onSearchChange,
  onGenreChange,
  onSortChange,
}: Props) {
  const { t, formatGenre } = useLanguage();
  const [localSearch, setLocalSearch] = useState(search);

  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== search) {
        onSearchChange(localSearch);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localSearch, search, onSearchChange]);

  const allGenres = ["", ...genres];

  return (
    <section className="surface-card mb-8 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="field-input pl-11 pr-10"
          />
          {localSearch && (
            <button
              onClick={() => {
                setLocalSearch("");
                onSearchChange("");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-paper-100 hover:text-slate-700 dark:hover:bg-charcoal-700 dark:hover:text-zinc-200"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="relative sm:w-52">
          <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort books"
            className="field-input cursor-pointer pl-10 pr-4 font-medium"
          >
            <option value="newest">{t("sortNewest")}</option>
            <option value="highest_rated">{t("sortRated")}</option>
            <option value="most_borrowed">{t("sortBorrowed")}</option>
            <option value="title">{t("sortTitle")}</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          <SlidersHorizontal className="h-3.5 w-3.5 text-brand-500" />
          {t("categoryLabel")}
        </span>
        {allGenres.map((genre) => {
          const isActive = selectedGenre === genre;
          const label = genre ? formatGenre(genre) : t("allBooks");
          return (
            <button
              key={label}
              type="button"
              onClick={() => onGenreChange(genre)}
              className={`relative isolate overflow-hidden rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                isActive
                  ? "text-white"
                  : "border border-paper-200 bg-paper-50 text-slate-700 hover:border-brand-500/50 hover:bg-brand-50 hover:text-brand-600 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-zinc-300 dark:hover:border-brand-400/50 dark:hover:text-brand-400"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="genre-active-pill"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  className="absolute inset-0 z-0 rounded-full bg-brand-500 shadow-sm"
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
