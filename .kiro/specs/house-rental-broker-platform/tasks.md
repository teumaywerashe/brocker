# Implementation Plan: House Rental Broker Platform

## Overview

Full-stack implementation using Next.js (App Router, TypeScript) for the frontend, Node.js + Express for the backend API, and MongoDB Atlas as the database. Tasks are ordered to build foundational layers first (auth, data models, API routes) before wiring up the frontend pages.

## Tasks

- [x] 1. Project scaffolding and environment setup
  - Create `backend/` directory with Express + TypeScript project structure (`src/`, `routes/`, `models/`, `middleware/`, `controllers/`)
  - Add `backend/package.json` with dependencies: express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv, zod
  - Add `backend/tsconfig.json` targeting Node 18+
  - Create `backend/.env.example` with `MONGO_URI`, `PORT`, `JWT_SECRET` placeholders
  - Add startup guard in `backend/src/index.ts` that logs a descriptive error and exits with code 1 if any required env var is absent
  - _Requirements: 11.1, 11.2, 11.4_

- [ ] 2. Database models
  - [~] 2.1 Create User Mongoose model (`backend/src/models/User.ts`)
    - Fields: name, email (unique), passwordHash, role (`"owner" | "renter"`), phone (optional), createdAt
    - _Requirements: 1.1, 1.4, 1.5_

  - [~] 2.2 Create Listing Mongoose model (`backend/src/models/Listing.ts`)
    - Fields: title, description, price, locationName, latitude, longitude, size, images (string[]), ownerId (ref User), status (`"available" | "rented"`), createdAt, updatedAt
    - _Requirements: 3.1, 3.5, 6.1_

  - [~] 2.3 Create Contact/Inquiry Mongoose model (`backend/src/models/Contact.ts`)
    - Fields: houseId (ref Listing), senderName, message, contactInfo, createdAt
    - _Requirements: 7.1_

- [ ] 3. Auth service — registration and login
  - [~] 3.1 Implement `POST /api/auth/register` route and controller
    - Validate required fields (name, email, password, role); return 400 with field name on missing field
    - Return 409 if email already exists
    - Hash password with bcrypt before saving
    - Return signed JWT on success
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [~] 3.2 Write property test for registration uniqueness constraint
    - **Property: Registering the same email twice always yields a 409 on the second attempt**
    - **Validates: Requirements 1.2**

  - [~] 3.3 Implement `POST /api/auth/login` route and controller
    - Return 401 for unrecognised email or wrong password
    - Return signed JWT (payload: userId, role) on success
    - _Requirements: 2.1, 2.2_

  - [~] 3.4 Implement `GET /api/auth/me` route
    - Require valid JWT in Authorization header; return 401 otherwise
    - Return user profile excluding passwordHash
    - _Requirements: 2.3, 2.4, 10.4_

  - [~] 3.5 Write unit tests for auth controllers
    - Test missing fields → 400, duplicate email → 409, bad credentials → 401, valid login → JWT
    - _Requirements: 1.2, 1.3, 2.1, 2.2_

- [ ] 4. Auth middleware
  - [~] 4.1 Create `authenticate` middleware (`backend/src/middleware/auth.ts`)
    - Verify JWT from Authorization header; attach `req.user` (id, role); return 401 if absent or invalid
    - _Requirements: 2.4, 10.2_

  - [~] 4.2 Create `requireRole` middleware factory
    - Accept allowed roles array; return 403 if `req.user.role` not in list
    - _Requirements: 2.5, 3.3_

- [ ] 5. Listing service — CRUD routes
  - [~] 5.1 Implement `POST /api/houses` route and controller
    - Require `authenticate` + `requireRole(["owner"])`
    - Validate all required fields including latitude/longitude; return 400 on missing/invalid
    - Set status to `"available"`, set ownerId from JWT, set createdAt
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 8.2_

  - [~] 5.2 Implement `GET /api/houses` route with search and pagination
    - Support query params: page, pageSize, priceMin, priceMax, location (case-insensitive), size, status, keyword (title/description, case-insensitive), sortBy (`"price"` | `"newest"`)
    - Return paginated results
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

  - [~] 5.3 Write property tests for search filtering
    - **Property: A listing outside the price range never appears in filtered results**
    - **Property: Keyword search always returns listings whose title or description contains the keyword (case-insensitive)**
    - **Validates: Requirements 4.2, 4.6**

  - [~] 5.4 Implement `GET /api/houses/:id` route
    - Return full listing with owner contact info (name, phone); return 404 for unknown id
    - _Requirements: 4.8, 4.9_

  - [~] 5.5 Implement `PUT /api/houses/:id` route
    - Require `authenticate` + `requireRole(["owner"])`
    - Return 403 if ownerId ≠ req.user.id; return 404 for unknown id
    - Update provided fields and set updatedAt
    - _Requirements: 5.1, 5.2, 5.5_

  - [~] 5.6 Implement `DELETE /api/houses/:id` route
    - Require `authenticate` + `requireRole(["owner"])`
    - Return 403 if ownerId ≠ req.user.id; return 404 for unknown id
    - Permanently remove listing
    - _Requirements: 5.3, 5.4, 5.5_

  - [~] 5.7 Implement `PATCH /api/houses/:id/status` route
    - Require `authenticate` + `requireRole(["owner"])`
    - Validate status is `"available"` or `"rented"`; return 400 otherwise
    - Return 403 if not owner; return 404 for unknown id
    - Update status and updatedAt
    - _Requirements: 6.1, 6.2, 6.3_

  - [~] 5.8 Write unit tests for listing CRUD and status routes
    - Test ownership enforcement (403), missing fields (400), unknown id (404), valid update
    - _Requirements: 5.1–5.5, 6.1–6.3_

