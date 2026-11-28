import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  ReceiptText,
  User as UserIcon,
  X,
} from "lucide-react";
import { AdminMemberDetail } from "../../types";

type Props = {
  open: boolean;
  loading: boolean;
  detail: AdminMemberDetail | null;
  onMarkPaid: (borrowId: number) => void;
  onClose: () => void;
};

export function MemberDetailModal({ open, loading, detail, onMarkPaid, onClose }: Props) {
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
            className="surface-card max-h-[88vh] w-full max-w-2xl overflow-y-auto p-6 shadow-lifted"
          >
            {loading || !detail ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4 border-b border-paper-200 pb-4 dark:border-charcoal-800">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-lg font-bold text-white">
                      {detail.member.name.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                          {detail.member.name}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            detail.member.role === "ADMIN"
                              ? "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
                              : "bg-slate-100 text-slate-600 dark:bg-charcoal-800 dark:text-zinc-300"
                          }`}
                        >
                          {detail.member.role}
                        </span>
                      </div>
                      <p className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-400">
                        {detail.member.memberId}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-paper-100 dark:hover:bg-charcoal-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Contact & Fine Summary */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-paper-200 bg-paper-50 p-3.5 text-xs dark:border-charcoal-700 dark:bg-charcoal-800">
                    <p className="flex items-center gap-2 text-slate-600 dark:text-zinc-300">
                      <Mail className="h-3.5 w-3.5 text-brand-500" />
                      {detail.member.email}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-slate-600 dark:text-zinc-300">
                      <Phone className="h-3.5 w-3.5 text-brand-500" />
                      {detail.member.phone || "-"}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-slate-500 dark:text-zinc-400">
                      <UserIcon className="h-3.5 w-3.5 text-brand-500" />
                      Joined: {new Date(detail.member.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-paper-200 bg-paper-50 p-3.5 text-xs dark:border-charcoal-700 dark:bg-charcoal-800">
                    <div>
                      <span className="text-slate-500 dark:text-zinc-400">Active Loans</span>
                      <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-zinc-100">
                        {detail.member.activeBorrowCount}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-zinc-400">Total Borrowed</span>
                      <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-zinc-100">
                        {detail.member.totalBorrowCount}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-zinc-400">Unpaid Fines</span>
                      <p
                        className={`mt-0.5 font-bold ${
                          detail.member.unpaidFineTotal > 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-forest-600 dark:text-forest-400"
                        }`}
                      >
                        {detail.member.unpaidFineTotal.toLocaleString()} MMK
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-zinc-400">Paid Fines</span>
                      <p className="mt-0.5 font-bold text-slate-700 dark:text-zinc-300">
                        {detail.member.paidFineTotal.toLocaleString()} MMK
                      </p>
                    </div>
                  </div>
                </div>

                {/* Member Borrow Records */}
                <div className="mt-5">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-zinc-100">
                    <BookOpen className="h-4 w-4 text-brand-500" />
                    Borrowed Books &amp; Fines ({detail.borrows.length})
                  </h4>

                  {detail.borrows.length === 0 ? (
                    <div className="rounded-xl border border-paper-200 bg-paper-50 p-6 text-center text-sm text-slate-500 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-zinc-400">
                      This member has not borrowed any books yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {detail.borrows.map((b) => (
                        <div
                          key={b.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-paper-200 bg-white p-3.5 sm:flex-row sm:items-center dark:border-charcoal-700 dark:bg-charcoal-900"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-slate-900 dark:text-zinc-100">
                                {b.bookTitle}
                              </p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  b.status === "RETURNED"
                                    ? "bg-slate-100 text-slate-600 dark:bg-charcoal-800 dark:text-zinc-300"
                                    : b.overdueDaysLive > 0
                                    ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                                    : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                                }`}
                              >
                                {b.status}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                              Borrowed: {new Date(b.borrowDate).toLocaleDateString()} &middot; Due:{" "}
                              {new Date(b.dueDate).toLocaleDateString()}
                              {b.overdueDaysLive > 0 && (
                                <span className="ml-1.5 font-semibold text-rose-600 dark:text-rose-400">
                                  ({b.overdueDaysLive}d overdue)
                                </span>
                              )}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center">
                            <span className="inline-flex items-center gap-1 text-xs font-bold">
                              <ReceiptText className="h-3.5 w-3.5 text-slate-400" />
                              <span
                                className={
                                  b.fineAmountLive > 0
                                    ? b.finePaid
                                      ? "text-forest-600 line-through dark:text-forest-400"
                                      : "text-rose-600 dark:text-rose-400"
                                    : "text-slate-500"
                                }
                              >
                                {b.fineAmountLive.toLocaleString()} MMK
                              </span>
                            </span>

                            {b.fineAmountLive > 0 &&
                              (b.finePaid ? (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest-600 dark:text-forest-400">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Paid
                                </span>
                              ) : (
                                <button
                                  onClick={() => onMarkPaid(b.id)}
                                  className="btn-primary px-2.5 py-1 text-xs"
                                >
                                  Mark Paid
                                </button>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
