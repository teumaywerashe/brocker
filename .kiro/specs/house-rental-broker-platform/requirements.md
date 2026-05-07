# Requirements Document

## Introduction

The House Rental Broker Platform is a full-stack web application that connects house owners with renters. Owners can post, manage, and update the availability of house listings. Renters can browse, search, filter, and contact owners directly. The system is built on Next.js (TypeScript) for the frontend, Node.js + Express for the backend, and MongoDB Atlas as the database.

## Glossary

- **Platform**: The House Rental Broker Platform as a whole system
- **Owner**: A registered user with the "owner" role who can create and manage house listings
- **Renter**: A registered user or guest with the "renter" role who can browse listings and contact owners
- **Listing**: A house entry created by an Owner containing all property details
- **Auth_Service**: The backend service responsible for user registration, login, and JWT issuance
- **Listing_Service**: The backend service responsible for creating, reading, updating, and deleting house listings
- **Contact_Service**: The backend service responsible for storing and retrieving renter inquiries
- **Search_Service**: The backend component responsible for filtering and paginating listings
- **JWT**: JSON Web Token used for stateless authentication
- **API**: The Express-based REST API backend
- **Frontend**: The Next.js (App Router, TypeScript) web application
- **Status**: The availability state of a Listing — either "available" or "rented"

---

## Requirements

### Requirement 1: User Registration

**User Story:** As a new user, I want to register an account with a role, so that I can access features appropriate to my role as an Owner or Renter.

#### Acceptance Criteria

1. WHEN a registration request is submitted with a valid name, email, password, and role (owner or renter), THE Auth_Service SHALL create a new user record and return a JWT.
2. WHEN a registration request is submitted with an email that already exists, THE Auth_Service SHALL return a 409 Conflict error with a descriptive message.
3. WHEN a registration request is submitted with a missing required field, THE Auth_Service SHALL return a 400 Bad Request error identifying the missing field.
4. THE Auth_Service SHALL hash all passwords using bcrypt before storing them in the database.
5. THE Auth_Service SHALL assign the role field to exactly one of the values: "owner" or "renter".

---

### Requirement 2: User Login

**User Story:** As a registered user, I want to log in with my credentials, so that I can access my account and role-specific features.

#### Acceptance Criteria

1. WHEN a login request is submitted with a valid email and correct password, THE Auth_Service SHALL return a signed JWT containing the user's id and role.
2. WHEN a login request is submitted with an unrecognised email or incorrect password, THE Auth_Service SHALL return a 401 Unauthorized error.
3. WHEN a request is made to GET /api/auth/me with a valid JWT in the Authorization header, THE Auth_Service SHALL return the authenticated user's profile (excluding the password field).
4. WHEN a request is made to a protected endpoint without a JWT, THE API SHALL return a 401 Unauthorized error.
5. WHEN a request is made to an owner-only endpoint by a user with the "renter" role, THE API SHALL return a 403 Forbidden error.

---

### Requirement 3: House Listing Creation

**User Story:** As an Owner, I want to create a house listing with full property details, so that Renters can discover and contact me about my property.

#### Acceptance Criteria

1. WHEN an authenticated Owner submits a valid listing creation request, THE Listing_Service SHALL persist a new Listing containing: title, description, price, locationName, latitude, longitude, size, images array, ownerId, status ("available"), and createdAt timestamp.
2. WHEN a listing creation request is missing any required field (title, description, price, locationName, latitude, longitude, size), THE Listing_Service SHALL return a 400 Bad Request error identifying the missing field.
3. WHEN a listing creation request is submitted by a user with the "renter" role, THE API SHALL return a 403 Forbidden error.
4. THE Listing_Service SHALL accept one or more image URLs in the images array for each Listing.
5. THE Listing_Service SHALL set the default Status of a newly created Listing to "available".

---

### Requirement 4: House Listing Retrieval and Search

**User Story:** As a Renter, I want to browse, search, and filter house listings, so that I can find properties that match my needs.

#### Acceptance Criteria

1. WHEN a GET /api/houses request is received, THE Listing_Service SHALL return a paginated list of Listings with support for page and pageSize query parameters.
2. WHEN a GET /api/houses request includes a priceMin and/or priceMax query parameter, THE Search_Service SHALL return only Listings whose price falls within the specified range.
3. WHEN a GET /api/houses request includes a location query parameter, THE Search_Service SHALL return only Listings whose locationName contains the provided value (case-insensitive).
4. WHEN a GET /api/houses request includes a size query parameter, THE Search_Service SHALL return only Listings whose size matches the provided value.
5. WHEN a GET /api/houses request includes a status query parameter, THE Search_Service SHALL return only Listings matching the specified status.
6. WHEN a GET /api/houses request includes a keyword query parameter, THE Search_Service SHALL return only Listings whose title or description contains the keyword (case-insensitive).
7. WHEN a GET /api/houses request includes a sortBy query parameter of "price" or "newest", THE Search_Service SHALL return Listings sorted by price (ascending) or by createdAt (descending) respectively.
8. WHEN a GET /api/houses/:id request is received with a valid Listing id, THE Listing_Service SHALL return the full Listing document including owner contact information.
9. WHEN a GET /api/houses/:id request is received with a non-existent id, THE Listing_Service SHALL return a 404 Not Found error.

---

### Requirement 5: House Listing Management (Owner)

**User Story:** As an Owner, I want to edit and delete my own listings, so that I can keep my property information accurate and remove listings I no longer need.

#### Acceptance Criteria

