import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookPlus, Loader2, X } from "lucide-react";
import { Book } from "../../types";

export type BookFormValues = {
  title: string;
  author: string;
  genre: string;
  description: string;
  coverImage: string;
  totalCopies: number;
  availableCopies: number;
};

type Props = {
  open: boolean;
  editingBook: Book | null;
  saving: boolean;
  onSubmit: (values: BookFormValues) => void;
  onClose: () => void;
};

const EMPTY_FORM: BookFormValues = {
  title: "",
  author: "",
  genre: "Fiction",
  description: "",
  coverImage: "",
  totalCopies: 5,
  availableCopies: 5,
};

export function BookFormModal({ open, editingBook, saving, onSubmit, onClose }: Props) {
  const [form, setForm] = useState<BookFormValues>(EMPTY_FORM);

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title,
        author: editingBook.author,
        genre: editingBook.genre,
        description: editingBook.description,
        coverImage: editingBook.coverImage,
        totalCopies: editingBook.totalCopies,
        availableCopies: editingBook.availableCopies,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingBook, open]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit(form);
  }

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
          <motion.form
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="surface-card max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 shadow-lifted"
          >
            <div className="flex items-center justify-between gap-4 border-b border-paper-200 pb-4 dark:border-charcoal-800">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  <BookPlus className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                    {editingBook ? "Edit Book" : "Add New Book"}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    {editingBook ? `Updating #${editingBook.id}` : "Add a new volume to the catalog"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-paper-100 dark:hover:bg-charcoal-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  Title
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Book title"
                  className="field-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  Author
                </label>
                <input
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  placeholder="Author name"
                  className="field-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  Genre
                </label>
                <input
                  required
                  value={form.genre}
                  onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  placeholder="Fiction, Science, etc."
                  className="field-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  Cover Image URL
                </label>
                <input
                  required
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="field-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  Total Copies
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.totalCopies}
                  onChange={(e) => setForm({ ...form, totalCopies: Number(e.target.value) })}
                  className="field-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  Available Copies
                </label>
                <input
                  type="number"
                  min={0}
                  max={form.totalCopies}
                  required
                  value={form.availableCopies}
                  onChange={(e) => setForm({ ...form, availableCopies: Number(e.target.value) })}
                  className="field-input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-zinc-400">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short synopsis..."
                  className="field-input resize-none"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button type="button" onClick={onClose} disabled={saving} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : editingBook ? (
                  "Save Changes"
                ) : (
                  "Create Book"
                )}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
