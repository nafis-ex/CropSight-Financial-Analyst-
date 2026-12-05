# Corp Sight Firestore Security Specification

## Data Invariants
1. All `/users/{userId}` documents contain user PII (`email`, `displayName`) and are strictly readable and writable ONLY by the matching verified owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`), with `allow list: if false` to prevent user enumeration.
2. All `/users/{userId}/workspaces/{workspaceId}` documents belong to an existing or matching verified parent owner, enforce `ownerId == request.auth.uid`, bound `periods` (`1..24`) and `peers` (`0..20`), validate `scale in ['actual', 'thousands', 'millions']`, enforce immutable `ownerId` and `createdAt`, and require `request.time` for `createdAt` and `updatedAt`.
3. Every path variable (`userId`, `workspaceId`) passes `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
4. Global default-deny catch-all prevents access to any undeclared collection.

## Adversarial Payloads Tested by Rule Design
1. Unauthenticated read/write on `/users/{uid}` -> DENIED (`isSignedIn()`).
2. Unverified email user writing `/users/{uid}/workspaces/default` -> DENIED (`email_verified == true`).
3. Cross-user read/list/write on `/users/victimUid/workspaces/default` -> DENIED (`isOwner(userId)`).
4. Ghost/shadow field injection (`isAdmin: true`) on create or update -> DENIED (`hasOnly(...)` + `affectedKeys().hasOnly(...)`).
5. UID spoofing (`uid: 'otherUid'` or `ownerId: 'otherUid'`) -> DENIED (`data.uid == request.auth.uid`).
6. Client-forged `createdAt` or `updatedAt` timestamp -> DENIED (`== request.time`).
7. Immutable field mutation (`ownerId` or `createdAt` changed on update) -> DENIED.
8. Oversized ID poisoning (>128 chars or slashes) -> DENIED (`isValidId()`).
9. Oversized `companyName` (>120 chars) or `currency` (>10 chars) -> DENIED.
10. Unbounded array abuse (`periods.size() > 24` or `peers.size() > 20`) -> DENIED.
11. Invalid `scale` enum (`"billions"`) -> DENIED.
12. Collection-wide `list` on `/users` -> DENIED (`allow list: if false`).
