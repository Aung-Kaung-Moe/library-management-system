import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Pencil,
  Plus,
  QrCode,
  ReceiptText,
  RotateCcw,
  Search,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { ApiError, apiFetch } from "../lib/api";
import { AdminBorrow, AdminMember, AdminMemberDetail, AdminStats, Book } from "../types";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getGenreBadgeClass } from "../lib/genreColors";
import { PageShell } from "../components/ui/PageShell";
import { BookFormModal, BookFormValues } from "../components/admin/BookFormModal";
import { MemberDetailModal } from "../components/admin/MemberDetailModal";

type Tab = "counter" | "books" | "borrows" | "members";
type BorrowFilter = "ALL" | "RESERVED" | "BORROWED" | "OVERDUE" | "RETURNED";

export function AdminPage() {
  const { user, token, logout } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<Tab>("books");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [borrows, setBorrows] = useState<AdminBorrow[]>([]);
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [borrowFilter, setBorrowFilter] = useState<BorrowFilter>("ALL");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [saving, setSaving] = useState(false);

  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberDetailLoading, setMemberDetailLoading] = useState(false);
  const [selectedMemberDetail, setSelectedMemberDetail] = useState<AdminMemberDetail | null>(null);

  const [scanCode, setScanCode] = useState("");
  const [scanLoading, setScanLoading] = useState(false);
  const [scannedRecord, setScannedRecord] = useState<AdminBorrow | null>(null);
  const [scanError, setScanError] = useState("");

  const loadAll = useCallback(async () => {
    if (!token) {
      navigate("/login?message=" + encodeURIComponent("Admin login required."));
      return;
    }
    if (user?.role !== "ADMIN") {
      notify("Admin privileges are required to view this page.", "error");
      navigate("/");
      return;
    }

    setLoading(true);
    try {
      const [statsRes, booksRes, borrowsRes, membersRes] = await Promise.all([
        apiFetch("/admin/stats", {}, token),
        apiFetch("/books", {}, token),
        apiFetch("/admin/borrows", {}, token),
        apiFetch("/admin/members", {}, token),
      ]);
      setStats(statsRes.data);
      setBooks(booksRes.data?.books || []);
      setBorrows(borrowsRes.data || []);
      setMembers(membersRes.data || []);
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) {
        await logout();
        navigate("/login");
        return;
      }
      notify(err.message || "Failed to load admin data.", "error");
    } finally {
      setLoading(false);
    }
  }, [token, user, navigate, logout, notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function openMemberDetail(memberId: number) {
    if (!token) return;
    setMemberModalOpen(true);
    setMemberDetailLoading(true);
    setSelectedMemberDetail(null);
    try {
      const res = await apiFetch(`/admin/members/${memberId}`, {}, token);
      setSelectedMemberDetail(res.data);
    } catch (e) {
      notify((e as Error).message || "Unable to load member details.", "error");
      setMemberModalOpen(false);
    } finally {
      setMemberDetailLoading(false);
    }
  }

  async function handleSaveBook(values: BookFormValues) {
    if (!token) return;
    setSaving(true);
    try {
      if (editingBook) {
        await apiFetch(
          `/admin/books/${editingBook.id}`,
          { method: "PUT", body: JSON.stringify(values) },
          token
        );
        notify(`Updated "${values.title}".`, "success");
      } else {
        await apiFetch(
          "/admin/books",
          { method: "POST", body: JSON.stringify(values) },
          token
        );
        notify(`Added "${values.title}" to catalog.`, "success");
      }
      setModalOpen(false);
      setEditingBook(null);
      await loadAll();
    } catch (e) {
      notify((e as Error).message || "Unable to save book.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBook(book: Book) {
    if (!token) return;
    if (!window.confirm(`Delete "${book.title}" permanently?`)) return;
    try {
      await apiFetch(`/admin/books/${book.id}`, { method: "DELETE" }, token);
      notify(`Deleted "${book.title}".`, "info");
      await loadAll();
    } catch (e) {
      notify((e as Error).message || "Cannot delete book.", "error");
    }
  }

  async function handleMarkPaid(borrowId: number) {
    if (!token) return;
    try {
      await apiFetch(`/admin/borrows/${borrowId}/mark-paid`, { method: "POST" }, token);
      notify("Overdue fine marked as paid.", "success");
      await loadAll();
      if (selectedMemberDetail) {
        await openMemberDetail(selectedMemberDetail.member.id);
      }
      if (scannedRecord && scannedRecord.id === borrowId) {
        await lookupCode(scannedRecord.pickupCode || "");
      }
    } catch (e) {
      notify((e as Error).message || "Unable to mark fine as paid.", "error");
    }
  }

  async function lookupCode(codeToLookup: string) {
    if (!token || !codeToLookup.trim()) return;
    setScanLoading(true);
    setScanError("");
    try {
      const res = await apiFetch(
        `/admin/pickup/${encodeURIComponent(codeToLookup.trim())}`,
        {},
        token
      );
      setScannedRecord(res.data);
    } catch (e) {
      setScannedRecord(null);
      setScanError((e as Error).message || "Booking code not found.");
    } finally {
      setScanLoading(false);
    }
  }

  async function handleConfirmPickup(borrowId: number) {
    if (!token) return;
    try {
      const res = await apiFetch(`/admin/borrows/${borrowId}/confirm-pickup`, { method: "POST" }, token);
      notify("Book handed over! 7-day loan started.", "success");
      setScannedRecord(res.data);
      await loadAll();
    } catch (e) {
      notify((e as Error).message || "Unable to confirm pickup.", "error");
    }
  }

  async function handleConfirmReturn(borrowId: number) {
    if (!token) return;
    try {
      const res = await apiFetch(`/admin/borrows/${borrowId}/confirm-return`, { method: "POST" }, token);
      notify("Book checked back in!", "success");
      setScannedRecord(res.data);
      await loadAll();
    } catch (e) {
      notify((e as Error).message || "Unable to confirm return.", "error");
    }
  }

  const filteredBorrows = borrows.filter((b) => {
    if (borrowFilter === "RESERVED") return b.status === "RESERVED";
    if (borrowFilter === "BORROWED") return b.status === "BORROWED";
    if (borrowFilter === "RETURNED") return b.status === "RETURNED";
    if (borrowFilter === "OVERDUE") return b.status === "BORROWED" && b.overdueDaysLive > 0;
    return true;
  });

  return (
    <PageShell>
      {/* Header */}
      <section className="surface-card mb-6 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <Shield className="h-3.5 w-3.5" />
            Librarian Admin Console
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-zinc-100">
            Library Operations
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Manage book inventory, inspect members, monitor active loans, and settle overdue fines.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingBook(null);
            setModalOpen(true);
          }}
          className="btn-primary self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          Add New Book
        </button>
      </section>

      {/* Stats Grid */}
      {stats && (
        <section className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: "Total Books",
              value: `${stats.totalBooks} (${stats.availableCopies}/${stats.totalCopies})`,
              icon: BookOpen,
              tone: "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400",
              onClick: () => setTab("books"),
            },
            {
              label: "Members",
              value: String(stats.totalMembers),
              icon: Users,
              tone: "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
              onClick: () => setTab("members"),
            },
            {
              label: "Active / Overdue",
              value: `${stats.activeBorrows} / ${stats.overdueBorrows}`,
              icon: stats.overdueBorrows > 0 ? AlertTriangle : BookMarked,
              tone:
                stats.overdueBorrows > 0
                  ? "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
                  : "bg-emerald-50 text-forest-600 dark:bg-emerald-500/15 dark:text-forest-400",
              onClick: () => setTab("borrows"),
            },
            {
              label: "Unpaid / Paid Fines",
              value: `${stats.totalFineUnpaid.toLocaleString()} / ${stats.totalFineCollected.toLocaleString()} MMK`,
              icon: ReceiptText,
              tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
              onClick: () => setTab("borrows"),
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.onClick}
                className="surface-card flex items-center gap-3.5 p-4 text-left transition hover:border-brand-500/50 hover:shadow-lifted"
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">{card.label}</p>
                  <p className="truncate text-base font-bold text-slate-900 dark:text-zinc-100">
                    {card.value}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* Tabs */}
      <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-paper-200 pb-3 dark:border-charcoal-800">
        {(
          [
            { id: "counter" as Tab, label: "Counter Desk (QR)" },
            { id: "books" as Tab, label: `Manage Books (${books.length})` },
            { id: "members" as Tab, label: `Members (${members.length})` },
            { id: "borrows" as Tab, label: `Borrows & Fines (${borrows.length})` },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`relative isolate rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? "text-white"
                  : "text-slate-600 hover:bg-paper-100 dark:text-zinc-400 dark:hover:bg-charcoal-800"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="admin-active-tab"
                  transition={{ type: "spring", stiffness: 460, damping: 34 }}
                  className="absolute inset-0 z-0 rounded-xl bg-brand-500 shadow-sm"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="surface-card h-64 animate-pulse" />
      ) : tab === "counter" ? (
        <div className="surface-card p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <QrCode className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
                Library Counter — QR / Pickup Code Desk
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Scan a member&apos;s QR code with a USB scanner or type their pickup code (e.g. AUR-123456) to hand over or check in a book.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupCode(scanCode);
            }}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={scanCode}
                onChange={(e) => setScanCode(e.target.value)}
                placeholder="Scan QR or enter pickup code (e.g. AUR-482913)..."
                autoFocus
                className="field-input pl-11 font-mono"
              />
            </div>
            <button type="submit" disabled={scanLoading || !scanCode.trim()} className="btn-primary px-6">
              {scanLoading ? "Searching..." : "Lookup Code"}
            </button>
          </form>

          {scanError && (
            <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200">
              {scanError}
            </p>
          )}

          {scannedRecord && (
            <div className="mt-6 rounded-2xl border border-paper-200 bg-paper-50 p-5 dark:border-charcoal-700 dark:bg-charcoal-800">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-brand-600 dark:text-brand-400">
                      {scannedRecord.pickupCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        scannedRecord.status === "RESERVED"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                          : scannedRecord.status === "BORROWED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : "bg-slate-200 text-slate-700 dark:bg-charcoal-700 dark:text-zinc-300"
                      }`}
                    >
                      {scannedRecord.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-zinc-100">
                    {scannedRecord.bookTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    by {scannedRecord.bookAuthor}
                  </p>
                  <p className="mt-2 text-sm text-slate-700 dark:text-zinc-300">
                    Member: <strong>{scannedRecord.userName}</strong>{" "}
                    <span className="font-mono text-xs text-slate-500">({scannedRecord.memberId})</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    Due / Hold Date: {new Date(scannedRecord.dueDate).toLocaleDateString()} &middot; Live Fine:{" "}
                    <strong className={scannedRecord.fineAmountLive > 0 ? "text-rose-600" : "text-forest-600"}>
                      {scannedRecord.fineAmountLive.toLocaleString()} MMK
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {scannedRecord.status === "RESERVED" && (
                    <button
                      onClick={() => handleConfirmPickup(scannedRecord.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-500"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm Handover (Check Out)
                    </button>
                  )}
                  {scannedRecord.status === "BORROWED" && (
                    <button
                      onClick={() => handleConfirmReturn(scannedRecord.id)}
                      className="btn-primary"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Confirm Return (Check In)
                    </button>
                  )}
                  {scannedRecord.fineAmountLive > 0 && !scannedRecord.finePaid && (
                    <button
                      onClick={() => handleMarkPaid(scannedRecord.id)}
                      className="btn-secondary text-xs"
                    >
                      Mark Fine Paid
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : tab === "books" ? (
        <div className="surface-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-paper-200 bg-paper-50 text-xs uppercase text-slate-500 dark:border-charcoal-800 dark:bg-charcoal-800 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Book</th>
                <th className="px-4 py-3">Genre</th>
                <th className="px-4 py-3">Copies</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-charcoal-800">
              {books.map((book) => (
                <tr key={book.id} className="hover:bg-paper-50/70 dark:hover:bg-charcoal-800/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={book.coverImage}
                        alt={book.title}
                        className="h-12 w-9 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-zinc-100">
                          {book.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getGenreBadgeClass(
                        book.genre
                      )}`}
                    >
                      {book.genre}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">
                    <span
                      className={
                        book.availableCopies === 0
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-forest-600 dark:text-forest-400"
                      }
                    >
                      {book.availableCopies}
                    </span>{" "}
                    / {book.totalCopies}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-zinc-400">
                    {(book.reviewCount ?? 0) > 0
                      ? `${(book.averageRating ?? 0).toFixed(1)} ★ (${book.reviewCount})`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditingBook(book);
                          setModalOpen(true);
                        }}
                        className="rounded-lg border border-paper-200 p-2 text-slate-600 transition hover:border-brand-500 hover:text-brand-600 dark:border-charcoal-700 dark:text-zinc-300"
                        title="Edit book"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteBook(book)}
                        className="rounded-lg border border-paper-200 p-2 text-slate-600 transition hover:border-rose-400 hover:text-rose-600 dark:border-charcoal-700 dark:text-zinc-300"
                        title="Delete book"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "members" ? (
        <div className="surface-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-paper-200 bg-paper-50 text-xs uppercase text-slate-500 dark:border-charcoal-800 dark:bg-charcoal-800 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Member ID</th>
                <th className="px-4 py-3">Active / Total Loans</th>
                <th className="px-4 py-3">Unpaid Fine</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-paper-200 dark:divide-charcoal-800">
              {members.map((m) => (
                <tr
                  key={m.id}
                  onClick={() => openMemberDetail(m.id)}
                  className="cursor-pointer transition hover:bg-brand-50/50 dark:hover:bg-charcoal-800/60"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                        {m.name.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900 dark:text-zinc-100">{m.name}</p>
                          {m.role === "ADMIN" && (
                            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                              ADMIN
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    {m.memberId}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-zinc-300">
                    <span className="text-brand-600 dark:text-brand-400">{m.activeBorrowCount}</span>{" "}
                    active / {m.totalBorrowCount} total
                  </td>
                  <td className="px-4 py-3 text-xs font-bold">
                    <span
                      className={
                        m.unpaidFineTotal > 0
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-forest-600 dark:text-forest-400"
                      }
                    >
                      {m.unpaidFineTotal.toLocaleString()} MMK
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400">
                      View
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["ALL", "RESERVED", "BORROWED", "OVERDUE", "RETURNED"] as BorrowFilter[]).map((f) => (
              <button
                key={f}
                onClick={() => setBorrowFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  borrowFilter === f
                    ? "bg-brand-500 text-white"
                    : "border border-paper-200 bg-white text-slate-600 hover:border-brand-500/40 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-zinc-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="surface-card overflow-x-auto">
            {filteredBorrows.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                No borrow records match this filter.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-paper-200 bg-paper-50 text-xs uppercase text-slate-500 dark:border-charcoal-800 dark:bg-charcoal-800 dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Book</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Fine</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-paper-200 dark:divide-charcoal-800">
                  {filteredBorrows.map((row) => (
                    <tr key={row.id} className="hover:bg-paper-50/70 dark:hover:bg-charcoal-800/40">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openMemberDetail(row.userId)}
                          className="text-left hover:underline"
                        >
                          <p className="font-semibold text-brand-600 dark:text-brand-400">
                            {row.userName}
                          </p>
                          <p className="font-mono text-xs text-slate-500 dark:text-zinc-400">
                            {row.memberId}
                          </p>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 dark:text-zinc-100">
                          {row.bookTitle}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-zinc-400">{row.bookAuthor}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-zinc-300">
                        {new Date(row.dueDate).toLocaleDateString()}
                        {row.overdueDaysLive > 0 && (
                          <span className="ml-1.5 font-semibold text-rose-600 dark:text-rose-400">
                            (+{row.overdueDaysLive}d)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            row.status === "RETURNED"
                              ? "bg-slate-100 text-slate-700 dark:bg-charcoal-800 dark:text-zinc-300"
                              : row.overdueDaysLive > 0
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                              : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {row.fineAmountLive > 0 ? (
                          <span
                            className={
                              row.finePaid
                                ? "text-forest-600 line-through dark:text-forest-400"
                                : "text-rose-600 dark:text-rose-400"
                            }
                          >
                            {row.fineAmountLive.toLocaleString()} MMK
                          </span>
                        ) : (
                          <span className="text-slate-400">0 MMK</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {row.status === "RESERVED" && (
                            <button
                              onClick={() => handleConfirmPickup(row.id)}
                              className="rounded-lg bg-forest-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-forest-500"
                            >
                              Check Out
                            </button>
                          )}
                          {row.status === "BORROWED" && (
                            <button
                              onClick={() => handleConfirmReturn(row.id)}
                              className="btn-secondary px-2.5 py-1.5 text-xs"
                            >
                              Check In
                            </button>
                          )}
                          {row.fineAmountLive > 0 &&
                            (row.finePaid ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest-600 dark:text-forest-400">
                                <CheckCircle2 className="h-4 w-4" />
                                Paid
                              </span>
                            ) : (
                              <button
                                onClick={() => handleMarkPaid(row.id)}
                                className="btn-primary px-2.5 py-1.5 text-xs"
                              >
                                Mark Paid
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      <BookFormModal
        open={modalOpen}
        editingBook={editingBook}
        saving={saving}
        onSubmit={handleSaveBook}
        onClose={() => {
          setModalOpen(false);
          setEditingBook(null);
        }}
      />

      <MemberDetailModal
        open={memberModalOpen}
        loading={memberDetailLoading}
        detail={selectedMemberDetail}
        onMarkPaid={handleMarkPaid}
        onClose={() => setMemberModalOpen(false)}
      />
    </PageShell>
  );
}
