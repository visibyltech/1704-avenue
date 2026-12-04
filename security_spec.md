# Security Specification & Payload TDD — 1704 Avenue & 1704 Crafted

## 1. Data Invariants
1. **Catalog Integrity**: `products` and `siteSettings` are readable publicly for storefront browsing, but only verified administrators (`isAdmin()`) can create, update, or delete catalog items, prices, or company profile settings.
2. **PII Isolation**: `users/{userId}` documents contain customer email, phone, and delivery addresses and are strictly restricted to `isOwner(userId) || isAdmin()`. Blanket `list` on `users` is restricted to admins only.
3. **Order Ownership & Integrity**: Customers can create `orders` only for their own `userId == request.auth.uid` with verified email, bounded arrays (`items.size() <= 50`), and initial `paymentStatus` in `['pending', 'awaiting_pricing']` and `productionStage == 'order_received'` (preventing clients from forging `'paid'` or `'delivered'` states). Only admins (or server verification updates scoped safely) can advance `productionStage` or override pricing.
4. **Quotation & Recurring Plan Ownership**: Customers can create and read their own `quotes` and `recurringPlans` (`userId == request.auth.uid`), while only admins can set `quotedAmountNgn` or approve quotes, and customers can only pause/cancel their own recurring plans or accept priced quotes.
5. **Privilege Escalation Prevention**: Only `isAdmin()` (verified bootstrap admin email `usitakatelvin@gmail.com` or existing active admin document) can read/write `/admins/{adminId}`. No user can self-promote.
6. **Temporal & Length Bounds**: All string fields have explicit `.size()` bounds; all `createdAt`/`updatedAt` timestamps match `request.time`; all document IDs match `^[a-zA-Z0-9_\-]+$`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on User Profile**: `users/{uid}` create containing `isAdmin: true` or `role: "super_admin"` -> Rejected by `keys().hasOnly(...)`.
2. **Unverified Email Spoof**: Request with `request.auth.token.email == "usitakatelvin@gmail.com"` and `email_verified: false` -> Rejected by `email_verified == true` check.
3. **Client Forged Paid Order**: `orders/{orderId}` create with `paymentStatus: "paid"` and `productionStage: "delivered"` by non-admin -> Rejected by state initialization check.
4. **Order Hijack / Cross-User Read**: User A attempting `get` or `list` on User B's `/orders/{orderId}` -> Rejected by `resource.data.userId == request.auth.uid || isAdmin()`.
5. **Client Price Tampering via Quote**: Customer updating `quotedAmountNgn` on `/quotes/{quoteId}` -> Rejected by `affectedKeys().hasOnly(...)` action partitioning.
6. **Public Product Mutation**: Non-admin attempting to set `basePriceNgn: 1` on `/products/{productId}` -> Rejected by `isAdmin()`.
7. **ID Poisoning**: Creating `/orders/` with a 500-char ID or invalid characters (`../admin`) -> Rejected by `isValidId()`.
8. **Unbounded Array Exhaustion**: Creating an order with `items.size() > 50` -> Rejected by `items.size() <= 50`.
9. **Immutable Owner Rewrite**: Updating `userId` or `createdAt` on `/orders/{orderId}` -> Rejected by `incoming().userId == existing().userId && incoming().createdAt == existing().createdAt`.
10. **PII Directory Scraping**: Non-admin executing `list` on `/users` or `/inquiries` -> Rejected by `isAdmin()`.
11. **Timestamp Forgery**: Creating a quote with `createdAt` backdated to `2020-01-01` instead of `request.time` -> Rejected by `incoming().createdAt == request.time`.
12. **Self-Promotion in Admins**: Regular signed-in customer writing `/admins/{uid}` -> Rejected by `isAdmin()`.
