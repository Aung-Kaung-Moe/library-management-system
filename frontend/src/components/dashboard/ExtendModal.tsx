import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CalendarPlus, KeyRound, Loader2, X } from "lucide-react";

type Props = {
  open: boolean;
  loading: boolean;
  bookTitle: string;
  memberId: string;
  error?: string;
  onMemberIdChange: (v: string) => void;
  onSubmit: () => void;
  onClose: () => void;
};

export function ExtendModal({
  open,
  loading,
  bookTitle,
  memberId,
  error,
  onMemberIdChange,
  onSubmit,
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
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
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <CalendarPlus className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                    Extend One Week
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">{bookTitle}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-paper-100 hover:text-slate-700 dark:hover:bg-charcoal-800 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
              Type your exact <strong className="text-slate-900 dark:text-white">Member ID</strong> to verify ownership and extend this loan by 7 days.
            </p>

            <div className="relative mt-4">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={memberId}
                onChange={(e) => onMemberIdChange(e.target.value)}
                placeholder="Enter your Member ID (e.g. LIB-2026-12345)"
                autoFocus
                className={`field-input pl-10 font-mono text-sm ${
                  error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20" : ""
                }`}
              />
            </div>

            {error && (
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2.5">
              <button onClick={onClose} disabled={loading} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={onSubmit}
                disabled={loading || !memberId.trim()}
                className="btn-primary"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Confirm Extension"
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
