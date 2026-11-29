import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import QRCode from "qrcode";
import { Check, Copy, Printer, QrCode, X } from "lucide-react";
import { BorrowRecord } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

type Props = {
  record: BorrowRecord | null;
  onClose: () => void;
};

export function PickupSlipModal({ record, onClose }: Props) {
  const { user } = useAuth();
  const { notify } = useToast();
  const [qrUrl, setQrUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!record?.pickupCode) {
      setQrUrl("");
      return;
    }
    QRCode.toDataURL(record.pickupCode, {
      width: 220,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(""));
  }, [record]);

  function copyCode() {
    if (!record?.pickupCode) return;
    navigator.clipboard.writeText(record.pickupCode);
    setCopied(true);
    notify("Pickup code copied!", "success");
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <AnimatePresence>
      {record && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-md overflow-hidden p-6 shadow-lifted"
          >
            <div className="flex items-start justify-between gap-4 border-b border-paper-200 pb-4 dark:border-charcoal-800">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <QrCode className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                    Library Pickup Slip
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    {record.status === "RESERVED"
                      ? "Show this QR at the counter within 48 hours"
                      : "Show this QR when returning your book"}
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

            {/* QR Code Area */}
            <div className="mt-5 flex flex-col items-center rounded-2xl border border-dashed border-paper-200 bg-paper-50 p-5 dark:border-charcoal-700 dark:bg-charcoal-800">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`QR Code ${record.pickupCode}`}
                  className="h-44 w-44 rounded-xl border border-paper-200 bg-white p-2 shadow-sm"
                />
              ) : (
                <div className="flex h-44 w-44 items-center justify-center rounded-xl bg-white text-xs text-slate-400">
                  Generating QR...
                </div>
              )}

              {record.pickupCode && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-paper-200 bg-white px-3.5 py-1.5 dark:border-charcoal-700 dark:bg-charcoal-900">
                  <span className="font-mono text-base font-extrabold tracking-widest text-brand-600 dark:text-brand-400">
                    {record.pickupCode}
                  </span>
                  <button
                    onClick={copyCode}
                    className="rounded-md p-1 text-slate-400 transition hover:bg-paper-100 hover:text-slate-700 dark:hover:bg-charcoal-800 dark:hover:text-white"
                    title="Copy Pickup Code"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-forest-600 dark:text-forest-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Receipt Details */}
            <div className="mt-4 space-y-2 rounded-xl border border-paper-200 bg-white p-4 text-xs dark:border-charcoal-700 dark:bg-charcoal-900">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-zinc-400">Book</span>
                <span className="text-right font-semibold text-slate-900 dark:text-zinc-100">
                  {record.book.title}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-zinc-400">Member</span>
                <span className="font-medium text-slate-800 dark:text-zinc-200">
                  {user?.name || "-"} ({user?.memberId || "-"})
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-zinc-400">Status</span>
                <span className="font-bold text-brand-600 dark:text-brand-400">
                  {record.status === "RESERVED" ? "READY FOR PICKUP" : record.status}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-zinc-400">
                  {record.status === "RESERVED" ? "Hold Until" : "Due Date"}
                </span>
                <span className="font-semibold text-slate-900 dark:text-zinc-100">
                  {new Date(record.dueDate).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button onClick={() => window.print()} className="btn-secondary text-xs">
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>
              <button onClick={onClose} className="btn-primary text-xs">
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
