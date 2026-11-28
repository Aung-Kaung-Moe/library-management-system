import { BookOpenCheck, RotateCcw } from "lucide-react";
import { Book } from "../../types";
import { BookCard } from "./BookCard";
import { BookCardSkeleton } from "../ui/Skeletons";

type Props = {
  books: Book[];
  loading?: boolean;
  onResetFilters?: () => void;
};

export function BookGrid({ books, loading = false, onResetFilters }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <BookCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="surface-card flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
          <BookOpenCheck className="h-7 w-7" />
        </div>
        <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
          No matching books found
        </h3>
        <p className="mt-2 max-w-md text-sm text-stone-600 dark:text-stone-400">
          Try a different keyword or clear the active genre filter to browse all volumes.
        </p>
        {onResetFilters && (
          <button onClick={onResetFilters} className="btn-primary mt-6">
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {books.map((book, idx) => (
        <BookCard key={book.id} book={book} index={idx} />
      ))}
    </div>
  );
}
