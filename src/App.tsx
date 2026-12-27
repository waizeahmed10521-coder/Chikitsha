import { useEffect, useMemo, useState } from 'react';
import { Bookmark, LogOut, Menu, X } from 'lucide-react';
import { signInWithGoogle, signOutUser } from './firebase';
import { MEDICAL_INSTITUTIONS } from './data/institutions';
import { DOCTORS, HISTORICAL_PIONEERS } from './data/doctors';
import { ARCHIVE_MILESTONES } from './data/archives';
import {
  BookmarkItemType,
  BookmarkRecord,
  PatientReview,
  TargetType,
} from './types';
import {
  ReviewFormPayload,
  useAuthState,
  useCommunityData,
} from './hooks/useFirestoreData';
import { HomeView, NavSection } from './components/HomeView';
import { RankingsView } from './components/RankingsView';
import { DoctorsView } from './components/DoctorsView';
import { ArchiveView } from './components/ArchiveView';
import { ReviewsView } from './components/ReviewsView';
import { DetailDrawer, DrawerSelection } from './components/DetailDrawer';
import { ReviewModal } from './components/ReviewModal';
import { BookmarksDrawer } from './components/BookmarksDrawer';

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'home', label: 'Overview' },
  { id: 'rankings', label: 'Rankings' },
  { id: 'doctors', label: 'Doctors' },
  { id: 'archive', label: 'Archive' },
  { id: 'reviews', label: 'Reviews' },
];

