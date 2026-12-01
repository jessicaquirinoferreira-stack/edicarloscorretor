# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified collection or document path is denied by default.
2. **PII Isolation (`leads`)**: Visitor inquiries (`leads/{leadId}`) contain phone numbers, emails, and names. Public visitors may ONLY `create` a lead with valid schema, `lgpdConsent == true`, `status == 'Novo'`, and `createdAt == request.time`. Only verified Admins (`isAdmin()`) can `get`, `list`, `update`, or `delete` leads.
3. **Catalog Integrity (`properties`, `landing_pages`, `site_settings`, `testimonials`, `regions`)**: Public visitors can read catalog/institutional documents. Only verified Admins (`isAdmin()`) can create, update, or delete them.
4. **Admin Privilege Hardening (`admins`)**: Only verified Admins (`email_verified == true` for bootstrapped owner email or existing `/admins/{uid}` member) can manage `/admins/{uid}`. No user can self-assign `role: 'admin'`.
5. **Path & Size Bounds**: Every document ID matches `^[a-zA-Z0-9_\\-]+$` (max 128 chars), every string has explicit `.size() <= MAX`, and every array has `.size() <= MAX` plus element type check.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Property Write**: `{ "title": "Hacked Villa" }` -> `PERMISSION_DENIED`.
2. **Unauthenticated Lead Read / List Scrape**: `getDocs(collection(db, 'leads'))` -> `PERMISSION_DENIED`.
3. **Self-Assigned Admin Escalation**: `setDoc(doc(db, 'admins', attackerUid), { email: 'x@y.com', role: 'admin', createdAt: serverTimestamp() })` -> `PERMISSION_DENIED`.
4. **Spoofed Unverified Email Admin Attempt**: Token with `email: 'jonasthugsantos@gmail.com'` and `email_verified: false` -> `PERMISSION_DENIED`.
5. **Lead Creation Without LGPD Consent**: `{ name: 'Joao', whatsapp: '49999999999', lgpdConsent: false, status: 'Novo', source: 'home', createdAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
6. **Lead Status Shortcutting on Create**: `{ name: 'Joao', whatsapp: '49999999999', lgpdConsent: true, status: 'Concluído', source: 'home', createdAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
7. **Shadow Field Injection on Lead**: `{ name: 'Joao', whatsapp: '49999999999', lgpdConsent: true, status: 'Novo', source: 'home', isVerifiedAdmin: true, createdAt: serverTimestamp() }` -> `PERMISSION_DENIED`.
8. **Client-Spoofed Timestamp on Lead**: `{ name: 'Joao', whatsapp: '49999999999', lgpdConsent: true, status: 'Novo', source: 'home', createdAt: new Date('2020-01-01') }` -> `PERMISSION_DENIED`.
9. **Resource Exhaustion / 1MB String on Lead Message**: `{ name: 'Joao', whatsapp: '49999999999', message: 'A'.repeat(5000), ... }` -> `PERMISSION_DENIED`.
10. **ID Poisoning on Property Document**: `setDoc(doc(db, 'properties', 'invalid id with spaces!@#'), ...)` -> `PERMISSION_DENIED`.
11. **Array Type Poisoning on Property Features**: `{ features: [12345] }` -> `PERMISSION_DENIED`.
12. **Immutable Field Tampering (`createdAt`)**: Admin or non-admin attempting to mutate `createdAt` during update without preserving `existing().createdAt` -> `PERMISSION_DENIED`.
