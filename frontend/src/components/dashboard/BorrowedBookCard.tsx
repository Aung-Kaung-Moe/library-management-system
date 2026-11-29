import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarClock, CalendarPlus, CheckCircle2, Clock, QrCode, RotateCcw, XCircle } from "lucide-react";
import { BorrowRecord, ReturnSummary } from "../../types";
import { ApiError, apiFetch } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getGenreBadgeClass } from "../../lib/genreColors";
import { ExtendModal } from "./ExtendModal";
import { ReturnConfirmModal } from "./ReturnConfirmModal";
import { PickupSlipModal } from "./PickupSlipModal";

type Props = {
  record: BorrowRecord;
  index?: number;
  onDone: () => void;
  onReturnSummary: (summary: ReturnSummary) => void;
};

export function BorrowedBookCard({ record, index = 0, onDone, onReturnSummary }: Props) {
  const { token, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [memberId, setMemberId] = useState("");
  const [extendError, setExtendError] = useState("");
  const [loading, setLoading] = useState(false);
  const [extendOpen, setExtendOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [slipOpen, setSlipOpen] = useState(false);

  const isReserved = record.status === "RESERVED";
  const isBorrowed = record.status === "BORROWED";
  const isOverdue = isBorrowed && record.overdueDaysLive > 0;
  const daysRemaining = Math.ceil(
    (new Date(record.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  async function handleCancelReservation() {
    if (!token) return;
    if (!window.confirm(`Cancel reservation for "${record.book.title}"?`)) return;
    setLoading(true);
    try {
      await apiFetch(`/borrow-records/${record.id}/cancel`, { method: "POST" }, token);
      notify("Reservation cancelled.", "info");
      onDone();
    } catch (e) {
      notify((e as Error).message || "Unable to cancel reservation.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleExtend() {
    if (!token) {
      navigate("/login?message=" + encodeURIComponent("Please log in to continue."));
      return;
    }

    setLoading(true);
    setExtendError("");
    try {
      const res = await apiFetch(
        `/borrow-records/${record.id}/extend`,
        { method: "POST", body: JSON.stringify({ memberId: memberId.trim() }) },
        token
      );
      const newDueDate = new Date(res.data.dueDate).toLocaleDateString();
      notify(`Extended by 7 days! New due date: ${newDueDate}`, "success");
      setExtendOpen(false);
      setMemberId("");
      onDone();
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) {
        await logout();
        navigate("/login?message=" + encodeURIComponent("Please log in to continue."));
        return;
      }
      const message = err.message || "Extension failed.";
      setExtendError(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleReturn() {
    if (!token) {
      navigate("/login?message=" + encodeURIComponent("Please log in to continue."));
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch(`/borrow-records/${record.id}/return`, { method: "POST" }, token);
      const data = res.data;
      setReturnOpen(false);
      notify(`Returned "${data.book.title}" successfully.`, "success");
      onReturnSummary({
        title: data.book.title,
        dueDate: data.dueDate,
        returnDate: data.returnDate,
        overdueDays: data.overdueDays,
        fineAmount: data.fineAmount,
      });
      onDone();
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) {
        await logout();
        navigate("/login?message=" + encodeURIComponent("Please log in to continue."));
        return;
      }
      notify(err.message || "Unable to return book.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="surface-card flex flex-col p-5"
    >
      <div className="flex gap-4">
        <Link
          to={`/books/${record.book.id}`}
          className="h-28 w-20 shrink-0 overflow-hidden rounded-xl border border-paper-200 bg-paper-100 dark:border-charcoal-700 dark:bg-charcoal-800"
        >
          <img
            src={record.book.coverImage}
            alt={record.book.title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getGenreBadgeClass(
                record.book.genre
              )}`}
            >
              {record.book.genre}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                isReserved
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                  : isOverdue
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                  : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
              }`}
            >
              <Clock className="h-3 w-3" />
              {isReserved
                ? "Ready for Pickup"
                : isOverdue
                ? `Overdue ${record.overdueDaysLive}d`
                : `Due in ${Math.max(daysRemaining, 0)}d`}
            </span>
          </div>

          <Link to={`/books/${record.book.id}`}>
            <h4 className="mt-2 truncate text-lg font-bold text-slate-900 transition hover:text-brand-600 dark:text-zinc-100 dark:hover:text-brand-400">
              {record.book.title}
            </h4>
          </Link>
          <p className="text-xs text-slate-500 dark:text-zinc-400">by {record.book.author}</p>
          {record.pickupCode && (
            <p className="mt-1 font-mono text-xs font-bold text-brand-600 dark:text-brand-400">
              Code: {record.pickupCode}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-paper-200 bg-paper-50 p-3.5 text-xs dark:border-charcoal-700 dark:bg-charcoal-800">
        <div>
          <span className="text-slate-500 dark:text-zinc-400">
            {isReserved ? "Reserved On" : "Picked Up"}
          </span>
          <p className="mt-0.5 font-semibold text-slate-900 dark:text-zinc-100">
            {new Date(record.pickupDate || record.borrowDate).toLocaleDateString()}
          </p>
        </div>
        <div>
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-zinc-400">
            <CalendarClock className="h-3.5 w-3.5 text-brand-500" />
            {isReserved ? "Pick Up By" : "Due Date"}
          </span>
          <p className="mt-0.5 font-semibold text-slate-900 dark:text-zinc-100">
            {new Date(record.dueDate).toLocaleDateString()}
          </p>
        </div>
        <div>
          <span className="text-slate-500 dark:text-zinc-400">Status</span>
          <p className="mt-0.5 font-semibold text-slate-900 dark:text-zinc-100">{record.status}</p>
        </div>
        <div>
          <span className="text-slate-500 dark:text-zinc-400">Live Fine</span>
          <p
            className={`mt-0.5 font-bold ${
              record.fineAmountLive > 0
                ? "text-rose-600 dark:text-rose-400"
                : "text-forest-600 dark:text-forest-400"
            }`}
          >
            {record.fineAmountLive.toLocaleString()} MMK
          </p>
        </div>
      </div>

      {isReserved && (
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button onClick={() => setSlipOpen(true)} className="btn-primary px-3 py-2.5 text-xs">
            <QrCode className="h-3.5 w-3.5" />
            Show Pickup QR
          </button>
          <button
            disabled={loading}
            onClick={handleCancelReservation}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel Booking
          </button>
        </div>
      )}

      {isBorrowed && (
        <div className="mt-4 flex flex-wrap gap-2">
          {record.pickupCode && (
            <button onClick={() => setSlipOpen(true)} className="btn-secondary px-3 py-2 text-xs">
              <QrCode className="h-3.5 w-3.5 text-brand-500" />
              QR Slip
            </button>
          )}
          <button
            disabled={loading || record.extendedCount >= 1}
            onClick={() => {
              setMemberId("");
              setExtendError("");
              setExtendOpen(true);
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              record.extendedCount >= 1
                ? "cursor-not-allowed border border-paper-200 bg-paper-100 text-slate-400 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-zinc-500"
                : "btn-primary"
            }`}
          >
            {record.extendedCount >= 1 ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Extended
              </>
            ) : (
              <>
                <CalendarPlus className="h-3.5 w-3.5" />
                Extend 7d
              </>
            )}
          </button>
          <button
            disabled={loading}
            onClick={() => setReturnOpen(true)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98] disabled:opacity-50 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Return
          </button>
        </div>
      )}

      <PickupSlipModal record={slipOpen ? record : null} onClose={() => setSlipOpen(false)} />

      <ExtendModal
        open={extendOpen}
        loading={loading}
        bookTitle={record.book.title}
        memberId={memberId}
        error={extendError}
        onMemberIdChange={(v) => {
          setMemberId(v);
          if (extendError) setExtendError("");
        }}
        onSubmit={handleExtend}
        onClose={() => setExtendOpen(false)}
      />

      <ReturnConfirmModal
        open={returnOpen}
        loading={loading}
        bookTitle={record.book.title}
        liveFine={record.fineAmountLive}
        onConfirm={handleReturn}
        onClose={() => setReturnOpen(false)}
      />
    </motion.div>
  );
}
