import { FormEvent, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import {
  ArchiveMilestone,
  DoctorProfile,
  MedicalInstitution,
  PatientReview,
} from '../types';
import {
  HERO_IMAGE,
  ORS_ARCHIVE_IMAGE,
  PIONEERS_IMAGE,
} from '../data/institutions';
import { SafeImage } from './SafeImage';
import { StarRating } from './StarRating';

export type NavSection = 'home' | 'rankings' | 'doctors' | 'archive' | 'reviews';

interface HomeViewProps {
  institutions: MedicalInstitution[];
  doctors: DoctorProfile[];
  pioneers: DoctorProfile[];
  milestones: ArchiveMilestone[];
  reviews: PatientReview[];
  onNavigate: (section: NavSection) => void;
  onQuickSearch: (query: string) => void;
  onSelectInstitution: (inst: MedicalInstitution) => void;
  onSelectDoctor: (doc: DoctorProfile) => void;
  onSelectMilestone: (m: ArchiveMilestone) => void;
  onWriteReview: () => void;
}

export function HomeView({
  institutions,
  doctors,
  pioneers,
  milestones,
  reviews,
  onNavigate,
  onQuickSearch,
  onSelectInstitution,
  onSelectDoctor,
  onSelectMilestone,
  onWriteReview,
}: HomeViewProps) {
  const [query, setQuery] = useState('');

  const topColleges = institutions
    .filter((i) => i.category === 'college')
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 5);
  const topHospitals = institutions
    .filter((i) => i.category === 'hospital')
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 5);
  const orsMilestone = milestones.find((m) => m.id === 'arch-1968-ors') || milestones[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) onQuickSearch(query.trim());
  };

  return (
    <div>
      {/* Institutional Split Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-12 sm:pt-14 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-mono text-[#92400E] mb-4">
                Bangladesh Medical Heritage & Rankings · Est. 1858–Present
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] text-[#1A1918] leading-[1.08] tracking-tight max-w-xl">
                The living archive of medicine in Bangladesh.
              </h1>
              <p className="text-base text-[#5E5A52] mt-6 leading-relaxed max-w-lg">
                Search historical milestones from Mitford Hospital to icddr,b’s ORS breakthrough, compare top-ranked medical colleges and tertiary hospitals, and read community patient reviews.
              </p>

              {/* Unified Search Bar */}
              <form onSubmit={handleSubmit} className="mt-8 flex max-w-lg">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-[#5E5A52] absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search DMC, Evercare, ORS, Dr. Reza..."
                    className="w-full pl-10 pr-4 py-3 bg-white border border-[#E4DDD0] border-r-0 text-sm text-[#1A1918] placeholder:text-[#5E5A52]/70 focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-3 bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Search Archive
                </button>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E5A52]">
                <span>Quick lookup:</span>
                {['DMC', 'Evercare', 'ORS', 'BIRDEM', 'Cardiology'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => onQuickSearch(term)}
                    className="text-[#1A1918] hover:text-[#14532D] underline underline-offset-4 decoration-[#E4DDD0] hover:decoration-[#14532D] cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E4DDD0] flex flex-wrap items-center gap-6 text-xs">
              <button
                type="button"
                onClick={() => onNavigate('rankings')}
                className="font-medium text-[#14532D] inline-flex items-center gap-1.5 hover:underline cursor-pointer"
              >
                <span>Browse Full Rankings</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onWriteReview}
                className="font-medium text-[#1A1918] hover:text-[#14532D] transition-colors cursor-pointer"
              >
                Write a Patient Review
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="flex-1 min-h-[300px] lg:min-h-[420px] border border-[#E4DDD0] overflow-hidden">
              <SafeImage
                src={HERO_IMAGE}
                alt="Historic red-brick Bengal medical college courtyard in Dhaka"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs font-serif italic text-[#5E5A52] mt-2.5">
              Fig. 1 — Heritage courtyard architecture echoing Dhaka’s foundational teaching hospitals (est. 1946).
            </p>
          </div>
        </div>

        {/* Full-width 4-column editorial index strip */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border border-[#E4DDD0] bg-white divide-y lg:divide-y-0 divide-x divide-[#E4DDD0]">
          <div className="p-6">
            <div className="font-mono text-3xl text-[#14532D] tabular-nums">1858</div>
            <div className="text-xs text-[#5E5A52] mt-1">Mitford Hospital founded in Old Dhaka</div>
          </div>
          <div className="p-6">
            <div className="font-mono text-3xl text-[#1A1918] tabular-nums">{institutions.length}</div>
            <div className="text-xs text-[#5E5A52] mt-1">Ranked colleges & tertiary hospitals</div>
          </div>
          <div className="p-6">
            <div className="font-mono text-3xl text-[#1A1918] tabular-nums">{doctors.length}</div>
            <div className="text-xs text-[#5E5A52] mt-1">Leading specialist consultant profiles</div>
          </div>
          <div className="p-6">
            <div className="font-mono text-3xl text-[#1A1918] tabular-nums">{reviews.length}</div>
            <div className="text-xs text-[#5E5A52] mt-1">Published community patient reviews</div>
          </div>
        </div>
      </section>

      {/* Top Ranked Snapshot (Side-by-side Ledger) */}
      <section className="max-w-6xl mx-auto px-6 py-14 border-t border-[#E4DDD0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono text-[#92400E] mb-2">National Reference Index</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918]">
              Leading Institutions at a Glance
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('rankings')}
            className="text-xs font-medium text-[#14532D] inline-flex items-center gap-1.5 hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View all {institutions.length} ranked</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Top 5 Medical Colleges */}
          <div>
            <h3 className="font-serif text-xl text-[#1A1918] pb-3 border-b border-[#1A1918]">
              01. Top Medical Colleges & Universities
            </h3>
            <div className="divide-y divide-[#E4DDD0]">
              {topColleges.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onSelectInstitution(col)}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left hover:bg-white/80 px-2 -mx-2 transition-colors group cursor-pointer"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono text-xs text-[#14532D] tabular-nums w-6 shrink-0">
                      0{col.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="font-serif text-lg text-[#1A1918] group-hover:text-[#14532D] transition-colors truncate">
                        {col.name}
                      </div>
                      <div className="text-xs text-[#5E5A52] mt-0.5">
                        {col.city} · {col.ownership} · Est. {col.established}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StarRating value={col.baseRating} showValue />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Top 5 Hospitals */}
          <div>
            <h3 className="font-serif text-xl text-[#1A1918] pb-3 border-b border-[#1A1918]">
              02. Top Hospitals & Specialized Institutes
            </h3>
            <div className="divide-y divide-[#E4DDD0]">
              {topHospitals.map((hosp) => (
                <button
                  key={hosp.id}
                  type="button"
                  onClick={() => onSelectInstitution(hosp)}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left hover:bg-white/80 px-2 -mx-2 transition-colors group cursor-pointer"
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono text-xs text-[#14532D] tabular-nums w-6 shrink-0">
                      0{hosp.rank}
                    </span>
                    <div className="min-w-0">
                      <div className="font-serif text-lg text-[#1A1918] group-hover:text-[#14532D] transition-colors truncate">
                        {hosp.name}
                      </div>
                      <div className="text-xs text-[#5E5A52] mt-0.5">
                        {hosp.city} · {hosp.ownership} · {hosp.beds.toLocaleString()} beds
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StarRating value={hosp.baseRating} showValue />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Historical Breakthrough (ORS 1968) */}
      <section className="bg-[#F1EDE5] border-y border-[#E4DDD0]">
        <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <SafeImage
              src={ORS_ARCHIVE_IMAGE}
              alt="Historical still life evoking 1968 oral rehydration research in Dhaka"
              className="w-full h-72 sm:h-96 object-cover border border-[#D6CEBE]"
            />
            <p className="text-xs font-serif italic text-[#5E5A52] mt-2">
              Fig. 2 — Archive exhibit evoking the 1968 Dhaka clinical trials of Oral Rehydration Solution (ORS).
            </p>
          </div>
          <div className="lg:col-span-6">
            <p className="text-xs font-mono text-[#92400E] mb-3">
              Featured Archival Record · {orsMilestone.accessionNumber}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] leading-tight">
              {orsMilestone.title}
            </h2>
            <p className="text-base text-[#3F3C36] mt-4 leading-relaxed max-w-lg">
              {orsMilestone.summary}
            </p>
            <p className="text-sm text-[#14532D] font-medium mt-4">
              {orsMilestone.impactMetric}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onSelectMilestone(orsMilestone)}
                className="px-5 py-2.5 bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Read Archival Monograph
              </button>
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="text-xs font-medium text-[#1A1918] inline-flex items-center gap-1.5 hover:text-[#14532D] cursor-pointer"
              >
                <span>Explore Full Timeline (1858–2019)</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Pioneer Physicians Spotlight */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-mono text-[#92400E] mb-2">Founding Generation</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1A1918] leading-tight">
              Physicians Who Shaped Modern Bangladesh
            </h2>
          </div>
          <div className="lg:col-span-5">
            <SafeImage
              src={PIONEERS_IMAGE}
              alt="Historical medical instruments and archival folders"
              className="w-full h-44 object-cover border border-[#E4DDD0]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[#E4DDD0]">
          {pioneers.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectDoctor(p)}
              className="text-left group cursor-pointer flex flex-col justify-between pb-6 border-b border-[#E4DDD0] md:border-b-0"
            >
              <div>
                <p className="text-xs font-mono text-[#5E5A52] mb-2">{p.lifespan}</p>
                <h3 className="font-serif text-xl text-[#1A1918] group-hover:text-[#14532D] transition-colors">
                  {p.name}
                </h3>
                <p className="text-xs text-[#92400E] mt-1">{p.title}</p>
                <p className="text-sm text-[#5E5A52] mt-3 leading-relaxed line-clamp-3">
                  {p.bio}
                </p>
              </div>
              <span className="mt-4 text-xs font-medium text-[#14532D] inline-flex items-center gap-1 group-hover:underline">
                <span>View Biography</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
