import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BookOpen, Layers } from "lucide-react";
import { apiFetch } from "../lib/api";
import { Book } from "../types";
import { useLanguage } from "../context/LanguageContext";
import { PageShell } from "../components/ui/PageShell";
import { BookFilters } from "../components/books/BookFilters";
import { BookGrid } from "../components/books/BookGrid";

export function CatalogPage() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "";
  const sort = searchParams.get("sort") || "newest";

  const [books, setBooks] = useState<Book[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (genre) params.set("genre", genre);
    if (sort && sort !== "newest") params.set("sort", sort);

    apiFetch(`/books?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setBooks(res?.data?.books || []);
        setGenres(res?.data?.genres || []);
      })
      .catch((e) => {
        if (!active) return;
        setError((e as Error).message || "Failed to load books.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, genre, sort]);

  const updateParams = useCallback(
    (next: { search?: string; genre?: string; sort?: string }) => {
      const p = new URLSearchParams(searchParams);
      if (next.search !== undefined) {
        next.search ? p.set("search", next.search) : p.delete("search");
      }
      if (next.genre !== undefined) {
        next.genre ? p.set("genre", next.genre) : p.delete("genre");
      }
      if (next.sort !== undefined) {
        next.sort && next.sort !== "newest" ? p.set("sort", next.sort) : p.delete("sort");
      }
      setSearchParams(p, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const totalAvailable = books.reduce((sum, b) => sum + b.availableCopies, 0);

  return (
    <PageShell>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-zinc-100">
            {t("catalogTitle")}
          </h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-zinc-400">
            {t("catalogSub")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-paper-200 bg-white px-3.5 py-2 text-slate-700 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-zinc-300">
            <BookOpen className="h-3.5 w-3.5 text-brand-500" />
            {books.length} {t("titles")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-paper-200 bg-white px-3.5 py-2 text-forest-600 dark:border-charcoal-700 dark:bg-charcoal-900 dark:text-forest-400">
            <Layers className="h-3.5 w-3.5" />
            {totalAvailable} {t("copiesReady")}
          </span>
        </div>
      </div>

      <BookFilters
        genres={genres}
        search={search}
        selectedGenre={genre}
        sort={sort}
        onSearchChange={(v) => updateParams({ search: v })}
        onGenreChange={(g) => updateParams({ genre: g })}
        onSortChange={(s) => updateParams({ sort: s })}
      />

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
          {error}
        </div>
      )}

      <BookGrid
        books={books}
        loading={loading}
        onResetFilters={() => setSearchParams({}, { replace: true })}
      />
    </PageShell>
  );
}
