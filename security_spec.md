# Security Specification — Archivo Académico Estudiantil

## 1. Data Invariants
1. **Essay Ownership & Identity**: An `Essay` document in `/essays/{essayId}` must set `authorId == request.auth.uid` on creation, and `authorId` and `createdAt` are immutable on update. Only the owning student (`existing().authorId == request.auth.uid`) may update or delete an essay.
2. **Verified Author Writes**: All write operations (`create`, `update`, `delete`) require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Public Reading Without PII**: `/essays` and `/authors` contain zero PII (`email`, `phone`, `address`) and enforce `visibility == 'public'` on `get`/`list`. Private PII (`email`) is strictly isolated in `/users/{userId}` where only the owner (`request.auth.uid == userId`) can read or write, with `allow list: if false`.
4. **Strict Schema & Size Caps**: Every string field enforces `.size()` bounds matching `firebase-blueprint.json`, `topics` array is bounded (`<= 5` items, element 0 verified string), and `createdAt`/`updatedAt` must equal `request.time`.
5. **Path ID Hardening**: All document IDs (`essayId`, `authorId`, `userId`) must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Spoofed Author ID on Create**: `{ authorId: "other-uid", ... }` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` creating `/essays/ess-x` -> `PERMISSION_DENIED`.
3. **Ghost / Shadow Field Injection**: `{ ...validEssay, isFeaturedAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejects).
4. **Oversized Content / Denial of Wallet**: `{ ...validEssay, content: "a".repeat(60000) }` -> `PERMISSION_DENIED`.
5. **Invalid Document ID Poisoning**: Creating `/essays/${"x".repeat(200)}` or `/essays/bad$id` -> `PERMISSION_DENIED`.
6. **Fake Client Timestamp**: `{ ...validEssay, createdAt: "2020-01-01T00:00:00Z" }` -> `PERMISSION_DENIED`.
7. **Unauthorized Update by Non-Owner**: User B updating User A's essay -> `PERMISSION_DENIED`.
8. **Immutable Author Reassignment**: Owner updating `authorId` or `createdAt` -> `PERMISSION_DENIED`.
9. **Unauthorized Delete by Non-Owner**: User B deleting User A's essay -> `PERMISSION_DENIED`.
10. **PII Read Leak on `/users`**: User B reading `/users/userA` or listing `/users` -> `PERMISSION_DENIED`.
11. **Unbounded Topics Array on `/authors`**: `{ ...validAuthor, topics: ["a","b","c","d","e","f"] }` -> `PERMISSION_DENIED`.
12. **Invalid Category Enum on `/essays`**: `{ ...validEssay, category: "Random" }` -> `PERMISSION_DENIED`.
