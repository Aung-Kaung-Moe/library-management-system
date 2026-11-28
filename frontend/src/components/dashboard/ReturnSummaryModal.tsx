import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ReceiptText, X } from "lucide-react";
import { ReturnSummary } from "../../types";

export function ReturnSummaryModal({
  summary,
  onClose,
}: {
  summary: ReturnSummary | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {summary && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-md p-6 shadow-lifted"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                    Return Summary
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Book checked back in successfully
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-paper-100 dark:hover:bg-charcoal-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5 rounded-xl border border-paper-200 bg-paper-50 p-4 text-sm dark:border-charcoal-700 dark:bg-charcoal-800">
              <div className="flex items-center justify-between gap-4">
                <span className="text-stone-500 dark:text-stone-400">Book</span>
                <span className="text-right font-semibold text-stone-900 dark:text-stone-100">
                  {summary.title}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-stone-500 dark:text-stone-400">Due Date</span>
                <span className="font-medium text-stone-800 dark:text-stone-200">
                  {new Date(summary.dueDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-stone-500 dark:text-stone-400">Returned On</span>
                <span className="font-medium text-stone-800 dark:text-stone-200">
                  {new Date(summary.returnDate).toLocaleDateString()}
                </span>
              </div>
              <div className="my-2 h-px bg-paper-200 dark:bg-charcoal-700" />
              <div className="flex items-center justify-between gap-4">
                <span className="text-stone-500 dark:text-stone-400">Overdue Days</span>
                <span className="font-semibold text-stone-900 dark:text-stone-100">
                  {summary.overdueDays} day(s)
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 text-stone-500 dark:text-stone-400">
                  <ReceiptText className="h-4 w-4 text-brand-500" />
                  Fine Amount
                </span>
                <span
                  className={`text-base font-bold ${
                    summary.fineAmount > 0
                      ? "text-rose-600 dark:text-rose-400"
                      : "text-forest-600 dark:text-forest-400"
                  }`}
                >
                  {summary.fineAmount.toLocaleString()} MMK
                </span>
              </div>
            </div>

            <button onClick={onClose} className="btn-primary mt-6 w-full">
              Done
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
