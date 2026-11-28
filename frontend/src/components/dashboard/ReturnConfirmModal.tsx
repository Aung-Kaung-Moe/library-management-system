import { AnimatePresence, motion } from "framer-motion";
import { BookCheck, Loader2, X } from "lucide-react";

type Props = {
  open: boolean;
  loading: boolean;
  bookTitle: string;
  liveFine: number;
  onConfirm: () => void;
  onClose: () => void;
};

export function ReturnConfirmModal({
  open,
  loading,
  bookTitle,
  liveFine,
  onConfirm,
  onClose,
}: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-md p-6 shadow-lifted"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <BookCheck className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
                    Return Book
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">{bookTitle}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-paper-100 hover:text-stone-700 dark:hover:bg-charcoal-800 dark:hover:text-stone-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Confirm returning <strong className="text-stone-900 dark:text-white">{bookTitle}</strong> back to the library shelves?
              {liveFine > 0 && (
                <span className="mt-3 block rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200">
                  Estimated overdue fine: <strong>{liveFine.toLocaleString()} MMK</strong>
                </span>
              )}
            </p>

            <div className="mt-6 flex justify-end gap-2.5">
              <button onClick={onClose} disabled={loading} className="btn-secondary">
                Keep Reading
              </button>
              <button
                onClick={onConfirm}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-500 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Returning...
                  </>
                ) : (
                  "Confirm Return"
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
