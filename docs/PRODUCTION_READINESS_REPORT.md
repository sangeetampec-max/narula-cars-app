# Production Readiness Report — NARULA CARS

**Date**: 2026-12-13  
**Project**: `car-reselling-app` (MERN Stack)  
**Launch Recommendation**: **READY AFTER MINOR CONFIGURATION** *(Ready for production deployment once you add your production `CLIENT_URL`/`VITE_API_URL`, Google Search Console/GA4 IDs, and optional Cloudinary credentials on Vercel/Render; never deploy with `NODE_ENV=development`.)*

---

## 1. Overall Project Audit & Issues Classified

| Severity | Issue Identified | Resolution Status |
|---|---|---|
| **HIGH** | Invalid file upload (`.txt`) returned HTTP `500` instead of `400` because Multer `fileFilter` threw plain `Error` instead of `AppError` | **FIXED** in `backend/middleware/uploadMiddleware.js` |
| **HIGH** | Pre-session JWT tokens without `jti` bypassed the MongoDB `Session` revocation/5-owner-login check | **FIXED** in `backend/middleware/authMiddleware.js` |
| **MEDIUM** | Placeholder business phone (`+91 98110 45678`), placeholder address, and missing Google Maps Directions option | **FIXED** across `BusinessSetting.js`, `SettingsContext.jsx`, `Footer.jsx`, `ContactPage.jsx`, `HomePage.jsx`, `CarDetailsPage.jsx`, `SettingsPage.jsx`, and Atlas DB |
| **MEDIUM** | Replaced/removed car photos could remain orphaned in storage | **FIXED** in `backend/controllers/carController.js` (`updateCar` deletes removed `publicId`s only after DB save succeeds) |
| **MEDIUM** | React console warning for camelCase `fetchPriority` prop on `<img>` | **FIXED** (`fetchpriority="high"`) |
| **LOW** | Owner Portal routes kept `/owner/login` page title after SPA transition | **FIXED** (`<SEO title="Owner Portal" noindex />` in `AdminLayout.jsx`) |
| **LOW** | Remaining manual config: Production hosting (`Vercel`/`Render`), custom domain DNS, optional `CLOUDINARY_*` keys, and Google Search Console / GA4 IDs | **DOCUMENTED** in `CLIENT_HANDOVER.md` & `.env.example` |

---

## 2. Verification & Test Evidence

- **MongoDB Atlas Connectivity & Persistence**:
  - Connected to `narulamotors.mxbmgj8.mongodb.net/narulacars`.
  - Seeded 25 vehicles with SEO slugs and real local model images (`/cars/*.jpg`), initialized `owner@narulacars.com`, and refreshed `BusinessSetting` with `+91 88603 07854`, Karol Bagh address, Plus Code `M52X+28 New Delhi, Delhi`, opening hours, services, and Google Maps Directions URL.
  - Verified JSON backup export (`npm run backup` → 25 cars, 1 user metadata exported).
- **Backend Automated QA (`npm test` via `verifyAllWorkflows.js`)**:
  - `GET /api/health` (`200`, `database: 'connected'`)
  - `GET /sitemap.xml` & `GET /robots.txt` (`200`)
  - `GET /api/cars` & `GET /api/cars/:slug` (25 cars, brand/price/RTO filters, private `registrationNumber` omitted)
  - Auth & Security: invalid login (`401`), invalid JWT (`401`), expired JWT (`401`), NoSQL injection payload (`400`), unauthenticated admin endpoints (`401`), duplicate registration (`409`), staff RBAC (`403` on admin endpoints)
  - Uploads & Image Lifecycle: invalid `.txt` upload rejected (`400`), multi-image upload (`201`), image serving (`200`, `image/png`), image replacement cleanup (`404` on removed image)
  - 5-Owner Partner Limit: 6th owner creation rejected (`400`), 6th concurrent owner login rejected (`403`), re-login succeeds after 1 logout (`200`)
- **Frontend Production Build (`npm run build`)**:
  - Built cleanly with Vite (`3.00s`, split chunks: `index` `35.99 kB`, `CarsPage` `10.38 kB`, `CarDetailsPage` `10.98 kB`, `ContactPage` `6.53 kB`, `vendor-react`, `vendor-http`, `vendor-icons`).
- **Postman Collection**:
  - Created importable v2.1 collection at [`docs/NARULACARS.postman_collection.json`](file:///Users/rajyadav/Documents/react%20%28chaiaurcode%20%29/car-reselling-app/docs/NARULACARS.postman_collection.json) (Postman workspace sync not used because `POSTMAN_API_KEY` contains `-XXXX` placeholder and no Postman plugin account is connected).
- **Browser & Responsive Testing (`http://localhost:5173`)**:
  - Verified desktop (`1280x800`) and mobile (`390x844`) layouts, Customer flow (`/` → `/cars` filters → `/cars/:slug` enquiry submission), Owner flow (`/owner/login` → `/owner/dashboard` → `/owner/inventory` → `/owner/cars/new` → `/owner/rto` → `/owner/enquiries` → `/owner/employees` → `/owner/settings`), SEO tags, JSON-LD blocks, and `0` console errors.

---

## 3. Required Environment Variables Before Going Live

- **Backend (Render)**: `PORT`, `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (new strong random string), `JWT_EXPIRES_IN=7d`, `CLIENT_URL`, `SITE_URL`, `OWNER_NAME`, `OWNER_EMAIL`, `OWNER_PASSWORD`, optional `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`.
- **Frontend (Vercel)**: `VITE_API_URL`, `VITE_SITE_URL`, optional `VITE_GA_MEASUREMENT_ID`, optional `VITE_GTM_ID`.
