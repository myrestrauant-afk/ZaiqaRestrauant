import { useMemo } from "react";
import { MessageSquare, Star } from "lucide-react";
import { useZaiqaStore } from "../../store/ZaiqaStore";

function formatReviewDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function AdminReviewsTab() {
  const { reviews } = useZaiqaStore();

  const sortedReviews = useMemo(
    () =>
      [...reviews].sort(
        (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
      ),
    [reviews]
  );

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <div className="space-y-5">
      {/* Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#171717] p-5 ring-1 ring-white/8">
        <div>
          <p className="text-xs font-medium text-[#A1A1AA]">
            Overall Guest Rating
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-white tabular-nums">
              {reviews.length > 0 ? avgRating.toFixed(1) : "—"}
            </span>
            <span className="text-sm text-[#A1A1AA] tabular-nums">
              {reviews.length === 1 ? "1 review" : `${reviews.length} reviews`}
            </span>
          </div>
        </div>
        <div
          className="flex items-center gap-1"
          aria-label={`Average ${avgRating.toFixed(1)} out of 5 stars`}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-6 w-6 ${
                star <= Math.round(avgRating)
                  ? "fill-[#FF6B2C] text-[#FF6B2C]"
                  : "text-white/15"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {sortedReviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[#171717] px-5 py-14 text-center ring-1 ring-white/8">
          <MessageSquare className="h-7 w-7 text-[#A1A1AA]/60" />
          <p className="mt-3 text-sm font-semibold text-white">
            No customer reviews yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#A1A1AA]">
            Once orders are marked as paid, guests are prompted to submit a
            5-star review that appears here instantly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {sortedReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl bg-[#171717] p-5 ring-1 ring-white/8"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-white">
                    {review.customerName}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A1A1AA] tabular-nums">
                    Table {review.tableNumber} · Order #{review.orderId} ·{" "}
                    {formatReviewDate(review.createdAt)}
                  </p>
                </div>
                <div
                  className="flex shrink-0 items-center gap-0.5"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= review.rating
                          ? "fill-[#FF6B2C] text-[#FF6B2C]"
                          : "text-white/15"
                      }`}
                    />
                  ))}
                </div>
              </div>
              {review.comment ? (
                <p className="mt-3 text-sm leading-relaxed text-[#E4E4E7]">
                  “{review.comment}”
                </p>
              ) : (
                <p className="mt-3 text-xs italic text-[#A1A1AA]/70">
                  No written comment provided.
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