- [ ] 6. Contact service routes
  - [~] 6.1 Implement `POST /api/contact` route and controller
    - Validate houseId, senderName, message, contactInfo; return 400 on missing field
    - Persist inquiry; return 201
    - _Requirements: 7.1, 7.2_

  - [~] 6.2 Implement `GET /api/contact/:houseId` route
    - Require `authenticate` + `requireRole(["owner"])`
    - Verify requesting owner owns the listing; return 403 otherwise
    - Return all inquiries for that listing
    - _Requirements: 7.3, 7.4_

  - [~] 6.3 Write unit tests for contact routes
    - Test missing fields → 400, wrong owner → 403, valid submission → 201
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [~] 7. Security and CORS configuration
  - Configure CORS in `backend/src/index.ts` restricted to the origin from env config
  - Add input sanitization middleware (strip/escape unexpected fields) before route handlers
  - Confirm passwordHash is never included in any JSON response (use `.select("-passwordHash")` or response DTOs)
  - _Requirements: 10.1, 10.3, 10.4_

- [~] 8. Checkpoint — backend
  - Ensure all backend tests pass, ask the user if questions arise.

- [~] 9. Frontend environment and API client
  - Add `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_GOOGLE_MAPS_KEY` to `.env.local.example`
  - Create `lib/api.ts` — typed fetch wrapper that reads `NEXT_PUBLIC_API_URL` and attaches JWT from cookie/memory
  - Create `lib/auth.ts` — helpers for storing/reading JWT in an httpOnly cookie (via API route) or in-memory; never localStorage
  - _Requirements: 10.5, 11.3, 8.3_

- [ ] 10. Auth context and route protection
  - [~] 10.1 Create `context/AuthContext.tsx`
    - Provide `user`, `login()`, `logout()`, `register()` to the component tree
    - On mount, call `GET /api/auth/me` to rehydrate session
    - _Requirements: 2.3, 9.7_

  - [ ] 10.2 Create `middleware.ts` (Next.js middleware) for route protection
    - Redirect unauthenticated users to `/login` when accessing owner-only routes (`/listings/new`, `/listings/[id]/edit`, `/dashboard`)
    - _Requirements: 9.7_

- [ ] 11. Login and Register pages
  - [ ] 11.1 Create `app/login/page.tsx`
    - Form with email + password fields; field-level validation errors; call `POST /api/auth/login`; store JWT; redirect to home
    - _Requirements: 9.2_

  - [ ] 11.2 Create `app/register/page.tsx`
    - Form with name, email, password, role (select); field-level validation errors; call `POST /api/auth/register`; store JWT; redirect to home
    - _Requirements: 9.2_

- [ ] 12. Home page with listing cards and filters
  - [ ] 12.1 Create `app/page.tsx` (Home page)
    - Fetch `GET /api/houses` with current filter state; render paginated listing cards
    - _Requirements: 9.1_

  - [ ] 12.2 Create `components/FilterBar.tsx`
    - Inputs for priceMin, priceMax, location, size, status, keyword, sortBy
    - On change, update URL search params and re-fetch listings
    - _Requirements: 9.1, 4.1–4.7_

  - [ ] 12.3 Create `components/ListingCard.tsx`
    - Display title, price, location, size, status badge; show "Rented" badge when status is `"rented"`
    - _Requirements: 6.4, 9.1_

- [ ] 13. Listing detail page
  - [ ] 13.1 Create `app/listings/[id]/page.tsx`
    - Fetch `GET /api/houses/:id`; display all listing fields, owner phone (if present), "Rented" badge when applicable
    - _Requirements: 9.3, 7.5, 6.4_

  - [ ] 13.2 Create `components/MapEmbed.tsx`
    - Render Google Maps iframe using listing latitude/longitude and `NEXT_PUBLIC_GOOGLE_MAPS_KEY`
    - _Requirements: 8.1, 8.3_

  - [ ] 13.3 Create `components/ContactForm.tsx`
    - Fields: senderName, message, contactInfo; submit to `POST /api/contact`; show success/error feedback
    - _Requirements: 7.1, 7.2, 9.3_

- [ ] 14. Owner listing management pages
  - [ ] 14.1 Create `app/listings/new/page.tsx` (Add Listing)
    - Form with all required listing fields; submit to `POST /api/houses`; redirect to dashboard on success
    - _Requirements: 9.4, 3.1–3.5_

  - [ ] 14.2 Create `app/listings/[id]/edit/page.tsx` (Edit Listing)
    - Pre-populate form from `GET /api/houses/:id`; submit to `PUT /api/houses/:id`
    - _Requirements: 9.4, 5.1_

- [ ] 15. Owner Dashboard page
  - Create `app/dashboard/page.tsx`
  - Fetch owner's listings (filter by ownerId client-side or add `GET /api/houses?owner=me` backend param)
  - Render listing rows with Edit, Delete, and status toggle (PATCH) actions
  - _Requirements: 9.5, 5.1–5.5, 6.1–6.3_

- [ ] 16. Profile page
  - Create `app/profile/page.tsx`
  - Display authenticated user's name, email, role, and phone number from `GET /api/auth/me`
  - _Requirements: 9.6_

- [ ] 17. Responsive layout and navigation
  - Update `app/layout.tsx` with a responsive `<nav>` showing links appropriate to auth state and role
  - Ensure all pages render correctly on mobile and desktop viewports using Tailwind responsive utilities
  - _Requirements: 9.8_

- [ ] 18. Final checkpoint — full stack
  - Ensure all tests pass and all pages are reachable without runtime errors, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation before moving to the next layer
- Property tests validate universal correctness properties; unit tests validate specific examples and edge cases
- JWT must be stored in an httpOnly cookie or in-memory — never in localStorage (Requirement 10.5)
