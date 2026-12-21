# ServiceLink testing checklist
Tick each item. Use two browsers (or one normal + one Incognito window) for customer and provider.

## 1. Authentication
- [ ] Register customer and provider; ADMIN role in the body is ignored (Postman: send role "ADMIN", user becomes CUSTOMER)
- [ ] Wrong password gives 401; duplicate email gives 409; short password gives 400
- [ ] Logout, then GET /api/auth/me gives 401
- [ ] Deactivated user cannot log in or use old cookie

## 2. Role and permission tests (all must be rejected)
- [ ] Customer calls POST /api/categories -> 403
- [ ] Provider calls GET /api/admin/users -> 403
- [ ] Customer calls POST /api/services -> 403
- [ ] Provider A edits or deletes Provider B's service -> 404
- [ ] Customer A opens Customer B's booking -> 403
- [ ] Provider tries to accept a booking assigned to another provider -> 403
- [ ] Not logged in: /dashboard redirects to login; API returns 401

## 3. Provider verification
- [ ] New provider (PENDING) is not in /providers or /services
- [ ] Admin approves: provider and services appear
- [ ] Admin rejects: disappears; provider edits profile, status returns to PENDING

## 4. Booking rules
- [ ] Past date rejected; day provider does not work rejected; slot not in availability rejected; day-off date rejected
- [ ] Same slot after an ACCEPTED/CONFIRMED booking -> 409
- [ ] Missing category field (e.g. Education without subject) -> 400
- [ ] Sending price or status in the create body has no effect
- [ ] Provider cannot ACCEPT a quote booking (must send a quote)
- [ ] Invalid jumps rejected (PENDING -> COMPLETED, COMPLETED -> CANCELLED)
- [ ] Customer cancel works only before IN_PROGRESS

## 5. OTP
- [ ] Generate OTP only when IN_PROGRESS; MongoDB shows only a hash
- [ ] Wrong OTP rejected; expired OTP rejected (change otpExpiry in Atlas to test)
- [ ] Correct OTP gives COMPLETED; hash cleared

## 6. Reviews and complaints
- [ ] Review on non-completed booking rejected; rating 0 or 6 rejected; second review rejected
- [ ] Provider average rating and count update
- [ ] Complaint duplicate for same open booking rejected; admin response visible to customer

## 7. Uploads and notifications
- [ ] Image over 2 MB or non-image rejected; old image removed from Cloudinary when replaced or deleted
- [ ] Notification created for booking, quote, completion, review, complaint, approval; badge count correct

## 8. UI
- [ ] Mobile width (375px): navbar menu, forms and tables usable
- [ ] Empty states, loading and error messages shown; keyboard Tab reaches all buttons
