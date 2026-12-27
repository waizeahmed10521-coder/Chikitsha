import { useMemo, useState } from 'react';
import { PenSquare, Search } from 'lucide-react';
import { DoctorProfile, PatientReview, TargetType } from '../types';
import { StarRating } from './StarRating';

interface DoctorsViewProps {
  doctors: DoctorProfile[];
  pioneers: DoctorProfile[];
  reviews: PatientReview[];
  onSelect: (doctor: DoctorProfile) => void;
  onWriteReview: (target: { targetType: TargetType; targetId: string; targetName: string }) => void;
}

export function DoctorsView({
  doctors,
  pioneers,
  reviews,
  onSelect,
  onWriteReview,
}: DoctorsViewProps) {
  const [tab, setTab] = useState<'active' | 'pioneers'>('active');
  const [specialty, setSpecialty] = useState('All Specialties');
  const [sortBy, setSortBy] = useState<'rank' | 'rating' | 'experience'>('rank');
  const [search, setSearch] = useState('');

  const specialties = useMemo(
    () => ['All Specialties', ...Array.from(new Set(doctors.map((d) => d.specialty))).sort()],
    [doctors],
  );

  const reviewStats = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    for (const r of reviews) {
      if (r.targetType === 'doctor') {
        const cur = map.get(r.targetId) || { sum: 0, count: 0 };
        map.set(r.targetId, { sum: cur.sum + r.rating, count: cur.count + 1 });
      }
    }
    return map;
  }, [reviews]);

  const list = tab === 'active' ? doctors : pioneers;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list
      .filter((doc) => {
        if (tab === 'active' && specialty !== 'All Specialties' && doc.specialty !== specialty) {
          return false;
        }
        if (!q) return true;
        return (
          doc.name.toLowerCase().includes(q) ||
          doc.specialty.toLowerCase().includes(q) ||
          doc.primaryInstitutionName.toLowerCase().includes(q) ||
          doc.degrees.toLowerCase().includes(q) ||
          doc.focusAreas.some((f) => f.toLowerCase().includes(q))
        );
      })
      .map((doc) => {
        const st = reviewStats.get(doc.id);
        return {
          doc,
          effectiveRating: st ? st.sum / st.count : doc.baseRating,
          liveCount: st?.count || 0,
        };
      })
      .sort((a, b) => {
        if (tab === 'pioneers') return a.doc.rank - b.doc.rank;
        if (sortBy === 'rating') return b.effectiveRating - a.effectiveRating;
        if (sortBy === 'experience') return b.doc.yearsExperience - a.doc.yearsExperience;
        return a.doc.rank - b.doc.rank;
      });
  }, [list, tab, specialty, search, sortBy, reviewStats]);

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-mono text-[#92400E] mb-2">Physicians & Pioneers Registry</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#1A1918] leading-tight">
          Specialist Doctors & Historical Pioneers
        </h1>
        <p className="text-base text-[#5E5A52] mt-4 leading-relaxed">
          Explore leading consultants practicing at Bangladesh’s major hospitals alongside the visionary physicians who built BIRDEM, IPGMR, and rural healthcare after 1971.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white border border-[#E4DDD0] p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F1EDE5] border border-[#E4DDD0] w-fit">
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'active'
                  ? 'bg-white text-[#1A1918] border border-[#E4DDD0]'
                  : 'text-[#5E5A52] hover:text-[#1A1918]'
              }`}
            >
              Active Specialists ({doctors.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('pioneers')}
              className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'pioneers'
                  ? 'bg-white text-[#1A1918] border border-[#E4DDD0]'
                  : 'text-[#5E5A52] hover:text-[#1A1918]'
              }`}
            >
              Historical Pioneers ({pioneers.length})
            </button>
          </div>

          <div className="relative flex-1 lg:max-w-sm">
            <Search className="w-4 h-4 text-[#5E5A52] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, specialty, FCPS, hospital..."
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F4] border border-[#E4DDD0] text-sm text-[#1A1918] placeholder:text-[#5E5A52]/70 focus:outline-none focus:border-[#14532D]"
            />
          </div>
        </div>

        {tab === 'active' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E4DDD0]/70">
            <select
              aria-label="Filter by specialty"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="bg-[#FAF8F4] border border-[#E4DDD0] px-3 py-2 text-xs text-[#1A1918] focus:outline-none focus:border-[#14532D]"
            >
              {specialties.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort doctors"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'rank' | 'rating' | 'experience')}
              className="bg-[#FAF8F4] border border-[#E4DDD0] px-3 py-2 text-xs text-[#1A1918] focus:outline-none focus:border-[#14532D]"
            >
              <option value="rank">Sort: Editorial Index Rank</option>
              <option value="rating">Sort: Highest Rated</option>
              <option value="experience">Sort: Most Experience</option>
            </select>
          </div>
        )}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4DDD0] p-12 text-center">
          <p className="font-serif text-xl text-[#1A1918] mb-2">No physicians found</p>
          <p className="text-sm text-[#5E5A52] mb-4">Adjust your specialty or search term to explore more specialists.</p>
          <button
            type="button"
            onClick={() => {
              setSpecialty('All Specialties');
              setSearch('');
            }}
            className="px-4 py-2 bg-[#14532D] text-white text-xs font-medium cursor-pointer"
          >
            Reset Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(({ doc, effectiveRating, liveCount }) => (
            <article
              key={doc.id}
              className="bg-white border border-[#E4DDD0] p-6 flex flex-col justify-between transition-colors hover:border-[#1A1918]/30"
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-2">
                  <span className="text-xs text-[#92400E] font-medium">
                    {doc.specialty}
                    {doc.isHistoricalPioneer && doc.lifespan ? ` · ${doc.lifespan}` : ` · ${doc.yearsExperience} yrs exp`}
                  </span>
                  {!doc.isHistoricalPioneer && (
                    <span className="font-mono text-xs text-[#5E5A52] tabular-nums shrink-0">
                      #{doc.rank}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelect(doc)}
                  className="text-left group cursor-pointer"
                >
                  <h2 className="font-serif text-2xl text-[#1A1918] group-hover:text-[#14532D] transition-colors leading-snug">
                    {doc.name}
                  </h2>
                </button>
                <p className="text-sm text-[#5E5A52] mt-1">{doc.title}</p>
                <p className="text-xs font-mono text-[#14532D] mt-2 leading-relaxed">{doc.degrees}</p>

                <p className="text-sm text-[#3F3C36] mt-4 leading-relaxed">
                  {doc.bio}
                </p>

                <dl className="mt-5 pt-4 border-t border-[#E4DDD0] grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[#5E5A52] mb-0.5">Institution</dt>
                    <dd className="text-[#1A1918] font-medium leading-snug">{doc.primaryInstitutionName}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5E5A52] mb-0.5">
                      {doc.isHistoricalPioneer ? 'Legacy' : 'Fee Reference'}
                    </dt>
                    <dd className="text-[#1A1918] font-mono tabular-nums">{doc.consultationFeeBDT}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E4DDD0] flex flex-wrap items-center justify-between gap-3">
                {doc.isHistoricalPioneer ? (
                  <span className="text-xs text-[#5E5A52] font-serif italic">
                    Archival tribute profile
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <StarRating value={effectiveRating} showValue />
                    <span className="text-[11px] font-mono text-[#5E5A52] tabular-nums">
                      {liveCount > 0 ? `(${liveCount})` : '(Ref.)'}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  {!doc.isHistoricalPioneer && (
                    <button
                      type="button"
                      onClick={() =>
                        onWriteReview({
                          targetType: 'doctor',
                          targetId: doc.id,
                          targetName: doc.name,
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      <PenSquare className="w-3.5 h-3.5" />
                      <span>Rate</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelect(doc)}
                    className="px-3 py-1.5 border border-[#E4DDD0] text-xs font-medium text-[#1A1918] hover:border-[#14532D] hover:text-[#14532D] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Read Profile
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
