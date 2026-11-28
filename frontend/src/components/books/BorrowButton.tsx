import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { BookPlus, Loader2, Lock, XCircle } from "lucide-react";
import { ApiError, apiFetch } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

type Props = {
  bookId: number;
  available: number;
  onBorrowed: () => void;
};

export function BorrowButton({ bookId, available, onBorrowed }: Props) {
  const [loading, setLoading] = useState(false);
  const { token, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const isOut = available <= 0;

  async function handleBorrow() {
    if (!token) {
      navigate("/login?message=" + encodeURIComponent("Please log in to borrow books."));
      return;
    }

    setLoading(true);
    try {
      await apiFetch(`/borrow/${bookId}`, { method: "POST" }, token);
      notify("Book borrowed! Check your dashboard for the 7-day due date.", "success");
      onBorrowed();
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) {
        await logout();
        navigate("/login?message=" + encodeURIComponent("Please log in to borrow books."));
        return;
      }
      notify(err.message || "Unable to borrow this book.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.button
      whileTap={{ scale: isOut || loading ? 1 : 0.97 }}
      onClick={handleBorrow}
      disabled={isOut || loading}
      className={`inline-flex min-w-[210px] items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all ${
        isOut
          ? "cursor-not-allowed border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
          : "btn-primary"
      }`}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Borrowing...
        </>
      ) : isOut ? (
        <>
          <XCircle className="h-4 w-4" />
          Currently Out of Stock
        </>
      ) : !token ? (
        <>
          <Lock className="h-4 w-4" />
          Login to Borrow
        </>
      ) : (
        <>
          <BookPlus className="h-4 w-4" />
          Borrow for 7 Days
        </>
      )}
    </motion.button>
  );
}
