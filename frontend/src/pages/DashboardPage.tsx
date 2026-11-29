import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BookMarked,
  Check,
  Copy,
  Library,
  Mail,
  ReceiptText,
  User as UserIcon,
} from "lucide-react";
import { ApiError, apiFetch } from "../lib/api";
import { BorrowRecord, ReturnSummary } from "../types";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { PageShell } from "../components/ui/PageShell";
import { BorrowedBookCard } from "../components/dashboard/BorrowedBookCard";
import { ReturnSummaryModal } from "../components/dashboard/ReturnSummaryModal";

export function DashboardPage() {
  const { user, token, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [records, setRecords] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [summary, setSummary] = useState<ReturnSummary | null>(null);

  const load = useCallback(async () => {
    if (!token) {
      navigate("/login?message=" + encodeURIComponent("Please log in to view your dashboard."));
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/my-borrowed-books", {}, token);
      const active = (res.data || []).filter(
        (r: BorrowRecord) => r.status === "RESERVED" || r.status === "BORROWED"
      );
      setRecords(active);
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) {
        await logout();
        navigate("/login?message=" + encodeURIComponent("Please log in to view your dashboard."));
        return;
      }
      notify(err.message || "Failed to load borrowed books.", "error");
    } finally {
      setLoading(false);
    }
  }, [token, navigate, logout, notify]);

  useEffect(() => {
    load();
  }, [load]);

  function copyMemberId() {
    if (!user?.memberId) return;
    navigator.clipboard.writeText(user.memberId);
    setCopied(true);
    notify("Member ID copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  }

  const overdueCount = records.filter((r) => r.overdueDaysLive > 0).length;
  const totalFine = records.reduce((sum, r) => sum + r.fineAmountLive, 0);

  return (
    <PageShell>
      {/* Profile Card */}
      <section className="surface-card mb-6 flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-brand-600 dark:text-brand-400">
            Reader Dashboard
          </span>
          <h1 className="mt-1 font-serif text-3xl font-bold text-stone-900 sm:text-4xl dark:text-stone-100">
            Welcome back, {user?.name || "Reader"}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-stone-600 sm:text-sm dark:text-stone-400">
            <span className="inline-flex items-center gap-1.5">
              <UserIcon className="h-4 w-4 text-brand-500" />
              {user?.name || "-"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-4 w-4 text-brand-500" />
              {user?.email || "-"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-brand-500/25 bg-brand-50 px-4 py-3 dark:bg-brand-500/10">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Your Member ID
            </div>
            <div className="font-mono text-base font-bold text-stone-900 dark:text-stone-100">
              {user?.memberId || "-"}
            </div>
          </div>
          <button
            onClick={copyMemberId}
            className="rounded-xl border border-brand-500/25 bg-white p-2 text-brand-600 transition hover:bg-brand-500 hover:text-white dark:bg-charcoal-800 dark:text-brand-400 dark:hover:bg-brand-500 dark:hover:text-white"
            title="Copy Member ID"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Active Loans",
            value: String(records.length),
            icon: BookMarked,
            accent: "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
          },
          {
            label: "Overdue Books",
            value: String(overdueCount),
            icon: AlertTriangle,
            accent:
              overdueCount > 0
                ? "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
                : "bg-emerald-50 text-forest-600 dark:bg-emerald-500/15 dark:text-forest-400",
          },
          {
            label: "Estimated Fine",
            value: `${totalFine.toLocaleString()} MMK`,
            icon: ReceiptText,
            accent:
              totalFine > 0
                ? "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
                : "bg-emerald-50 text-forest-600 dark:bg-emerald-500/15 dark:text-forest-400",
          },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="surface-card flex items-center gap-4 p-5"
            >
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.accent}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-stone-500 dark:text-stone-400">{stat.label}</p>
                <p className="mt-0.5 text-2xl font-bold text-stone-900 dark:text-stone-100">
                  {stat.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* Active Borrowed Books */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl dark:text-stone-100">
          Active Borrowed Books
        </h2>
        <Link
          to="/books"
          className="text-xs font-semibold text-brand-600 transition hover:underline dark:text-brand-400"
        >
          Browse catalog &rarr;
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="surface-card h-56 animate-pulse" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <div className="surface-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
            <Library className="h-7 w-7" />
          </span>
          <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-100">
            No active borrowed books
          </h3>
          <p className="mt-2 max-w-md text-sm text-stone-500 dark:text-stone-400">
            Your reading shelf is currently empty. Browse the catalog to borrow your next volume.
          </p>
          <Link to="/books" className="btn-primary mt-6">
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {records.map((r, idx) => (
              <BorrowedBookCard
                key={r.id}
                record={r}
                index={idx}
                onDone={load}
                onReturnSummary={setSummary}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <ReturnSummaryModal summary={summary} onClose={() => setSummary(null)} />
    </PageShell>
  );
}
