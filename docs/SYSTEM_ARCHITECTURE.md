# System Architecture — NARULACARS

## 1. High-Level Three-Layer Architecture

NARULACARS follows a clean **Three-Layer MERN Architecture**:

1. **Presentation Layer (React + Vite + Tailwind CSS)**
   - **Customer Website**: Public showroom (`/`, `/cars`, `/cars/:id`, `/about`, `/contact`).
   - **Owner & Staff Dashboard**: Private management portal (`/owner`, `/owner/dashboard`, `/owner/inventory`, `/owner/cars/new`, `/owner/cars/:id/edit`, `/owner/rto`, `/owner/enquiries`, `/owner/employees`, `/owner/settings`, plus `/admin` redirects).
   - **Important Rule**: React never connects directly to MongoDB or holds Cloudinary API secrets. All operations communicate exclusively through the Express REST API via Axios (`withCredentials: true`).

2. **Application Layer (Node.js + Express.js)**
   - Handles HTTP routing, request validation, JWT cookie authentication, CSRF header checking, role-based authorization (`owner`, `manager`, `staff`), login rate limiting, image uploads via Multer + Cloudinary, and centralized error handling.

3. **Data Layer (MongoDB Atlas / Local MongoDB + Cloudinary)**
   - **MongoDB (Mongoose)**: Persists `users`, `cars`, `enquiries`, and `businesssettings`.
   - **Cloudinary**: Stores high-resolution vehicle photographs and returns CDN URLs and `publicId` values saved inside each car document. (If Cloudinary environment variables are not yet configured in local development, the image service safely falls back to local disk storage under `backend/uploads/`.)

---

## 2. Architecture Diagram

```mermaid
flowchart LR
    Customer["Customer Browser (Public Website)"] -->|HTTPS / REST API| Express["Express.js REST API (Application Layer)"]
    Owner["Owner & Staff Browser (/owner Dashboard)"] -->|HTTPS + HTTP-Only JWT Cookie| Express

    subgraph Frontend["Presentation Layer (React + Vite + Tailwind)"]
        Customer
        Owner
    end

    subgraph Backend["Application Layer (Node.js + Express)"]
        Express --> AuthMW["Auth & RBAC Middleware"]
        AuthMW --> Controllers["Controllers (Cars, Enquiries, Users, Settings, Uploads)"]
    end

    subgraph Data["Data & Media Layer"]
        Controllers -->|Mongoose ODM| MongoDB[("MongoDB Atlas / Local DB")]
        Controllers -->|Multer + Cloudinary SDK| Cloudinary["Cloudinary CDN (Car Photos)"]
    end
```

---

## 3. Authentication & Security Flow

1. User submits credentials on `/owner/login` (`POST /api/auth/login`).
2. `loginLimiter` protects against brute-force attempts (15 requests per 15 minutes).
3. Express verifies the password against the bcrypt hash in MongoDB and checks `user.isActive === true`.
4. Backend signs a JWT and stores it in an HTTP-only cookie (`narulacars_token`, `SameSite=Lax`, `Secure` in production).
5. On every state-changing cookie request (`POST`, `PUT`, `DELETE`), the backend enforces `X-Requested-With: XMLHttpRequest` for CSRF protection, verifies the JWT, and checks `authorizeRoles(...)`.
6. Public endpoints (`GET /api/cars`, `GET /api/cars/:id`) automatically strip `registrationNumber` and restrict listings to `status: "available"`.
