# Security Specification — Chikitsha (Bangladesh Medical History & Rankings)

## 1. Data Invariants
1. **Review Identity & Immutability**: A `PatientReview` can only be created by an authenticated user with `email_verified == true`, where `authorId == request.auth.uid`, `helpfulCount == 0`, `verifiedPatient == false`, and `createdAt == updatedAt == request.time`. `authorId`, `targetType`, `targetId`, `verifiedPatient`, and `createdAt` are immutable after creation.
2. **Review Editing Bounds**: Only the original author may edit `rating`, `waitTimeRating`, `communicationRating`, `title`, `comment`, `visitDate`, `department`, `visitType`, and `updatedAt` (strictly `request.time`).
3. **Helpful Vote Atomicity**: A `ReviewLike` document ID must equal `{reviewId}_{uid}`. Creating or deleting a `ReviewLike` requires atomically incrementing or decrementing `reviews/{reviewId}.helpfulCount` by exactly `1` in the same Firestore batch (`getAfter` / `existsAfter`).
4. **PII Isolation**: Email addresses and division preferences reside exclusively in `/users/{userId}/private/profile`, readable and writable only by `request.auth.uid == userId`. Public `/reviews` contain no emails, phone numbers, or addresses.
5. **Bookmarks Isolation**: `/users/{userId}/bookmarks/{bookmarkId}` is strictly scoped to `request.auth.uid == userId`.
6. **ID Poisoning & Shadow Field Defense**: All document IDs match `^[a-zA-Z0-9_\-]+$` with length ≤ 128, and every `create` enforces `hasAll` + `hasOnly` while every `update` enforces `affectedKeys().hasOnly(...)` and full `isValid[Entity]()`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated review creation** — `request.auth == null` writing to `/reviews/rev_1`.
2. **Unverified email review creation** — `email_verified: false` writing to `/reviews/rev_2`.
3. **Author ID spoofing** — User `alice` setting `authorId: "bob"` on `/reviews/rev_3`.
4. **Self-verification escalation** — Author setting `verifiedPatient: true` on create or update.
5. **Shadow field injection** — Adding extra key `isAdmin: true` to `/reviews/rev_4`.
6. **Out-of-range rating** — Setting `rating: 10` or `rating: 0` or `rating: "5"`.
7. **Client-forged timestamp** — Setting `createdAt` to a past timestamp instead of `request.time`.
8. **Cross-user review edit/delete** — User `bob` trying to update or delete `alice`'s review.
9. **Helpful count inflation without ReviewLike batch** — Updating `reviews/rev_1.helpfulCount` directly by `+10` without creating `/review_likes/rev_1_uid`.
10. **Duplicate / spoofed ReviewLike ID** — Creating `/review_likes/fake_id` where ID != `${reviewId}_${uid}`.
11. **Oversized ID poisoning** — Writing to `/reviews/${"a".repeat(200)}`.
12. **PII cross-user read** — User `bob` calling `get` or `list` on `/users/alice/private/profile` or `/users/alice/bookmarks`.
