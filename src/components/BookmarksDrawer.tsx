import { ArrowUpRight, Trash2, X } from 'lucide-react';
import { BookmarkItemType, BookmarkRecord } from '../types';

interface BookmarksDrawerProps {
  open: boolean;
  onClose: () => void;
  bookmarks: BookmarkRecord[];
  onOpenBookmark: (bm: BookmarkRecord) => void;
  onRemoveBookmark: (itemType: BookmarkItemType, itemId: string, itemTitle: string) => void;
}

export function BookmarksDrawer({
  open,
  onClose,
  bookmarks,
  onOpenBookmark,
  onRemoveBookmark,
}: BookmarksDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1A1918]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved records"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#FAF8F4] border-l border-[#E4DDD0] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E4DDD0] flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-[#92400E]">Personal Reading List</p>
            <h2 className="font-serif text-xl text-[#1A1918]">Saved Records ({bookmarks.length})</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved records"
            className="p-1.5 text-[#5E5A52] hover:text-[#1A1918] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {bookmarks.length === 0 ? (
            <div className="text-center py-12">
              <p className="font-serif text-lg text-[#1A1918] mb-1">Nothing saved yet</p>
              <p className="text-sm text-[#5E5A52]">
                Save doctors, hospitals, medical colleges, or historical milestones to revisit them anytime.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4DDD0] border-y border-[#E4DDD0]">
              {bookmarks.map((bm) => (
                <li key={bm.id} className="py-4 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenBookmark(bm)}
                    className="text-left group cursor-pointer flex-1 min-w-0"
                  >
                    <span className="block text-[11px] font-mono text-[#5E5A52] mb-0.5 capitalize">
                      {bm.itemType === 'college' ? 'Medical College' : bm.itemType}
                    </span>
                    <span className="font-serif text-base text-[#1A1918] group-hover:text-[#14532D] inline-flex items-center gap-1 transition-colors">
                      <span className="truncate">{bm.itemTitle}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(bm.itemType, bm.itemId, bm.itemTitle)}
                    aria-label={`Remove ${bm.itemTitle}`}
                    className="p-1.5 text-[#5E5A52] hover:text-[#9A3412] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
