import { useMemo, useState } from 'react';
import { PenSquare, Search } from 'lucide-react';
import { PatientReview, TargetType } from '../types';
import { ReviewCard } from './ReviewCard';
import { StarRating } from './StarRating';

interface ReviewsViewProps {
  reviews: PatientReview[];
  loading: boolean;
  error: string | null;
  currentUserId?: string;
  likedIds: Set<string>;
  onWriteReview: () => void;
  onToggleHelpful: (reviewId: string) => void;
  onEdit: (review: PatientReview) => void;
  onDelete: (reviewId: string) => void;
  onOpenTarget: (review: PatientReview) => void;
}

export function ReviewsView({
  reviews,
  loading,
  error,
  currentUserId,
  likedIds,
  onWriteReview,
  onToggleHelpful,
  onEdit,
  onDelete,
  onOpenTarget,
}: ReviewsViewProps) {
  const [targetFilter, setTargetFilter] = useState<'all' | TargetType>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'helpful' | 'rating'>('recent');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews
      .filter((r) => {
        if (targetFilter !== 'all' && r.targetType !== targetFilter) return false;
        if (!q) return true;
        return (
          r.targetName.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.comment.toLowerCase().includes(q) ||
          r.department.toLowerCase().includes(q) ||
          r.authorName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'helpful') return b.helpfulCount - a.helpfulCount;
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
      });
  }, [reviews, targetFilter, sortBy, search]);

  const avgAll =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;

  return (
    <section className="max-w-5xl mx-auto px-6 py-12 sm:py-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#92400E] mb-2">Verified Community Ledger</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#1A1918] leading-tight">
            Patient & Student Reviews
          </h1>
          <p className="text-base text-[#5E5A52] mt-4 leading-relaxed">
            Real experiences shared by patients, families, and medical students across Bangladesh’s government hospitals, private tertiary centers, chambers, and medical colleges.
          </p>
        </div>

        <button
          type="button"
          onClick={onWriteReview}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 w-fit"
        >
          <PenSquare className="w-4 h-4" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 border border-[#E4DDD0] bg-white divide-x divide-[#E4DDD0] mb-8">
        <div className="p-5">
          <div className="text-xs text-[#5E5A52] mb-1">Published Reviews</div>
          <div className="font-mono text-2xl font-medium text-[#1A1918] tabular-nums">
            {reviews.length}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#5E5A52] mb-1">Average Community Rating</div>
          <div className="flex items-center gap-2">
            {avgAll !== null ? (
              <StarRating value={avgAll} size="md" showValue />
            ) : (
              <span className="font-mono text-lg text-[#5E5A52]">—</span>
            )}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs text-[#5E5A52] mb-1">Helpful Votes</div>
          <div className="font-mono text-2xl font-medium text-[#1A1918] tabular-nums">
            {reviews.reduce((sum, r) => sum + r.helpfulCount, 0)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E4DDD0] p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1EDE5] border border-[#E4DDD0]">
          {(
            [
              ['all', 'All Reviews'],
              ['hospital', 'Hospitals'],
              ['college', 'Medical Colleges'],
              ['doctor', 'Doctors'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTargetFilter(val)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                targetFilter === val
                  ? 'bg-white text-[#1A1918] border border-[#E4DDD0]'
                  : 'text-[#5E5A52] hover:text-[#1A1918]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 flex-1 lg:max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5E5A52] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by hospital, doctor, dept..."
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F4] border border-[#E4DDD0] text-xs text-[#1A1918] placeholder:text-[#5E5A52]/70 focus:outline-none focus:border-[#14532D]"
            />
          </div>
          <select
            aria-label="Sort reviews"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'helpful' | 'rating')}
            className="bg-[#FAF8F4] border border-[#E4DDD0] px-3 py-2 text-xs text-[#1A1918] focus:outline-none focus:border-[#14532D]"
          >
            <option value="recent">Most Recent</option>
            <option value="helpful">Most Helpful</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* States */}
      {loading ? (
        <div className="bg-white border border-[#E4DDD0] p-12 text-center text-sm text-[#5E5A52]">
          Loading community reviews...
        </div>
      ) : error ? (
        <div className="bg-[#9A3412]/10 border border-[#9A3412]/30 p-6 text-sm text-[#9A3412]">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E4DDD0] p-12 text-center">
          <h2 className="font-serif text-2xl text-[#1A1918] mb-2">
            {reviews.length === 0 ? 'Be the first to contribute a patient review' : 'No reviews match this filter'}
          </h2>
          <p className="text-sm text-[#5E5A52] max-w-md mx-auto mb-6 leading-relaxed">
            {reviews.length === 0
              ? 'We only display genuine community-submitted reviews—never fabricated testimonials. Sign in with Google to share your visit experience at a Bangladeshi hospital, medical college, or chamber.'
              : 'Try broadening your search keyword or switching to All Reviews.'}
          </p>
          {reviews.length === 0 && (
            <button
              type="button"
              onClick={onWriteReview}
              className="px-5 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-medium cursor-pointer"
            >
              Submit the First Review
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-[#E4DDD0] px-6 sm:px-8">
          {filtered.map((rev) => (
            <ReviewCard
              key={rev.id}
              review={rev}
              currentUserId={currentUserId}
              isLiked={likedIds.has(rev.id)}
              onToggleHelpful={onToggleHelpful}
              onEdit={onEdit}
              onDelete={onDelete}
              onOpenTarget={onOpenTarget}
            />
          ))}
        </div>
      )}
    </section>
  );
}