export default function App() {
  const { user, authReady } = useAuthState();
  const community = useCommunityData(user, authReady);

  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);

  const [selection, setSelection] = useState<DrawerSelection | null>(null);
  const [quickSearchQuery, setQuickSearchQuery] = useState<string | null>(null);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<
    { targetType: TargetType; targetId: string; targetName: string } | undefined
  >(undefined);
  const [editingReview, setEditingReview] = useState<PatientReview | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [notice, setNotice] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const showNotice = (text: string, tone: 'success' | 'error' = 'success') => {
    setNotice({ text, tone });
  };

  const handleNavigate = (section: NavSection) => {
    setActiveNav(section);
    setQuickSearchQuery(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const requireSignIn = async (): Promise<boolean> => {
    if (user) return true;
    try {
      await signInWithGoogle();
      showNotice('Signed in successfully.');
      return true;
    } catch (err) {
      showNotice(
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in cancelled.'
          : 'Unable to sign in with Google right now.',
        'error',
      );
      return false;
    }
  };

  const handleOpenWriteReview = async (target?: {
    targetType: TargetType;
    targetId: string;
    targetName: string;
  }) => {
    const ok = await requireSignIn();
    if (!ok) return;
    setEditingReview(null);
    setReviewTarget(target);
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (payload: ReviewFormPayload, editingId?: string) => {
    if (editingId) {
      await community.editReview(editingId, {
        rating: payload.rating,
        waitTimeRating: payload.waitTimeRating,
        communicationRating: payload.communicationRating,
        title: payload.title,
        comment: payload.comment,
        visitDate: payload.visitDate,
        department: payload.department,
        visitType: payload.visitType,
      });
      showNotice('Your review has been updated.');
    } else {
      await community.createReview(payload);
      showNotice('Your patient review is now published.');
    }
  };

  const handleToggleHelpful = async (reviewId: string) => {
    const ok = await requireSignIn();
    if (!ok) return;
    try {
      await community.toggleHelpfulVote(reviewId);
    } catch {
      showNotice('Could not update helpful vote. Please try again.', 'error');
    }
  };

  const handleConfirmDeleteReview = async () => {
    if (!deleteConfirmId) return;
    try {
      await community.removeReview(deleteConfirmId);
      setDeleteConfirmId(null);
      showNotice('Review deleted.');
    } catch {
      showNotice('Could not delete review.', 'error');
    }
  };

  const handleToggleBookmark = async (
    itemType: BookmarkItemType,
    itemId: string,
    itemTitle: string,
  ) => {
    const ok = await requireSignIn();
    if (!ok) return;
    const wasSaved = community.isBookmarked(itemType, itemId);
    try {
      await community.toggleBookmark(itemType, itemId, itemTitle);
      showNotice(wasSaved ? 'Removed from saved records.' : 'Saved to your reading list.');
    } catch {
      showNotice('Could not update bookmark.', 'error');
    }
  };

  const handleOpenReviewTarget = (review: PatientReview) => {
    if (review.targetType === 'doctor') {
      const doc = DOCTORS.find((d) => d.id === review.targetId);
      if (doc) setSelection({ kind: 'doctor', item: doc });
    } else {
      const inst = MEDICAL_INSTITUTIONS.find((i) => i.id === review.targetId);
      if (inst) setSelection({ kind: 'institution', item: inst });
    }
  };

  const handleOpenBookmark = (bm: BookmarkRecord) => {
    setBookmarksOpen(false);
    if (bm.itemType === 'archive') {
      const m = ARCHIVE_MILESTONES.find((a) => a.id === bm.itemId);
      if (m) setSelection({ kind: 'archive', item: m });
    } else if (bm.itemType === 'doctor') {
      const d =
        DOCTORS.find((doc) => doc.id === bm.itemId) ||
        HISTORICAL_PIONEERS.find((doc) => doc.id === bm.itemId);
      if (d) setSelection({ kind: 'doctor', item: d });
    } else {
      const i = MEDICAL_INSTITUTIONS.find((inst) => inst.id === bm.itemId);
      if (i) setSelection({ kind: 'institution', item: i });
    }
  };

  // Unified quick search results
  const quickResults = useMemo(() => {
    if (!quickSearchQuery) return null;
    const q = quickSearchQuery.toLowerCase();
    return {
      institutions: MEDICAL_INSTITUTIONS.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.shortName.toLowerCase().includes(q) ||
          i.city.toLowerCase().includes(q) ||
          i.specialties.some((s) => s.toLowerCase().includes(q)),
      ),
      doctors: [...DOCTORS, ...HISTORICAL_PIONEERS].filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          d.primaryInstitutionName.toLowerCase().includes(q) ||
          d.degrees.toLowerCase().includes(q),
      ),
      milestones: ARCHIVE_MILESTONES.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.summary.toLowerCase().includes(q) ||
          m.institution.toLowerCase().includes(q) ||
          String(m.year).includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q)),
      ),
    };
  }, [quickSearchQuery]);

  const userFirstName = (user?.displayName || user?.email || 'Account').split(' ')[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#1A1918]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E4DDD0]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="font-serif text-xl font-semibold tracking-tight text-[#1A1918] hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Chikitsha
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5E5A52]" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeNav === item.id && !quickSearchQuery;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b ${
                    active
                      ? 'text-[#1A1918] border-[#14532D]'
                      : 'border-transparent hover:text-[#1A1918]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0 relative">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="px-4 py-2 text-xs font-medium text-[#1A1918] bg-white border border-[#E4DDD0] hover:border-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[140px] truncate"
                >
                  {userFirstName}
                </button>
                {accountMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setAccountMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E4DDD0] z-20 py-1.5">
                      <div className="px-4 py-2 border-b border-[#E4DDD0]">
                        <p className="text-xs font-medium text-[#1A1918] truncate">
                          {user.displayName || 'Community Member'}
                        </p>
                        <p className="text-[11px] text-[#5E5A52] truncate">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setBookmarksOpen(true);
                        }}
                        className="w-full px-4 py-2.5 text-left text-xs text-[#1A1918] hover:bg-[#FAF8F4] flex items-center gap-2 cursor-pointer"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-[#5E5A52]" />
                        <span>Saved Records ({community.bookmarks.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setAccountMenuOpen(false);
                          await signOutUser();
                          showNotice('Signed out.');
                        }}
                        className="w-full px-4 py-2.5 text-left text-xs text-[#9A3412] hover:bg-[#FAF8F4] flex items-center gap-2 cursor-pointer border-t border-[#E4DDD0]"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => requireSignIn()}
                className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-[#1A1918] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation sheet */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#E4DDD0] bg-[#FAF8F4] px-6 py-3 flex flex-col divide-y divide-[#E4DDD0]/70">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`py-3 text-left text-sm font-medium cursor-pointer ${
                  activeNav === item.id && !quickSearchQuery ? 'text-[#14532D]' : 'text-[#1A1918]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {quickSearchQuery && quickResults ? (
          <section className="max-w-5xl mx-auto px-6 py-12 sm:py-16">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E4DDD0] mb-10">
              <div>
                <p className="text-xs font-mono text-[#92400E] mb-1">Unified Search Results</p>
                <h1 className="font-serif text-3xl text-[#1A1918]">
                  Matches for “{quickSearchQuery}”
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setQuickSearchQuery(null)}
                className="px-4 py-2 border border-[#E4DDD0] bg-white text-xs font-medium text-[#1A1918] hover:border-[#14532D] cursor-pointer"
              >
                Clear Search
              </button>
            </div>

            {quickResults.institutions.length === 0 &&
            quickResults.doctors.length === 0 &&
            quickResults.milestones.length === 0 ? (
              <div className="bg-white border border-[#E4DDD0] p-10 text-center">
                <p className="font-serif text-xl text-[#1A1918]">No matching records found</p>
                <p className="text-sm text-[#5E5A52] mt-2">
                  Try searching DMC, BSMMU, Evercare, Square, ORS, Mitford, Cardiology, or Neurology.
                </p>
              </div>
            ) : (
              <div className="space-y-10">
                {quickResults.institutions.length > 0 && (
                  <div>
                    <h2 className="font-serif text-xl text-[#1A1918] pb-2 border-b border-[#E4DDD0] mb-3">
                      Medical Colleges & Hospitals ({quickResults.institutions.length})
                    </h2>
                    <div className="divide-y divide-[#E4DDD0] bg-white border border-[#E4DDD0]">
                      {quickResults.institutions.map((i) => (
                        <button
                          key={i.id}
                          type="button"
                          onClick={() => setSelection({ kind: 'institution', item: i })}
                          className="w-full p-4 text-left hover:bg-[#FAF8F4] flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div>
                            <div className="font-serif text-lg text-[#1A1918]">{i.name}</div>
                            <div className="text-xs text-[#5E5A52]">
                              Rank #{i.rank} · {i.ownership} · {i.city} · Est. {i.established}
                            </div>
                          </div>
                          <span className="text-xs text-[#14532D] font-medium whitespace-nowrap">View →</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {quickResults.doctors.length > 0 && (
                  <div>
                    <h2 className="font-serif text-xl text-[#1A1918] pb-2 border-b border-[#E4DDD0] mb-3">
                      Doctors & Pioneers ({quickResults.doctors.length})
                    </h2>
                    <div className="divide-y divide-[#E4DDD0] bg-white border border-[#E4DDD0]">
                      {quickResults.doctors.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setSelection({ kind: 'doctor', item: d })}
                          className="w-full p-4 text-left hover:bg-[#FAF8F4] flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div>
                            <div className="font-serif text-lg text-[#1A1918]">{d.name}</div>
                            <div className="text-xs text-[#5E5A52]">
                              {d.specialty} · {d.primaryInstitutionName}
                            </div>
                          </div>
                          <span className="text-xs text-[#14532D] font-medium whitespace-nowrap">Profile →</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {quickResults.milestones.length > 0 && (
                  <div>
                    <h2 className="font-serif text-xl text-[#1A1918] pb-2 border-b border-[#E4DDD0] mb-3">
                      Historical Archive ({quickResults.milestones.length})
                    </h2>
                    <div className="divide-y divide-[#E4DDD0] bg-white border border-[#E4DDD0]">
                      {quickResults.milestones.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelection({ kind: 'archive', item: m })}
                          className="w-full p-4 text-left hover:bg-[#FAF8F4] flex items-center justify-between gap-4 cursor-pointer"
                        >
                          <div>
                            <div className="text-xs font-mono text-[#92400E] tabular-nums">{m.year} · {m.accessionNumber}</div>
                            <div className="font-serif text-lg text-[#1A1918]">{m.title}</div>
                          </div>
                          <span className="text-xs text-[#14532D] font-medium whitespace-nowrap">Read →</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        ) : activeNav === 'home' ? (
          <HomeView
            institutions={MEDICAL_INSTITUTIONS}
            doctors={DOCTORS}
            pioneers={HISTORICAL_PIONEERS}
            milestones={ARCHIVE_MILESTONES}
            reviews={community.reviews}
            onNavigate={handleNavigate}
            onQuickSearch={(q) => {
              setQuickSearchQuery(q);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectInstitution={(item) => setSelection({ kind: 'institution', item })}
            onSelectDoctor={(item) => setSelection({ kind: 'doctor', item })}
            onSelectMilestone={(item) => setSelection({ kind: 'archive', item })}
            onWriteReview={() => handleOpenWriteReview()}
          />
        ) : activeNav === 'rankings' ? (
          <RankingsView
            institutions={MEDICAL_INSTITUTIONS}
            reviews={community.reviews}
            onSelect={(item) => setSelection({ kind: 'institution', item })}
          />
        ) : activeNav === 'doctors' ? (
          <DoctorsView
            doctors={DOCTORS}
            pioneers={HISTORICAL_PIONEERS}
            reviews={community.reviews}
            onSelect={(item) => setSelection({ kind: 'doctor', item })}
            onWriteReview={(target) => handleOpenWriteReview(target)}
          />
        ) : activeNav === 'archive' ? (
          <ArchiveView
            milestones={ARCHIVE_MILESTONES}
            onSelect={(item) => setSelection({ kind: 'archive', item })}
            isBookmarked={community.isBookmarked}
            onToggleBookmark={handleToggleBookmark}
          />
        ) : (
          <ReviewsView
            reviews={community.reviews}
            loading={community.reviewsLoading}
            error={community.reviewsError}
            currentUserId={user?.uid}
            likedIds={community.likedIds}
            onWriteReview={() => handleOpenWriteReview()}
            onToggleHelpful={handleToggleHelpful}
            onEdit={(rev) => {
              setEditingReview(rev);
              setReviewTarget(undefined);
              setReviewModalOpen(true);
            }}
            onDelete={(id) => setDeleteConfirmId(id)}
            onOpenTarget={handleOpenReviewTarget}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E4DDD0] bg-[#FAF8F4] mt-12">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-[#5E5A52]">
          <div>
            <span className="font-serif text-base text-[#1A1918] font-medium">Chikitsha</span>
            <p className="mt-1 max-w-md leading-relaxed">
              Independent archive and reference directory documenting real-life medical heritage, institutions, physicians, and patient experiences across Bangladesh. Always confirm hospital schedules via official hotlines.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 shrink-0">
            <button type="button" onClick={() => handleNavigate('rankings')} className="hover:text-[#1A1918] cursor-pointer">
              Rankings
            </button>
            <button type="button" onClick={() => handleNavigate('doctors')} className="hover:text-[#1A1918] cursor-pointer">
              Doctors
            </button>
            <button type="button" onClick={() => handleNavigate('archive')} className="hover:text-[#1A1918] cursor-pointer">
              History Archive
            </button>
            <button type="button" onClick={() => handleNavigate('reviews')} className="hover:text-[#1A1918] cursor-pointer">
              Patient Reviews
            </button>
          </div>
        </div>
      </footer>

      {/* Detail Slide-Over Drawer */}
      <DetailDrawer
        selection={selection}
        onClose={() => setSelection(null)}
        reviews={community.reviews}
        currentUserId={user?.uid}
        likedIds={community.likedIds}
        isBookmarked={community.isBookmarked}
        onToggleBookmark={handleToggleBookmark}
        onWriteReview={(target) => handleOpenWriteReview(target)}
        onToggleHelpful={handleToggleHelpful}
        onEditReview={(rev) => {
          setEditingReview(rev);
          setReviewTarget(undefined);
          setReviewModalOpen(true);
        }}
        onDeleteReview={(id) => setDeleteConfirmId(id)}
      />

      {/* Saved Bookmarks Drawer */}
      <BookmarksDrawer
        open={bookmarksOpen}
        onClose={() => setBookmarksOpen(false)}
        bookmarks={community.bookmarks}
        onOpenBookmark={handleOpenBookmark}
        onRemoveBookmark={handleToggleBookmark}
      />

      {/* Review Composer / Editor Modal */}
      <ReviewModal
        open={reviewModalOpen}
        onClose={() => {
          setReviewModalOpen(false);
          setEditingReview(null);
        }}
        onSubmit={handleSubmitReview}
        initialTarget={reviewTarget}
        editingReview={editingReview}
      />

      {/* Delete Review Confirmation Modal */}
      {deleteConfirmId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1918]/45 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteConfirmId(null)}
        >
          <div
            className="max-w-sm w-full bg-[#FAF8F4] border border-[#E4DDD0] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl text-[#1A1918] mb-2">Delete this review?</h3>
            <p className="text-sm text-[#5E5A52] mb-6">
              This will permanently remove your published patient review from the community ledger.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 text-xs font-medium text-[#5E5A52] hover:text-[#1A1918] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteReview}
                className="px-4 py-2 text-xs font-medium bg-[#9A3412] text-white hover:opacity-90 cursor-pointer"
              >
                Delete Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {notice && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 text-xs font-medium border ${
            notice.tone === 'error'
              ? 'bg-[#FFF5F2] border-[#9A3412]/40 text-[#9A3412]'
              : 'bg-[#1A1918] border-[#1A1918] text-[#FAF8F4]'
          }`}
        >
          {notice.text}
        </div>
      )}
    </div>
  );
}
