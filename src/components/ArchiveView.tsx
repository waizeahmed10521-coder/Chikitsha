import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, BookmarkCheck, Search } from 'lucide-react';
import { ArchiveMilestone, BookmarkItemType } from '../types';
import { SafeImage } from './SafeImage';

interface ArchiveViewProps {
  milestones: ArchiveMilestone[];
  onSelect: (milestone: ArchiveMilestone) => void;
  isBookmarked: (itemType: BookmarkItemType, itemId: string) => boolean;
  onToggleBookmark: (itemType: BookmarkItemType, itemId: string, itemTitle: string) => void;
}

const ERAS = [
  'All Eras',
  'Colonial Foundations (1858–1946)',
  'Post-Partition & Science (1947–1971)',
  'Nation Building & Policy (1972–1999)',
  'Modern Tertiary Era (2000–Present)',
];

export function ArchiveView({
  milestones,
  onSelect,
  isBookmarked,
  onToggleBookmark,
}: ArchiveViewProps) {
  const [era, setEra] = useState('All Eras');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return milestones.filter((m) => {
      if (era !== 'All Eras' && m.era !== era) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.narrative.toLowerCase().includes(q) ||
        m.institution.toLowerCase().includes(q) ||
        m.location.toLowerCase().includes(q) ||
        String(m.year).includes(q) ||
        m.keyFigures.some((k) => k.toLowerCase().includes(q)) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [milestones, era, search]);

  return (
    <section className="max-w-6xl mx-auto px-6 py-12 sm:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-mono text-[#92400E] mb-2">Archival Catalog · 1858–Present</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#1A1918] leading-tight">
          Searchable Medical History Archive
        </h1>
        <p className="text-base text-[#5E5A52] mt-4 leading-relaxed">
          From the 1858 riverfront wards of Mitford Hospital and icddr,b’s 1968 ORS breakthrough to the 1982 National Drug Policy and modern specialized national institutes.
        </p>
      </div>

      {/* Search & Era Filter */}
      <div className="bg-white border border-[#E4DDD0] p-4 sm:p-5 mb-10 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#5E5A52] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search archives by year, person, hospital, or breakthrough (e.g. 1968, ORS, Mitford, Nurul Islam)..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F4] border border-[#E4DDD0] text-sm text-[#1A1918] placeholder:text-[#5E5A52]/70 focus:outline-none focus:border-[#14532D]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ERAS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setEra(e)}
              className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                era === e
                  ? 'bg-[#14532D] border-[#14532D] text-white'
                  : 'bg-[#FAF8F4] border-[#E4DDD0] text-[#5E5A52] hover:text-[#1A1918]'
              }`}
            >
              {e === 'All Eras' ? 'All Eras' : e.split(' (')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline Archive List */}
      <div className="flex items-center justify-between text-xs text-[#5E5A52] mb-6">
        <span className="font-mono tabular-nums">
          {filtered.length} archival record{filtered.length === 1 ? '' : 's'}
        </span>
        <span>Chronological exhibition order</span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4DDD0] p-12 text-center">
          <p className="font-serif text-xl text-[#1A1918] mb-2">No archive records match</p>
          <p className="text-sm text-[#5E5A52] mb-4">Try searching another decade, pioneer name, or institutional milestone.</p>
          <button
            type="button"
            onClick={() => {
              setEra('All Eras');
              setSearch('');
            }}
            className="px-4 py-2 bg-[#14532D] text-white text-xs font-medium cursor-pointer"
          >
            Reset Archive
          </button>
        </div>
      ) : (
        <div className="border-t border-[#E4DDD0] divide-y divide-[#E4DDD0]">
          {filtered.map((m) => {
            const saved = isBookmarked('archive', m.id);
            return (
              <article
                key={m.id}
                className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
              >
                {/* Year & Accession Column */}
                <div className="lg:col-span-2 flex lg:flex-col justify-between lg:justify-start gap-1">
                  <div className="font-mono text-3xl font-medium text-[#14532D] tabular-nums">
                    {m.year}
                  </div>
                  <div className="text-[11px] font-mono text-[#5E5A52] tracking-wide">
                    {m.accessionNumber}
                  </div>
                </div>

                {/* Main Entry */}
                <div className={m.image ? 'lg:col-span-6' : 'lg:col-span-10'}>
                  <div className="text-xs text-[#92400E] font-medium mb-1.5">
                    {m.era.split(' (')[0]} · {m.location}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelect(m)}
                    className="text-left group cursor-pointer"
                  >
                    <h2 className="font-serif text-2xl sm:text-3xl text-[#1A1918] group-hover:text-[#14532D] transition-colors leading-snug">
                      {m.title}
                    </h2>
                  </button>
                  <p className="font-serif italic text-sm text-[#5E5A52] mt-1">{m.subtitle}</p>
                  <p className="text-sm text-[#3F3C36] mt-3 leading-relaxed max-w-prose">
                    {m.summary}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#5E5A52]">
                    <span>Key Figures: {m.keyFigures.join(', ')}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#14532D] font-medium">{m.impactMetric}</span>
                  </div>
                  <div className="mt-5 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onSelect(m)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
                    >
                      <span>Read Full Monograph</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark('archive', m.id, m.title)}
                      className={`inline-flex items-center gap-1 text-xs cursor-pointer transition-colors ${
                        saved ? 'text-[#14532D] font-medium' : 'text-[#5E5A52] hover:text-[#1A1918]'
                      }`}
                    >
                      {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      <span>{saved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>
                </div>

                {/* Optional Archival Plate */}
                {m.image && (
                  <div className="lg:col-span-4">
                    <button
                      type="button"
                      onClick={() => onSelect(m)}
                      className="block w-full text-left group cursor-pointer"
                    >
                      <SafeImage
                        src={m.image}
                        alt={m.title}
                        className="w-full h-48 object-cover border border-[#E4DDD0] group-hover:opacity-95 transition-opacity"
                      />
                      <span className="block text-[11px] font-serif italic text-[#5E5A52] mt-1.5">
                        Fig. — {m.institution}
                      </span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
