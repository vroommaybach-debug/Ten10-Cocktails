# Ten10 Cocktails — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants & Relationship Mapping

- **Master Authority (`admins/{uid}` + verified bootstrap admin email)**:
  - Admin mutations on catalog collections (`menu`, `packages`, `services`, `events`, `testimonials`, `faqs`, `pages`), all reads/updates/deletes on PII lead collections (`orders`, `quotes`, `bookings`), and audit logs (`activity_logs`) require `isAdmin()`.
  - `isAdmin()` enforces `request.auth != null && request.auth.token.email_verified == true` and checks either the bootstrapped owner email (`junestudioimagineai@gmail.com`) or existence of `/databases/$(database)/documents/admins/$(request.auth.uid)`.
- **Public Catalog Read Separation**:
  - Storefront catalog collections (`menu`, `packages`, `services`, `events`, `testimonials`, `faqs`, `pages`) contain non-PII public brand catalog data only. Public `get` checks `isValidId(docId)` and document presence; `list` enforces `resource.data.sortOrder is number` (or `resource.data.id is string` on `pages`) so blank/unconstrained rules are never used.
- **Lead Capture PII Isolation (`orders`, `quotes`, `bookings`)**:
  - Public customers may **only create** a lead with `status == 'new'`, strict schema allowlist (`hasAll`/`hasOnly`), strict `refId` regex (`^TEN10-(O|Q|B)-[0-9]{6}-[0-9]{4}$`), bounded string lengths, bounded `items` array (`1..50`), and server-assigned timestamps (`createdAt == request.time && updatedAt == request.time`).
  - Public and unauthenticated callers are strictly denied `get`, `list`, `update`, and `delete` on `orders`, `quotes`, and `bookings` to eliminate PII exposure and status tampering.
- **Audit Log Immutability (`activity_logs`)**:
  - Admins may `get`, `list`, and `create` logs (`actorUid == request.auth.uid`, `createdAt == request.time`). Updates and deletes are unconditionally denied (`false`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)

1. **Ghost Field / Shadow Update (`orders` create)**: Order payload includes extra undocumented field `adminApproved: true` -> rejected by `keys().hasOnly(...)`.
2. **Pre-confirmed Status Spoof (`orders` create)**: Anonymous user submits order with `status: 'confirmed'` instead of `status: 'new'` -> rejected by `incoming().status == 'new'`.
3. **Client Timestamp Forgery (`quotes` create)**: Quote payload supplies forged past ISO/timestamp `createdAt` not matching `request.time` -> rejected by `incoming().createdAt == request.time`.
4. **Oversized Denial-of-Wallet String (`bookings` create)**: Booking `notes` is 10,000 characters (> 1,200 char max) -> rejected by `.size() <= 1200`.
5. **Malicious Path Poisoning (`menu` write)**: Admin/attacker targets doc ID `../../admins/evil` or 200-char ID -> rejected by `isValidId(itemId)`.
6. **Public PII Read Attempt (`orders` get/list)**: Signed-in non-admin user tries `getDocs(collection(db, 'orders'))` -> rejected by `allow list: if isAdmin();`.
7. **Unverified Email Admin Spoof (`menu` create)**: Attacker authenticates with `email: 'junestudioimagineai@gmail.com'` and `email_verified: false` -> rejected by `request.auth.token.email_verified == true`.
8. **Self-Assigned Admin Privilege Escalation (`admins/{uid}` create)**: Non-admin signed-in user writes `/admins/$(uid)` with `{ role: 'admin' }` -> rejected by `allow create: if isAdmin();`.
9. **Empty/Unbounded Items Array (`orders` create)**: Order created with `items: []` or 100 items -> rejected by `items.size() >= 1 && items.size() <= 50`.
10. **Immutable `createdAt` Overwrite (`orders` update)**: Admin updates order `status` while changing `createdAt` -> rejected by `incoming().createdAt == existing().createdAt`.
11. **Audit Log Tampering (`activity_logs` update/delete)**: Even an admin attempts to `update` or `delete` an audit log entry -> rejected by `allow update, delete: if false;`.
12. **Catalog Write by Public User (`packages` update)**: Unauthenticated or regular signed-in user attempts to lower `startingPriceNgn` on `/packages/signature` -> rejected by `isAdmin()`.
