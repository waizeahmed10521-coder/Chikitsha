import { Bookmark, BookmarkCheck, PenSquare, Phone, MapPin, X } from 'lucide-react';
import {
  ArchiveMilestone,
  BookmarkItemType,
  DoctorProfile,
  MedicalInstitution,
  PatientReview,
  TargetType,
} from '../types';
import { StarRating } from './StarRating';
import { SafeImage } from './SafeImage';
import { ReviewCard } from './ReviewCard';

export type DrawerSelection =
  | { kind: 'institution'; item: MedicalInstitution }
  | { kind: 'doctor'; item: DoctorProfile }
  | { kind: 'archive'; item: ArchiveMilestone };

interface DetailDrawerProps {
  selection: DrawerSelection | null;
  onClose: () => void;
  reviews: PatientReview[];
  currentUserId?: string;
  likedIds: Set<string>;
  isBookmarked: (itemType: BookmarkItemType, itemId: string) => boolean;
  onToggleBookmark: (itemType: BookmarkItemType, itemId: string, itemTitle: string) => void;
  onWriteReview: (target: { targetType: TargetType; targetId: string; targetName: string }) => void;
  onToggleHelpful: (reviewId: string) => void;
  onEditReview: (review: PatientReview) => void;
  onDeleteReview: (reviewId: string) => void;
}

