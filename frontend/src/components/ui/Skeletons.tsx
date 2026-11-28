export function BookCardSkeleton() {
  return (
    <div className="surface-card overflow-hidden">
      <div className="h-56 w-full animate-pulse bg-paper-200/70 dark:bg-charcoal-800" />
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <div className="h-5 w-20 animate-pulse rounded-full bg-paper-200 dark:bg-charcoal-800" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-paper-200 dark:bg-charcoal-800" />
        </div>
        <div className="h-6 w-3/4 animate-pulse rounded-lg bg-paper-200 dark:bg-charcoal-800" />
        <div className="h-4 w-1/2 animate-pulse rounded-lg bg-paper-200 dark:bg-charcoal-800" />
        <div className="space-y-1.5 pt-1">
          <div className="h-3.5 w-full animate-pulse rounded bg-paper-100 dark:bg-charcoal-800" />
          <div className="h-3.5 w-5/6 animate-pulse rounded bg-paper-100 dark:bg-charcoal-800" />
        </div>
      </div>
    </div>
  );
}
