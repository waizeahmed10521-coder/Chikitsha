import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { MedicalInstitution, PatientReview } from '../types';
import { StarRating } from './StarRating';

interface RankingsViewProps {
  institutions: MedicalInstitution[];
  reviews: PatientReview[];
  initialCategory?: 'college' | 'hospital' | 'all';
  onSelect: (item: MedicalInstitution) => void;
}

const DIVISIONS = ['All Divisions', 'Dhaka', 'Chattogram', 'Rajshahi', 'Mymensingh', 'Sylhet', 'Barishal'];
const OWNERSHIPS = ['All Sectors', 'Public', 'Autonomous', 'Military', 'Private Corporate', 'Non-Profit Trust'];

export function RankingsView({
  institutions,
  reviews,
  initialCategory = 'all',
  onSelect,
}: RankingsViewProps) {
  const [category, setCategory] = useState<'all' | 'college' | 'hospital'>(initialCategory);
  const [division, setDivision] = useState('All Divisions');
  const [ownership, setOwnership] = useState('All Sectors');
  const [sortBy, setSortBy] = useState<'rank' | 'rating' | 'established' | 'beds'>('rank');
  const [search, setSearch] = useState('');

  const reviewStats = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    for (const r of reviews) {
      if (r.targetType === 'college' || r.targetType === 'hospital') {
        const key = `${r.targetType}_${r.targetId}`;
        const cur = map.get(key) || { sum: 0, count: 0 };
        map.set(key, { sum: cur.sum + r.rating, count: cur.count + 1 });
      }
    }
    return map;
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return institutions
      .filter((inst) => {
        if (category !== 'all' && inst.category !== category) return false;
        if (division !== 'All Divisions' && inst.division !== division) return false;
        if (ownership !== 'All Sectors' && inst.ownership !== ownership) return false;
        if (!q) return true;
        return (
          inst.name.toLowerCase().includes(q) ||
          inst.shortName.toLowerCase().includes(q) ||
          inst.city.toLowerCase().includes(q) ||
          inst.specialties.some((s) => s.toLowerCase().includes(q))
        );
      })
      .map((inst) => {
        const st = reviewStats.get(`${inst.category}_${inst.id}`);
        const effectiveRating = st ? st.sum / st.count : inst.baseRating;
        return { inst, effectiveRating, liveCount: st?.count || 0 };
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.effectiveRating - a.effectiveRating;
        if (sortBy === 'established') return a.inst.established - b.inst.established;
        if (sortBy === 'beds') return b.inst.beds - a.inst.beds;
        if (category === 'all' && a.inst.category !== b.inst.category) {
          return a.inst.category === 'college' ? -1 : 1;
        }
        return a.inst.rank - b.inst.rank;
      });
  }, [institutions, category, division, ownership, sortBy, search, reviewStats]);

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-mono text-[#92400E] mb-2">National Consensus Ledger · Bangladesh</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#1A1918] leading-tight">
          Ranked Medical Colleges & Hospitals
        </h1>
        <p className="text-base text-[#5E5A52] mt-4 leading-relaxed">
          Reference index of Bangladesh’s top-standing public medical colleges, military institutions, specialized national institutes, and accredited private tertiary hospitals—updated dynamically with community patient reviews.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-[#E4DDD0] p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 bg-[#F1EDE5] border border-[#E4DDD0] w-fit">
            {(
              [
                ['all', 'All Ranked'],
                ['college', 'Medical Colleges'],
                ['hospital', 'Hospitals & Institutes'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCategory(val)}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === val
                    ? 'bg-white text-[#1A1918] border border-[#E4DDD0]'
                    : 'text-[#5E5A52] hover:text-[#1A1918]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 lg:max-w-sm">
            <Search className="w-4 h-4 text-[#5E5A52] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search DMC, Evercare, Square, cardiac..."
              className="w-full pl-9 pr-3 py-2 bg-[#FAF8F4] border border-[#E4DDD0] text-sm text-[#1A1918] placeholder:text-[#5E5A52]/70 focus:outline-none focus:border-[#14532D]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E4DDD0]/70">
          <select
            aria-label="Filter by division"
            value={division}
            onChange={(e) => setDivision(e.target.value)}
            className="bg-[#FAF8F4] border border-[#E4DDD0] px-3 py-2 text-xs text-[#1A1918] focus:outline-none focus:border-[#14532D]"
          >
            {DIVISIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by sector"
            value={ownership}
            onChange={(e) => setOwnership(e.target.value)}
            className="bg-[#FAF8F4] border border-[#E4DDD0] px-3 py-2 text-xs text-[#1A1918] focus:outline-none focus:border-[#14532D]"
          >
            {OWNERSHIPS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort institutions"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'rank' | 'rating' | 'established' | 'beds')}
            className="bg-[#FAF8F4] border border-[#E4DDD0] px-3 py-2 text-xs text-[#1A1918] focus:outline-none focus:border-[#14532D]"
          >
            <option value="rank">Sort: Editorial Rank</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="established">Sort: Oldest Established</option>
            <option value="beds">Sort: Bed Capacity</option>
          </select>
        </div>
      </div>

      {/* Results Ledger */}
      <div className="flex items-center justify-between text-xs text-[#5E5A52] mb-3">
        <span className="font-mono tabular-nums">
          Showing {filtered.length} institution{filtered.length === 1 ? '' : 's'}
        </span>
        <span>Click any row for historical provenance & patient reviews</span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4DDD0] p-12 text-center">
          <p className="font-serif text-xl text-[#1A1918] mb-2">No matching institutions</p>
          <p className="text-sm text-[#5E5A52] mb-4">Try clearing a division, sector, or keyword filter.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setDivision('All Divisions');
              setOwnership('All Sectors');
              setSearch('');
            }}
            className="px-4 py-2 bg-[#14532D] text-white text-xs font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E4DDD0] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#E4DDD0] text-xs font-mono text-[#5E5A52] bg-[#FAF8F4]">
                <th className="py-3.5 px-4 font-medium w-16">Rank</th>
                <th className="py-3.5 px-4 font-medium">Institution</th>
                <th className="py-3.5 px-4 font-medium">Type & Sector</th>
                <th className="py-3.5 px-4 font-medium text-right">Est.</th>
                <th className="py-3.5 px-4 font-medium text-right">Beds</th>
                <th className="py-3.5 px-4 font-medium">Fee Reference</th>
                <th className="py-3.5 px-4 font-medium">Rating</th>
                <th className="py-3.5 px-4 font-medium w-12" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4DDD0] text-sm">
              {filtered.map(({ inst, effectiveRating, liveCount }) => (
                <tr
                  key={inst.id}
                  onClick={() => onSelect(inst)}
                  className="hover:bg-[#FAF8F4] transition-colors cursor-pointer group"
                >
                  <td className="py-4 px-4 font-mono text-[#14532D] font-medium tabular-nums">
                    #{inst.rank}
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-serif text-base text-[#1A1918] group-hover:text-[#14532D] transition-colors">
                      {inst.name}
                    </div>
                    <div className="text-xs text-[#5E5A52] mt-0.5">
                      {inst.city} · {inst.specialties.slice(0, 2).join(', ')}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-xs text-[#5E5A52]">
                    <div>{inst.category === 'college' ? 'Medical College' : 'Hospital'}</div>
                    <div className="mt-0.5 text-[#1A1918]">{inst.ownership}</div>
                  </td>
                  <td className="py-4 px-4 text-right font-mono text-xs text-[#1A1918] tabular-nums">
                    {inst.established}
                  </td>
                  <td className="py-4 px-4 text-right font-mono text-xs text-[#1A1918] tabular-nums">
                    {inst.beds.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 text-xs text-[#5E5A52] max-w-[160px]">
                    {inst.consultationFeeRange}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex flex-col gap-0.5">
                      <StarRating value={effectiveRating} showValue />
                      <span className="text-[11px] text-[#5E5A52] font-mono tabular-nums">
                        {liveCount > 0 ? `${liveCount} live review${liveCount === 1 ? '' : 's'}` : 'Ref. index'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right text-[#5E5A52] group-hover:text-[#14532D]">
                    <ArrowRight className="w-4 h-4 inline-block" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-[#5E5A52] mt-5 leading-relaxed max-w-3xl">
        Methodology note: Bangladesh does not publish a single statutory government ranking for medical colleges or hospitals. Orderings above synthesize historical legacy, clinical bed volume, postgraduate residency standing, accreditation (such as JCI and BM&DC), and community patient feedback.
      </p>
    </section>
  );
}
