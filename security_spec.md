# Security Specification — SM Corporation & IT Solution

## 1. Data Invariants
1. **Owner-Only PII Isolation**: User profiles (`/users/{userId}`), Orders (`/orders/{orderId}`), and Inquiries (`/inquiries/{inquiryId}`) contain PII (`email`, `phone`, `shippingAddress`) and may only be read by the document owner (`auth.uid`) or a verified admin (`email_verified == true` and matching admin email).
2. **Public Listings Without PII**: `/listings/{listingId}` exposes active equipment listings (`status == 'active'`) without storing raw email or phone numbers.
3. **Strict Identity Integrity**: On `create`, `sellerId`, `buyerId`, `userId`, or `uid` MUST strictly equal `request.auth.uid`. On `update`, owner IDs and `createdAt` are immutable.
4. **Verified Email Writes**: All write operations require `request.auth != null && request.auth.token.email_verified == true`.
5. **Action-Based Updates & Terminal State Locking**: Updates must pass `isValid[Entity](incoming())`, restrict changed keys via `affectedKeys().hasOnly(...)`, and prevent non-admin re-opening of terminal statuses (`sold`, `removed`, `delivered`, `cancelled`, `closed`).
6. **Temporal Integrity**: `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
7. **ID & Size Guards**: Every single-doc operation validates `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), and every string/list field has explicit `.size()` bounds.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Spoofed Listing Seller**: Signed-in user `alice` creates `/listings/l1` with `sellerId: "bob"`.
2. **Shadow Field Injection on Listing**: `alice` creates `/listings/l2` adding undeclared `"featured": true`.
3. **Unverified Admin Spoof**: User with `email: "skshanto750099@gmail.com"` and `email_verified: false` reads `/orders`.
4. **Negative Price Poisoning**: `alice` creates `/listings/l3` with `priceBdt: -500`.
5. **Cross-User PII Read**: Signed-in `bob` attempts `get` on `/users/alice`.
6. **Blanket Orders List Scraping**: Signed-in `bob` runs `list` on `/orders` without `where('buyerId', '==', 'bob')`.
7. **Terminal State Reopen**: `alice` attempts to update `/orders/o1` from `status: "cancelled"` back to `status: "pending"`.
8. **Order Status Escalation**: Buyer `alice` attempts to update `/orders/o1` `status` from `"pending"` to `"delivered"`.
9. **Client Timestamp Forgery**: `alice` creates `/inquiries/i1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
10. **Unbounded Items Array**: `alice` creates `/orders/o2` with 25 line items (`> 20` limit).
11. **Oversized Description Attack**: `alice` creates `/listings/l4` with a 5000-character `description` (`> 1200` limit).
12. **ID Poisoning Attack**: `alice` writes `/listings/bad$id!!` with invalid characters.
