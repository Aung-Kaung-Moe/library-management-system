import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BookPlus, Loader2, Lock, XCircle } from "lucide-react";
import { ApiError, apiFetch } from "../../lib/api";
import { BorrowRecord } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { PickupSlipModal } from "../dashboard/PickupSlipModal";

type Props = {
  bookId: number;
  available: number;
  onBorrowed: () => void;
};

export function BorrowButton({ bookId, available, onBorrowed }: Props) {
  const [loading, setLoading] = useState(false);
  const [slipRecord, setSlipRecord] = useState<BorrowRecord | null>(null);
  const { token, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const isOut = available <= 0;

  async function handleBorrow() {
    if (!token) {
      navigate("/login?message=" + encodeURIComponent("Please log in to reserve books."));
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch(`/borrow/${bookId}`, { method: "POST" }, token);
      notify("Reserved! Show your QR Pickup Slip at the library counter.", "success");
      setSlipRecord(res.data);
      onBorrowed();
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) {
        await logout();
        navigate("/login?message=" + encodeURIComponent("Please log in to reserve books."));
        return;
      }
      notify(err.message || "Unable to reserve this book.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <motion.button
        whileTap={{ scale: isOut || loading ? 1 : 0.97 }}
        onClick={handleBorrow}
        disabled={isOut || loading}
        className={`inline-flex min-w-[220px] items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all ${
          isOut
            ? "cursor-not-allowed border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
            : "btn-primary"
        }`}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Reserving...
          </>
        ) : isOut ? (
          <>
            <XCircle className="h-4 w-4" />
            Currently Out of Stock
          </>
        ) : !token ? (
          <>
            <Lock className="h-4 w-4" />
            Login to Reserve
          </>
        ) : (
          <>
            <BookPlus className="h-4 w-4" />
            Reserve for Library Pickup
          </>
        )}
      </motion.button>

      <PickupSlipModal record={slipRecord} onClose={() => setSlipRecord(null)} />
    </>
  );
}
