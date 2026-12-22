import { useState, type FormEvent } from "react";
import { CheckCircle2, Star } from "lucide-react";
import type { OrderReview } from "../types/restaurant";

interface OrderReviewCardProps {
  existingReview?: OrderReview;
  onSubmit: (payload: { rating: 1 | 2 | 3 | 4 | 5; comment?: string }) => void;
}

export function OrderReviewCard({
  existingReview,
  onSubmit,
}: OrderReviewCardProps) {
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 0);
  const [comment, setComment] = useState<string>(existingReview?.comment ?? "");

  if (existingReview) {
    return (
      <section
        aria-label="Submitted review"
        className="rounded-3xl bg-[#171717] p-5 text-center ring-1 ring-white/10 sm:p-6"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-3 font-display text-xl font-bold text-white">
          Thank you for your feedback!
        </h2>
        <div
          className="mt-2 flex items-center justify-center gap-1"
          aria-label={`Rated ${existingReview.rating} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-5 w-5 ${
                star <= existingReview.rating
                  ? "fill-[#FF6B2C] text-[#FF6B2C]"
                  : "text-white/15"
              }`}
            />
          ))}
        </div>
        {existingReview.comment && (
          <p className="mt-3 text-sm italic text-[#A1A1AA]">
            “{existingReview.comment}”
          </p>
        )}
      </section>
    );
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (rating < 1 || rating > 5) return;
    onSubmit({
      rating: rating as 1 | 2 | 3 | 4 | 5,
      comment,
    });
  };

  return (
    <section
      aria-label="Rate your experience"
      className="rounded-3xl bg-[#171717] p-5 ring-1 ring-white/10 sm:p-6"
    >
      <h2 className="font-display text-xl font-bold text-white">
        How was your meal?
      </h2>
      <p className="mt-1 text-sm text-[#A1A1AA]">
        Tap a star to leave a quick review for Zaiqa.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div
          className="flex items-center justify-center gap-2 sm:justify-start"
          role="radiogroup"
          aria-label="Star rating"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= rating;
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`${star} star${star > 1 ? "s" : ""}`}
                onClick={() => setRating(star)}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0D0D0D] ring-1 ring-white/10 transition-colors hover:ring-[#FF6B2C]/60 active:scale-95"
              >
                <Star
                  className={`h-6 w-6 transition-colors ${
                    active ? "fill-[#FF6B2C] text-[#FF6B2C]" : "text-white/25"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div>
          <label
            htmlFor="order-review-comment"
            className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
          >
            Short comment (optional)
          </label>
          <textarea
            id="order-review-comment"
            rows={2}
            maxLength={200}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Share a quick note about the food or service..."
            className="w-full resize-none rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA]/70 ring-1 ring-white/12 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
          />
        </div>

        <button
          type="submit"
          disabled={rating === 0}
          className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
        >
          Submit Review
        </button>
      </form>
    </section>
  );
}
