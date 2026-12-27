import { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../firebase';
import {
  BookmarkItemType,
  BookmarkRecord,
  Division,
  PatientReview,
  TargetType,
  VisitType,
} from '../types';

export interface ReviewFormPayload {
  targetType: TargetType;
  targetId: string;
  targetName: string;
  rating: number;
  waitTimeRating: number;
  communicationRating: number;
  title: string;
  comment: string;
  visitDate: string;
  department: string;
  visitType: VisitType;
}

export function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser && currentUser.emailVerified) {
        const profilePath = `users/${currentUser.uid}/private/profile`;
        try {
          await setDoc(
            doc(db, 'users', currentUser.uid, 'private', 'profile'),
            {
              userId: currentUser.uid,
              displayName: (currentUser.displayName || 'Community Member').slice(0, 80),
              email: (currentUser.email || '').slice(0, 160),
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );
        } catch (err) {
          console.warn('Private profile sync skipped:', profilePath, err);
        }
      }
    });
    return unsub;
  }, []);

  return { user, authReady };
}

export function useCommunityData(user: User | null, authReady: boolean) {
  const [reviews, setReviews] = useState<PatientReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);

  // Public reviews live sync (bounded to 100 entries; sorted client-side to avoid requiring a composite index)
  useEffect(() => {
    const reviewsPath = 'reviews';
    const q = query(
      collection(db, reviewsPath),
      where('targetType', 'in', ['doctor', 'hospital', 'college']),
      limit(100),
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list: PatientReview[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            targetType: data.targetType,
            targetId: data.targetId,
            targetName: data.targetName,
            authorId: data.authorId,
            authorName: data.authorName,
            rating: Number(data.rating) || 0,
            waitTimeRating: Number(data.waitTimeRating) || 0,
            communicationRating: Number(data.communicationRating) || 0,
            title: String(data.title || ''),
            comment: String(data.comment || ''),
            visitDate: String(data.visitDate || ''),
            department: String(data.department || ''),
            visitType: data.visitType,
            helpfulCount: Number(data.helpfulCount) || 0,
            verifiedPatient: Boolean(data.verifiedPatient),
            createdAt: data.createdAt || null,
            updatedAt: data.updatedAt || null,
          };
        });
        list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setReviews(list);
        setReviewsLoading(false);
        setReviewsError(null);
      },
      (err) => {
        setReviewsLoading(false);
        setReviewsError('Unable to load live patient reviews right now.');
        console.error('Reviews snapshot error:', err);
      },
    );
    return unsub;
  }, []);

  // User-scoped helpful votes (one-time load on auth change)
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) {
      setLikedIds(new Set());
      return;
    }
    let active = true;
    (async () => {
      const likesPath = 'review_likes';
      try {
        const q = query(
          collection(db, likesPath),
          where('userId', '==', uid),
          limit(100),
        );
        const snap = await getDocs(q);
        if (!active) return;
        setLikedIds(new Set(snap.docs.map((d) => String(d.data().reviewId))));
      } catch (err) {
        console.warn('Could not load helpful vote history:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, uid]);

  // User-scoped bookmarks (live sync while authenticated)
  useEffect(() => {
    if (!authReady || !uid) {
      setBookmarks([]);
      return;
    }
    const bookmarksPath = `users/${uid}/bookmarks`;
    const q = query(
      collection(db, 'users', uid, 'bookmarks'),
      where('userId', '==', uid),
      limit(100),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setBookmarks(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId),
              itemType: data.itemType as BookmarkItemType,
              itemId: String(data.itemId),
              itemTitle: String(data.itemTitle),
            };
          }),
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, bookmarksPath);
      },
    );
    return unsub;
  }, [authReady, uid]);

  const createReview = useCallback(
    async (payload: ReviewFormPayload) => {
      if (!auth.currentUser) throw new Error('Please sign in to submit a review.');
      const authorName = (auth.currentUser.displayName || 'Verified Member')
        .trim()
        .slice(0, 80);
      const safePayload = {
        targetType: payload.targetType,
        targetId: payload.targetId.trim().slice(0, 80),
        targetName: payload.targetName.trim().slice(0, 140),
        authorId: auth.currentUser.uid,
        authorName: authorName.length >= 2 ? authorName : 'Member',
        rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
        waitTimeRating: Math.min(5, Math.max(1, Math.round(payload.waitTimeRating))),
        communicationRating: Math.min(5, Math.max(1, Math.round(payload.communicationRating))),
        title: payload.title.trim().slice(0, 120),
        comment: payload.comment.trim().slice(0, 1500),
        visitDate: payload.visitDate.trim(),
        department: payload.department.trim().slice(0, 80),
        visitType: payload.visitType,
        helpfulCount: 0,
        verifiedPatient: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await addDoc(collection(db, 'reviews'), safePayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'reviews');
      }
    },
    [],
  );

  const editReview = useCallback(
    async (reviewId: string, payload: Omit<ReviewFormPayload, 'targetType' | 'targetId' | 'targetName'>) => {
      if (!auth.currentUser) throw new Error('Please sign in to edit your review.');
      const path = `reviews/${reviewId}`;
      try {
        await updateDoc(doc(db, 'reviews', reviewId), {
          rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
          waitTimeRating: Math.min(5, Math.max(1, Math.round(payload.waitTimeRating))),
          communicationRating: Math.min(5, Math.max(1, Math.round(payload.communicationRating))),
          title: payload.title.trim().slice(0, 120),
          comment: payload.comment.trim().slice(0, 1500),
          visitDate: payload.visitDate.trim(),
          department: payload.department.trim().slice(0, 80),
          visitType: payload.visitType,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [],
  );

  const removeReview = useCallback(async (reviewId: string) => {
    if (!auth.currentUser) throw new Error('Please sign in to delete your review.');
    const path = `reviews/${reviewId}`;
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  const toggleHelpfulVote = useCallback(
    async (reviewId: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('Please sign in to mark reviews helpful.');
      const likeId = `${reviewId}_${currentUser.uid}`;
      const reviewRef = doc(db, 'reviews', reviewId);
      const likeRef = doc(db, 'review_likes', likeId);
      const alreadyLiked = likedIds.has(reviewId);

      try {
        const batch = writeBatch(db);
        if (alreadyLiked) {
          batch.delete(likeRef);
          batch.update(reviewRef, { helpfulCount: increment(-1) });
        } else {
          batch.set(likeRef, {
            reviewId,
            userId: currentUser.uid,
            createdAt: serverTimestamp(),
          });
          batch.update(reviewRef, { helpfulCount: increment(1) });
        }
        await batch.commit();
        setLikedIds((prev) => {
          const next = new Set(prev);
          if (alreadyLiked) next.delete(reviewId);
          else next.add(reviewId);
          return next;
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `reviews/${reviewId}`);
      }
    },
    [likedIds],
  );

  const toggleBookmark = useCallback(
    async (itemType: BookmarkItemType, itemId: string, itemTitle: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('Please sign in to save bookmarks.');
      const bookmarkId = `${itemType}_${itemId}`;
      const path = `users/${currentUser.uid}/bookmarks/${bookmarkId}`;
      const existing = bookmarks.find((b) => b.id === bookmarkId);

      try {
        if (existing) {
          await deleteDoc(doc(db, 'users', currentUser.uid, 'bookmarks', bookmarkId));
        } else {
          await setDoc(doc(db, 'users', currentUser.uid, 'bookmarks', bookmarkId), {
            userId: currentUser.uid,
            itemType,
            itemId: itemId.slice(0, 80),
            itemTitle: itemTitle.slice(0, 140),
            createdAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [bookmarks],
  );

  const saveDivisionPreference = useCallback(async (division: Division) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    const path = `users/${currentUser.uid}/private/profile`;
    try {
      await setDoc(
        doc(db, 'users', currentUser.uid, 'private', 'profile'),
        {
          userId: currentUser.uid,
          displayName: (currentUser.displayName || 'Community Member').slice(0, 80),
          email: (currentUser.email || '').slice(0, 160),
          division,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }, []);

  const isBookmarked = useCallback(
    (itemType: BookmarkItemType, itemId: string) =>
      bookmarks.some((b) => b.id === `${itemType}_${itemId}`),
    [bookmarks],
  );

  return {
    reviews,
    reviewsLoading,
    reviewsError,
    likedIds,
    bookmarks,
    createReview,
    editReview,
    removeReview,
    toggleHelpfulVote,
    toggleBookmark,
    isBookmarked,
    saveDivisionPreference,
  };
}
