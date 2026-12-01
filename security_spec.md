# Security Specification & Payload-First TDD (`NusaKarya Living`)

## 1. Data Invariants
1. **Product Integrity**: Every product in `/products/{productId}` must have a valid `id` matching `^[a-zA-Z0-9_-]+$`, a valid category in `["Ruang Tamu", "Ruang Makan", "Kamar Tidur & Kerja"]`, positive `price` (`> 0` and `<= 500000000`), and non-negative `stock` (`>= 0` and `<= 10000`).
2. **Customer Practice Isolation**: All demo practice accounts stored in `/customers/{customerId}` must explicitly carry `isDemo == true`, valid `role` in `["customer", "admin"]`, and bounded string lengths.
3. **Order Relational Integrity**: Every order in `/orders/{orderId}` must reference an existing `/customers/{customerId}` document (`exists()`), contain between 1 and 20 valid line items in `items`, have positive `subtotal` and `totalAmount`, and preserve `customerId` and `createdAt` immutably on updates.
4. **Payment Proof Relational Integrity**: Every payment proof in `/paymentProofs/{proofId}` must reference an existing `/orders/{orderId}` document (`exists()`), enforce `proofImageData` size under 450KB, start in `status == "Menunggu Approval"`, and only allow status/review metadata transitions on updates.
5. **No Shadow Fields or ID Poisoning**: Every collection enforces strict `keys().hasAll(...) && keys().hasOnly(...)` on creation, `affectedKeys().hasOnly(...)` on updates, and `isValidId()` on all single-document targets.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **ID Poisoning**: Creating `/products/` with a 500-char ID or `../evil` -> **REJECTED** by `isValidId()`.
2. **Ghost / Shadow Field Injection**: Creating `/products/p1` with extra `isVerifiedAdmin: true` -> **REJECTED** by `keys().hasOnly(...)`.
3. **Negative Stock Manipulation**: Updating `/products/p1` with `stock: -5` -> **REJECTED** by `data.stock >= 0`.
4. **Zero/Negative Price Manipulation**: Updating `/products/p1` with `price: 0` -> **REJECTED** by `data.price > 0`.
5. **Invalid Category Injection**: Creating `/products/p2` with `category: "Elektronik"` -> **REJECTED** by enum check.
6. **Orphan Order Creation**: Creating `/orders/ord1` referencing non-existent `customerId: "ghost_cust"` -> **REJECTED** by `exists(/databases/.../customers/ghost_cust)`.
7. **Empty Cart Order**: Creating `/orders/ord1` with `items: []` -> **REJECTED** by `data.items.size() >= 1`.
8. **Oversized Array Exhaustion**: Creating `/orders/ord1` with 25 items -> **REJECTED** by `data.items.size() <= 20`.
9. **Immutable Timestamp Tampering**: Updating `/orders/ord1` and altering `createdAt` -> **REJECTED** by `incoming().createdAt == existing().createdAt`.
10. **Order Owner Hijacking**: Updating `/orders/ord1` and changing `customerId` -> **REJECTED** by `incoming().customerId == existing().customerId`.
11. **Orphan Payment Proof**: Creating `/paymentProofs/pf1` referencing non-existent `orderId` -> **REJECTED** by `exists(/databases/.../orders/...)`.
12. **Payment Proof Forged Pre-Approval**: Creating `/paymentProofs/pf1` directly with `status: "Disetujui"` -> **REJECTED** by `incoming().status == "Menunggu Approval"`.