export function DetailDrawer({
  selection,
  onClose,
  reviews,
  currentUserId,
  likedIds,
  isBookmarked,
  onToggleBookmark,
  onWriteReview,
  onToggleHelpful,
  onEditReview,
  onDeleteReview,
}: DetailDrawerProps) {
  if (!selection) return null;

  let bmType: BookmarkItemType = 'archive';
  let bmId = '';
  let bmTitle = '';
  let entityReviews: PatientReview[] = [];

  if (selection.kind === 'institution') {
    bmType = selection.item.category;
    bmId = selection.item.id;
    bmTitle = selection.item.name;
    entityReviews = reviews.filter(
      (r) => r.targetType === selection.item.category && r.targetId === selection.item.id,
    );
  } else if (selection.kind === 'doctor') {
    bmType = 'doctor';
    bmId = selection.item.id;
    bmTitle = selection.item.name;
    entityReviews = reviews.filter(
      (r) => r.targetType === 'doctor' && r.targetId === selection.item.id,
    );
  } else {
    bmType = 'archive';
    bmId = selection.item.id;
    bmTitle = selection.item.title;
  }

  const saved = isBookmarked(bmType, bmId);

  const avgRating =
    selection.kind === 'archive'
      ? null
      : entityReviews.length > 0
      ? entityReviews.reduce((acc, r) => acc + r.rating, 0) / entityReviews.length
      : selection.item.baseRating;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1918]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={bmTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl h-full bg-[#FAF8F4] border-l border-[#E4DDD0] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky drawer header */}
        <div className="sticky top-0 z-10 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E4DDD0] px-6 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="text-xs font-mono text-[#5E5A52] truncate">
            {selection.kind === 'archive'
              ? selection.item.accessionNumber
              : selection.kind === 'doctor'
              ? selection.item.isHistoricalPioneer
                ? `Historical Pioneer · ${selection.item.lifespan}`
                : `National Specialist Index · Rank #${selection.item.rank}`
              : `${selection.item.category === 'college' ? 'Medical College' : 'Hospital'} · Rank #${selection.item.rank}`}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleBookmark(bmType, bmId, bmTitle)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                saved
                  ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                  : 'border-[#E4DDD0] text-[#1A1918] hover:border-[#1A1918]/40'
              }`}
            >
              {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{saved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="p-1.5 text-[#5E5A52] hover:text-[#1A1918] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 sm:p-8 flex-1 space-y-8">
          {selection.kind === 'institution' && (
            <>
              <div>
                <p className="text-xs text-[#92400E] font-medium mb-2">
                  {selection.item.ownership} · Est. {selection.item.established} · {selection.item.division} Division
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] leading-tight">
                  {selection.item.name}
                </h2>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <StarRating value={avgRating || selection.item.baseRating} size="md" showValue />
                    <span className="text-xs text-[#5E5A52] font-mono tabular-nums">
                      {entityReviews.length > 0
                        ? `(${entityReviews.length} patient review${entityReviews.length === 1 ? '' : 's'})`
                        : '(Editorial reference index)'}
                    </span>
                  </div>
                </div>
              </div>

              {selection.item.image && (
                <figure>
                  <SafeImage
                    src={selection.item.image}
                    alt={selection.item.name}
                    className="w-full h-60 object-cover border border-[#E4DDD0]"
                  />
                  <figcaption className="text-xs font-serif italic text-[#5E5A52] mt-2">
                    Architectural archive view — {selection.item.shortName}, {selection.item.city}
                  </figcaption>
                </figure>
              )}

              <p className="text-base text-[#3F3C36] leading-relaxed">{selection.item.summary}</p>

              {/* Accession Metadata Grid */}
              <dl className="border-t border-[#E4DDD0] divide-y divide-[#E4DDD0] text-sm">
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Location</dt>
                  <dd className="col-span-2 text-[#1A1918] flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-[#5E5A52] mt-0.5 shrink-0" />
                    <span>{selection.item.address}</span>
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Capacity</dt>
                  <dd className="col-span-2 text-[#1A1918] font-mono tabular-nums">
                    {selection.item.beds.toLocaleString()} beds
                    {selection.item.mbbsSeats ? ` · ${selection.item.mbbsSeats} annual MBBS seats` : ''}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Fee Reference</dt>
                  <dd className="col-span-2 text-[#1A1918]">{selection.item.consultationFeeRange}</dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Accreditation</dt>
                  <dd className="col-span-2 text-[#1A1918]">{selection.item.accreditation}</dd>
                </div>
                {selection.item.hotline && (
                  <div className="py-3 grid grid-cols-3 gap-4">
                    <dt className="text-[#5E5A52]">Official Hotline</dt>
                    <dd className="col-span-2 text-[#1A1918] font-mono tabular-nums flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#5E5A52]" />
                      <span>{selection.item.hotline}</span>
                    </dd>
                  </div>
                )}
              </dl>

              <div>
                <h3 className="font-serif text-xl text-[#1A1918] mb-2">Historical Provenance</h3>
                <p className="text-sm text-[#3F3C36] leading-relaxed">{selection.item.historicalNote}</p>
              </div>

              <div>
                <h3 className="font-serif text-xl text-[#1A1918] mb-3">Notable Milestones & Departments</h3>
                <ul className="space-y-2 text-sm text-[#3F3C36]">
                  {selection.item.notableAchievements.map((ach) => (
                    <li key={ach} className="pb-2 border-b border-[#E4DDD0]/70 last:border-b-0">
                      {ach}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-[#5E5A52]">
                  Key Departments: {selection.item.specialties.join(' · ')}
                </p>
              </div>
            </>
          )}

          {selection.kind === 'doctor' && (
            <>
              <div>
                <p className="text-xs text-[#92400E] font-medium mb-2">
                  {selection.item.specialty} · {selection.item.division} Division
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] leading-tight">
                  {selection.item.name}
                </h2>
                <p className="text-sm text-[#5E5A52] mt-2">{selection.item.title}</p>
                <p className="text-xs font-mono text-[#14532D] mt-2">{selection.item.degrees}</p>

                {!selection.item.isHistoricalPioneer && (
                  <div className="mt-4 flex items-center gap-2">
                    <StarRating value={avgRating || selection.item.baseRating} size="md" showValue />
                    <span className="text-xs text-[#5E5A52] font-mono tabular-nums">
                      {entityReviews.length > 0
                        ? `(${entityReviews.length} patient review${entityReviews.length === 1 ? '' : 's'})`
                        : '(Editorial reference rating)'}
                    </span>
                  </div>
                )}
              </div>

              <p className="text-base text-[#3F3C36] leading-relaxed">{selection.item.bio}</p>

              <dl className="border-t border-[#E4DDD0] divide-y divide-[#E4DDD0] text-sm">
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Primary Institution</dt>
                  <dd className="col-span-2 text-[#1A1918]">{selection.item.primaryInstitutionName}</dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Chamber Location</dt>
                  <dd className="col-span-2 text-[#1A1918]">{selection.item.chamberLocation}</dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Experience</dt>
                  <dd className="col-span-2 text-[#1A1918] font-mono tabular-nums">
                    {selection.item.yearsExperience} years
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Consultation Fee</dt>
                  <dd className="col-span-2 text-[#1A1918] font-mono tabular-nums">
                    {selection.item.consultationFeeBDT}
                  </dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Schedule Note</dt>
                  <dd className="col-span-2 text-[#1A1918]">{selection.item.chamberHours}</dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Focus Areas</dt>
                  <dd className="col-span-2 text-[#1A1918]">{selection.item.focusAreas.join(' · ')}</dd>
                </div>
              </dl>

              {!selection.item.isHistoricalPioneer && (
                <p className="text-xs text-[#5E5A52] bg-[#F1EDE5] p-3.5 border border-[#E4DDD0]">
                  Chamber schedules and fees change periodically in Bangladesh. Always confirm serial timings with the hospital hotline before travelling.
                </p>
              )}
            </>
          )}

          {selection.kind === 'archive' && (
            <>
              <div>
                <p className="text-xs text-[#92400E] font-medium mb-2">
                  {selection.item.era} · {selection.item.location}
                </p>
                <p className="font-mono text-2xl text-[#14532D] tabular-nums mb-2">
                  {selection.item.year}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] leading-tight">
                  {selection.item.title}
                </h2>
                <p className="text-base font-serif italic text-[#5E5A52] mt-2">
                  {selection.item.subtitle}
                </p>
              </div>

              {selection.item.image && (
                <figure>
                  <SafeImage
                    src={selection.item.image}
                    alt={selection.item.title}
                    className="w-full h-64 object-cover border border-[#E4DDD0]"
                  />
                  <figcaption className="text-xs font-serif italic text-[#5E5A52] mt-2">
                    Archival plate — {selection.item.accessionNumber}
                  </figcaption>
                </figure>
              )}

              <blockquote className="py-5 border-y border-[#E4DDD0] font-serif italic text-xl text-[#1A1918] leading-relaxed">
                {selection.item.summary}
              </blockquote>

              <p className="text-base text-[#3F3C36] leading-relaxed first-letter:text-5xl first-letter:font-serif first-letter:font-medium first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#14532D]">
                {selection.item.narrative}
              </p>

              <dl className="border-t border-[#E4DDD0] divide-y divide-[#E4DDD0] text-sm">
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Institution</dt>
                  <dd className="col-span-2 text-[#1A1918]">{selection.item.institution}</dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Key Figures</dt>
                  <dd className="col-span-2 text-[#1A1918]">{selection.item.keyFigures.join(', ')}</dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">National Impact</dt>
                  <dd className="col-span-2 text-[#14532D] font-medium">{selection.item.impactMetric}</dd>
                </div>
                <div className="py-3 grid grid-cols-3 gap-4">
                  <dt className="text-[#5E5A52]">Archival Source</dt>
                  <dd className="col-span-2 text-[#5E5A52] italic">{selection.item.sourceNote}</dd>
                </div>
              </dl>
            </>
          )}

          {/* Reviews Section for Doctors, Hospitals & Colleges */}
          {selection.kind !== 'archive' &&
            !(selection.kind === 'doctor' && selection.item.isHistoricalPioneer) && (
              <section className="pt-6 border-t border-[#E4DDD0]">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-serif text-2xl text-[#1A1918]">
                      Patient & Student Reviews
                    </h3>
                    <p className="text-xs text-[#5E5A52] mt-0.5 font-mono tabular-nums">
                      {entityReviews.length} live community submission{entityReviews.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onWriteReview({
                        targetType: selection.kind === 'doctor' ? 'doctor' : selection.item.category,
                        targetId: selection.item.id,
                        targetName: selection.item.name,
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <PenSquare className="w-3.5 h-3.5" />
                    <span>Write Review</span>
                  </button>
                </div>

                {entityReviews.length === 0 ? (
                  <div className="bg-white border border-[#E4DDD0] p-6 text-center">
                    <p className="text-sm text-[#5E5A52]">
                      No live patient reviews have been submitted for {selection.item.name} yet.
                    </p>
                    <p className="text-xs text-[#5E5A52] mt-1">
                      Share your real visit experience to help families across Bangladesh make informed choices.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white border border-[#E4DDD0] px-5">
                    {entityReviews.map((rev) => (
                      <ReviewCard
                        key={rev.id}
                        review={rev}
                        currentUserId={currentUserId}
                        isLiked={likedIds.has(rev.id)}
                        onToggleHelpful={onToggleHelpful}
                        onEdit={onEditReview}
                        onDelete={onDeleteReview}
                        compact
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
        </div>
      </div>
    </div>
  );
}
