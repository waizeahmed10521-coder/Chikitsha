import { Pencil, ThumbsUp, Trash2 } from 'lucide-react';
import { PatientReview } from '../types';
import { StarRating } from './StarRating';

interface ReviewCardProps {
  review: PatientReview;
  currentUserId?: string;
  isLiked: boolean;
  onToggleHelpful: (reviewId: string) => void;
  onEdit: (review: PatientReview) => void;
  onDelete: (reviewId: string) => void;
  onOpenTarget?: (review: PatientReview) => void;
  compact?: boolean;
}

export function ReviewCard({
  review,
  currentUserId,
  isLiked,
  onToggleHelpful,
  onEdit,
  onDelete,
  onOpenTarget,
  compact = false,
}: ReviewCardProps) {
  const isAuthor = Boolean(currentUserId && review.authorId === currentUserId);
  const categoryLabel =
    review.targetType === 'college'
      ? 'Medical College'
      : review.targetType === 'doctor'
      ? 'Doctor'
      : 'Hospital';

  return (
    <article className={`${compact ? 'py-5' : 'py-6'} border-b border-[#E4DDD0] last:border-b-0`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E5A52]">
          <span className="font-medium text-[#1A1918]">{review.authorName}</span>
          <span aria-hidden="true">·</span>
          <span>{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{review.visitType}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{review.visitDate}</span>
        </div>
        <StarRating value={review.rating} showValue />
      </div>

      {onOpenTarget && !compact && (
        <button
          type="button"
          onClick={() => onOpenTarget(review)}
          className="text-xs font-medium text-[#14532D] hover:underline mb-1 cursor-pointer text-left"
        >
          {review.targetName}
        </button>
      )}

      <h4 className="font-serif text-lg text-[#1A1918] leading-snug mb-1.5">
        {review.title}
      </h4>

      <p className="text-sm text-[#3F3C36] leading-relaxed max-w-prose">
        {review.comment}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5E5A52]">
        <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
          <span>Dept: {review.department}</span>
          <span aria-hidden="true">·</span>
          <span>Wait {review.waitTimeRating}/5</span>
          <span aria-hidden="true">·</span>
          <span>Comm {review.communicationRating}/5</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onToggleHelpful(review.id)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 border text-xs transition-colors cursor-pointer whitespace-nowrap ${
              isLiked
                ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D] font-medium'
                : 'border-[#E4DDD0] text-[#5E5A52] hover:text-[#1A1918] hover:border-[#1A1918]/30'
            }`}
          >
            <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Helpful</span>
            <span className="font-mono tabular-nums">({review.helpfulCount})</span>
          </button>

          {isAuthor && (
            <>
              <button
                type="button"
                onClick={() => onEdit(review)}
                aria-label="Edit review"
                className="inline-flex items-center gap-1 text-[#5E5A52] hover:text-[#1A1918] cursor-pointer whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(review.id)}
                aria-label="Delete review"
                className="inline-flex items-center gap-1 text-[#9A3412] hover:underline cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
