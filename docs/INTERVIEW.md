# Resume and interview guide

## Resume description
**ServiceLink: Multi-category Local Services Marketplace (MERN)**
- Built a full-stack marketplace with 3 roles (Admin, Customer, Provider) using React, Node.js, Express and MongoDB with 9 Mongoose collections.
- Implemented JWT auth in HttpOnly cookies, bcrypt hashing, role-based access control and ownership checks on every booking action.
- Designed fixed-price and quotation booking workflows with a validated status state machine, double-booking prevention and an OTP-based completion check (hashed OTP with expiry).
- Added provider verification, reviews with live rating aggregation, complaint handling, dashboards with MongoDB aggregation reports, in-app notifications and Cloudinary image uploads.
- Deployed on Render, Vercel and MongoDB Atlas.

## 2-minute explanation
"ServiceLink connects customers with local professionals in one place. There are only three roles; electrician or tutor is a category. Providers register and wait for admin approval, so only verified people are visible. A customer searches, compares and books. For fixed services the provider accepts; for jobs like plumbing the provider sends a quote and the customer accepts. When the work is done the customer generates an OTP and shares it, and the provider enters it to complete the booking, so completion is verified. Only then can the customer review. All checks happen on the backend: roles, ownership, prices, slot conflicts."

## Questions and answers
1. **Why HttpOnly cookie instead of localStorage for JWT?** JavaScript cannot read it, so an XSS bug cannot steal the token.
2. **How do you stop users making themselves admin?** Register ignores the role field except CUSTOMER or SERVICE_PROVIDER; admin comes from a seed script.
3. **How is the OTP secured?** Random 6 digits via crypto.randomInt, stored only as a bcrypt hash with 1 hour expiry; the plain OTP is shown once to the customer.
4. **How do you prevent double booking?** Before accept or confirm, the backend checks for another booking with the same provider, date and slot in ACCEPTED, CONFIRMED or IN_PROGRESS.
5. **How do you validate status changes?** Two transition maps (provider and customer) list allowed next statuses; anything else returns 400.
6. **How do you ensure one review per booking?** Unique index on bookingId plus a pre-check, and the booking must be COMPLETED and owned by the customer.
7. **How is average rating kept correct?** After each review, an aggregation recomputes average and count for that provider.
8. **How does the dynamic booking form work?** A config object maps category name to fields; the backend has a matching required-fields map.
9. **Why Express middleware for roles?** `protect` loads the user, `authorize(...roles)` checks the role; reusable on any route.
10. **How do you trust prices?** Price and booking type are read from the Service document, never from the request body.
11. **What is MVC here?** Models (Mongoose), controllers (logic), routes (URLs); React is the view.
12. **How does search work?** Case-insensitive escaped regex on name, description and category name, plus filters on approved providers; paginated.
13. **How would you scale it?** Indexes, move provider filtering into one aggregation, add Redis caching, rate limiting, queue for notifications.
14. **What would you improve?** Automated tests, online payments, real-time chat/notifications with WebSockets.
