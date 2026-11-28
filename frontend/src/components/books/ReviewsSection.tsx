import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, MessageSquare, Send, Star, Trash2 } from "lucide-react";
import { apiFetch } from "../../lib/api";
import { Review } from "../../types";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

type Props = {
  bookId: number;
  onRatingUpdated: () => void;
};

export function ReviewsSection({ bookId, onRatingUpdated }: Props) {
  const { user, token } = useAuth();
  const { notify } = useToast();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/books/${bookId}/reviews`);
      const list: Review[] = res.data || [];
      setReviews(list);
      if (user) {
        const mine = list.find((r) => r.userId === user.id);
        if (mine) {
          setRating(mine.rating);
          setComment(mine.comment);
        }
      }
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [bookId, user]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !comment.trim()) return;

    setSubmitting(true);
    try {
      await apiFetch(
        `/books/${bookId}/reviews`,
        {
          method: "POST",
          body: JSON.stringify({ rating, comment: comment.trim() }),
        },
        token
      );
      notify("Your review has been published!", "success");
      await loadReviews();
      onRatingUpdated();
    } catch (err) {
      notify((err as Error).message || "Unable to save review.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(reviewId: number) {
    if (!token) return;
    try {
      await apiFetch(`/books/${bookId}/reviews/${reviewId}`, { method: "DELETE" }, token);
      notify("Review removed.", "info");
      setComment("");
      setRating(5);
      await loadReviews();
      onRatingUpdated();
    } catch (err) {
      notify((err as Error).message || "Unable to delete review.", "error");
    }
  }

  const myReview = user ? reviews.find((r) => r.userId === user.id) : null;

  return (
    <section className="surface-card mt-8 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-200 pb-4 dark:border-charcoal-800">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-brand-500" />
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-zinc-100">
            Reader Reviews ({reviews.length})
          </h2>
        </div>
      </div>

      {/* Review Form */}
      {token ? (
        <form
          onSubmit={handleSubmit}
          className="mt-5 rounded-2xl border border-paper-200 bg-paper-50 p-4 sm:p-5 dark:border-charcoal-700 dark:bg-charcoal-800"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
              {myReview ? "Update your review" : "Rate & review this book"}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoverRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="rounded-md p-1 transition hover:scale-110"
                    aria-label={`Rate ${star} star`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        active
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300 dark:text-zinc-600"
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-1.5 text-xs font-bold text-slate-600 dark:text-zinc-400">
                {rating}/5
              </span>
            </div>
          </div>

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts on this book..."
            className="field-input mt-3 resize-none"
          />

          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              disabled={submitting || !comment.trim()}
              className="btn-primary py-2 text-xs sm:text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  {myReview ? "Update Review" : "Post Review"}
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-paper-200 bg-paper-50 px-5 py-4 text-sm dark:border-charcoal-700 dark:bg-charcoal-800">
          <span className="text-slate-600 dark:text-zinc-400">
            Sign in to rate this book and share your review with other readers.
          </span>
          <Link to="/login" className="btn-primary py-2 text-xs">
            Sign In to Review
          </Link>
        </div>
      )}

      {/* Review List */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-paper-100 dark:bg-charcoal-800" />
        ) : reviews.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-zinc-400">
            No reviews yet. Be the first reader to share your thoughts!
          </p>
        ) : (
          reviews.map((rev) => {
            const canDelete = user && (user.id === rev.userId || user.role === "ADMIN");
            return (
              <div
                key={rev.id}
                className="rounded-2xl border border-paper-200 bg-white p-4 dark:border-charcoal-700 dark:bg-charcoal-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                      {rev.userName.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                          {rev.userName}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">{rev.memberId}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              s <= rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-200 dark:text-zinc-700"
                            }`}
                          />
                        ))}
                        <span className="ml-1.5 text-[11px] text-slate-400">
                          {new Date(rev.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      onClick={() => handleDelete(rev.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      title="Delete review"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                  {rev.comment}
                </p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