1. WHEN an authenticated Owner submits a PUT /api/houses/:id request for a Listing they own, THE Listing_Service SHALL update the Listing fields provided and set updatedAt to the current timestamp.
2. WHEN an authenticated Owner submits a PUT /api/houses/:id request for a Listing owned by a different Owner, THE Listing_Service SHALL return a 403 Forbidden error.
3. WHEN an authenticated Owner submits a DELETE /api/houses/:id request for a Listing they own, THE Listing_Service SHALL permanently remove the Listing from the database.
4. WHEN an authenticated Owner submits a DELETE /api/houses/:id request for a Listing owned by a different Owner, THE Listing_Service SHALL return a 403 Forbidden error.
5. WHEN a PUT or DELETE request targets a non-existent Listing id, THE Listing_Service SHALL return a 404 Not Found error.

---

### Requirement 6: House Status Management

**User Story:** As an Owner, I want to mark a listing as Available or Rented, so that Renters can see the current availability of my property.

#### Acceptance Criteria

1. WHEN an authenticated Owner submits a PATCH /api/houses/:id/status request with a valid status value ("available" or "rented"), THE Listing_Service SHALL update the Listing's status field and set updatedAt to the current timestamp.
2. WHEN a PATCH /api/houses/:id/status request is submitted with an invalid status value, THE Listing_Service SHALL return a 400 Bad Request error.
3. WHEN a PATCH /api/houses/:id/status request is submitted by a user who does not own the Listing, THE Listing_Service SHALL return a 403 Forbidden error.
4. WHILE a Listing has status "rented", THE Frontend SHALL display a clearly visible "Rented" badge on the listing card and detail page.

---

### Requirement 7: Renter Contact System

**User Story:** As a Renter, I want to contact a house owner via a contact form, so that I can inquire about a property without leaving the platform.

#### Acceptance Criteria

1. WHEN a POST /api/contact request is submitted with a valid houseId, senderName, message, and contactInfo, THE Contact_Service SHALL persist the inquiry and return a 201 Created response.
2. WHEN a POST /api/contact request is submitted with a missing required field, THE Contact_Service SHALL return a 400 Bad Request error identifying the missing field.
3. WHEN an authenticated Owner submits a GET /api/contact/:houseId request for a Listing they own, THE Contact_Service SHALL return all inquiries associated with that Listing.
4. WHEN an authenticated Owner submits a GET /api/contact/:houseId request for a Listing owned by a different Owner, THE Contact_Service SHALL return a 403 Forbidden error.
5. THE Frontend SHALL display the Owner's phone number on the Listing detail page WHERE the Owner has provided a phone number.

---

### Requirement 8: Map Integration

**User Story:** As a Renter, I want to see a map preview of a property's location, so that I can evaluate the property's position before contacting the owner.

#### Acceptance Criteria

1. WHEN a Renter views a Listing detail page, THE Frontend SHALL render a Google Maps embed using the Listing's latitude and longitude coordinates.
2. WHEN a Listing is created without valid latitude and longitude values, THE Listing_Service SHALL return a 400 Bad Request error.
3. THE Frontend SHALL read the Google Maps API key exclusively from the NEXT_PUBLIC_GOOGLE_MAPS_KEY environment variable.

---

### Requirement 9: Frontend Pages and Navigation

**User Story:** As a user, I want a complete set of pages for browsing, managing, and interacting with listings, so that I can accomplish all platform tasks through the web interface.

#### Acceptance Criteria

1. THE Frontend SHALL provide a Home page that displays a paginated list of Listing cards with a filter interface (price range, location, size, status, keyword, sort order).
2. THE Frontend SHALL provide a Login page and a Register page with form validation that displays field-level error messages.
3. THE Frontend SHALL provide a Listing detail page that shows all Listing fields, the map preview, owner contact information, and the contact form.
4. THE Frontend SHALL provide an Add Listing page and an Edit Listing page accessible only to authenticated Owners.
5. THE Frontend SHALL provide an Owner Dashboard page that lists all Listings owned by the authenticated Owner with options to edit, delete, or update the status of each Listing.
6. THE Frontend SHALL provide a Profile page displaying the authenticated user's name, email, role, and phone number.
7. WHEN an unauthenticated user attempts to access an owner-only page, THE Frontend SHALL redirect the user to the Login page.
8. THE Frontend SHALL be responsive and render correctly on both mobile and desktop viewports.

---

### Requirement 10: Security and Input Validation

**User Story:** As a platform operator, I want all inputs validated and communications secured, so that the platform is protected against common vulnerabilities.

#### Acceptance Criteria

1. THE API SHALL enable CORS restricted to the origin specified by the frontend environment configuration.
2. THE Auth_Service SHALL sign JWTs using a secret read exclusively from the JWT_SECRET environment variable.
3. THE API SHALL validate and sanitize all user-supplied input fields before processing or persisting data.
4. THE Auth_Service SHALL store passwords exclusively as bcrypt hashes and SHALL never return the password field in any API response.
5. THE Frontend SHALL store the JWT in a secure, httpOnly cookie or in memory, and SHALL NOT store it in localStorage.

---

### Requirement 11: Environment Configuration

**User Story:** As a developer, I want all sensitive configuration values managed through environment variables, so that secrets are not hardcoded in the codebase.

#### Acceptance Criteria

1. THE API SHALL read the MongoDB connection string exclusively from the MONGO_URI environment variable.
2. THE API SHALL read the server port exclusively from the PORT environment variable.
3. THE Frontend SHALL read the backend API base URL exclusively from the NEXT_PUBLIC_API_URL environment variable.
4. IF a required environment variable is absent at startup, THEN THE API SHALL log a descriptive error message and exit with a non-zero status code.
