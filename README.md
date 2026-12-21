# ServiceLink

**One Platform, Multiple Services, Trusted Professionals.**

ServiceLink is a multi-category local services marketplace built with the MERN stack. Customers find, compare and book professionals (electricians, tutors, pet groomers, mechanics and more). Providers list services and manage bookings. Admins verify providers and run the platform.

## Problem statement
Finding a reliable local professional is slow and uncertain: no verification, unclear prices and no proof that the work was done. ServiceLink brings discovery, verified profiles, transparent pricing, booking and completion proof into one place.

## Objectives
- Let customers search, compare and book verified providers.
- Support both fixed-price and request-and-quotation bookings.
- Give admins control over verification, categories, bookings and complaints.
- Keep the design flexible so new categories (healthcare, elderly care, veterinary) can be added later.

## Features
- 3 roles only: Admin, Customer, Service Provider (a plumber or tutor is a category, not a role)
- Admin approval before providers appear publicly
- Smart search and filters (name, category, location, price, rating) with pagination
- Provider comparison, availability and time slots, double-booking prevention
- Dynamic booking forms per category
- Booking status workflow with strict transition rules
- Completion OTP (only the bcrypt hash is stored, with expiry)
- Reviews only for completed bookings (one per booking), live average rating
- Complaints with admin responses
- Dashboards for all 3 roles, provider earnings, admin reports
- In-app notifications, Cloudinary image uploads
- Payment is display-only: "Pay after service". Online payment shows "Coming soon".

## Tech stack
React + Vite, Tailwind CSS, React Router, Axios, Lucide, Context API | Node.js, Express | MongoDB + Mongoose | JWT (HttpOnly cookie), bcrypt.js | Cloudinary, multer | Postman, Git/GitHub

## Architecture
```
React (Vite)  --Axios (cookie)-->  Express REST API  --Mongoose-->  MongoDB Atlas
                                        |
                                        +--> Cloudinary (images)
```
Backend follows MVC: `routes -> middleware (protect, authorize) -> controllers -> models`.

## Database (9 collections)
- **User** 1-1 **ProviderProfile** (only for providers); **User** 1-1 **Availability** (provider)
- **Category** 1-N **Service**; **User(provider)** 1-N **Service**
- **Booking** links customer (User), provider (User), Service and Category
- **Review** 1-1 **Booking** (unique bookingId); **Complaint** N-1 **Booking**
- **Notification** N-1 **User**

## Booking flow
- **Fixed:** PENDING -> ACCEPTED (provider) -> IN_PROGRESS -> COMPLETED (OTP)
- **Quote:** PENDING -> QUOTE_SENT -> CONFIRMED (customer accepts) -> IN_PROGRESS -> COMPLETED (OTP)
- Rejected or cancelled at allowed points. Completed can only happen through OTP verification.

## API summary
| Module | Endpoints | Access |
|---|---|---|
| Auth | POST register, login, logout; GET me | Public / logged in |
| Users | GET, PUT /users/profile; POST /users/profile/image | Logged in |
| Categories | GET /categories, /:id; POST, PUT, DELETE, POST /:id/image | Public / Admin |
| Services | GET /services, /:id; GET /mine; POST, PUT, DELETE, POST /:id/image | Public / Provider |
| Providers | GET /providers, /:id, /:id/reviews; GET, POST, PUT /profile; PUT /availability; GET /dashboard | Public / Provider |
| Bookings | POST; GET my-bookings, provider-bookings, my-stats, /:id; PUT /:id/status; POST /:id/quote, accept-quote, generate-otp, verify-completion | Customer / Provider |
| Reviews | POST /reviews; GET /reviews/mine | Customer |
| Complaints | POST; GET my-complaints | Customer |
| Notifications | GET; PUT /:id/read, /read-all | Logged in |
| Admin | GET dashboard, reports, users, providers, bookings, services, complaints, reviews; PUT users/:id/status, providers/:id/verification, services/:id/status, complaints/:id | Admin |

Import `postman/ServiceLink.postman_collection.json` to try them.

## Installation
```bash
# backend
cd server
npm install
cp .env.example .env     # then fill the values
npm run seed             # creates the admin
npm run seed:demo        # optional demo providers and services (password Demo@123)
npm run dev

# frontend (new terminal)
cd client
npm install
npm run dev              # http://localhost:5173
```

## Environment variables (`server/.env`)
```
PORT=5000
MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/servicelink
JWT_SECRET=a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ADMIN_EMAIL=admin@servicelink.com
ADMIN_PASSWORD=change_me
```
Frontend (only when deployed): `VITE_API_URL=https://your-backend.onrender.com`

## Security
bcrypt hashing, JWT in HttpOnly cookie, role middleware, ownership checks on every booking action, prices and roles never trusted from the client, OTP stored hashed, admin created only by seed script, regex input escaped, upload size and type limits.

## Future scope
Healthcare, elderly care and veterinary categories (with document verification and privacy controls), online payments, chat, rate limiting, email/SMS notifications, map-based search, automated tests.

## Screenshots
Add screenshots of Home, Services, Booking details, Dashboards here.
