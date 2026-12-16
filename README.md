# NARULACARS — Complete Car Reselling Business Management Software (MERN)

Full-stack MERN application for **NARULACARS** featuring a public SEO-optimized customer showroom (25+ cars per page with brand, price range, negotiable price, year, fuel, transmission, and RTO filters) and a private Owner & Staff Management Dashboard (`/owner` & `/owner/rto`).

## Folder Structure

```text
car-reselling-app/
├── frontend/          # React 18 + Vite + Tailwind CSS + Axios + React Router
│   ├── public/        # Logo, 25 real car photos, robots.txt
│   ├── vercel.json    # SPA rewrite & CDN Cache-Control + security headers
│   └── src/
├── backend/           # Node.js + Express + Mongoose + JWT + bcrypt + Multer + Cloudinary
├── docs/              # System architecture, DB design, API docs, workflows, client guide
└── README.md
```

---

## How SEO Works in This Project

1. **Dynamic Metadata (`frontend/src/components/SEO.jsx`)**:
   - Every public page (`/`, `/cars`, `/cars/:id`, `/about`, `/contact`) renders `<SEO />`, setting a unique `<title>`, `<meta name="description">`, `<meta name="keywords">`, `<link rel="canonical">`, Open Graph (`og:*`), Twitter Card (`twitter:*`), and `robots` (`index, follow` for public pages, `noindex, nofollow` for `/owner/login` and 404).
2. **Structured Data (Schema.org JSON-LD)**:
   - Homepage injects `AutoDealer` and `WebSite` (`SearchAction`) JSON-LD from live MongoDB `BusinessSetting` data.
   - Car detail pages inject `Product` (with real INR price, `InStock` / `OutOfStock` availability, `UsedCondition`) and `BreadcrumbList` JSON-LD.
   - About and Contact pages inject `Organization`, `LocalBusiness`, and `BreadcrumbList` JSON-LD.
3. **SEO-Friendly URLs & Sitemap**:
   - Every car generates a clean unique `slug` (e.g., `/cars/2022-hyundai-creta-sx-o-1-5-turbo-xxxxxx`). `GET /api/cars/:id` resolves both slugs and MongoDB ObjectIds cleanly.
   - `GET /sitemap.xml` dynamically lists static routes and all `available` vehicles with `<lastmod>` timestamps.
   - `GET /robots.txt` allows crawling of public pages while disallowing `/owner`, `/admin`, and `/api/`.
4. **Google Integration**:
   - **Search Console**: Add your verification meta tag in `frontend/index.html`.
   - **GA4 / GTM**: Set `VITE_GA_MEASUREMENT_ID` or `VITE_GTM_ID` in `frontend/.env`; `frontend/src/utils/analytics.js` loads scripts automatically and `ScrollToTop.jsx` tracks SPA route views.

---

## How Frontend Routing Works

- Defined in `frontend/src/App.jsx` using React Router DOM v7.
- **Route-Level Code Splitting**: Secondary pages (`CarsPage`, `CarDetailsPage`, `AboutPage`, `ContactPage`, `NotFoundPage`) and all 8 Owner Dashboard pages are lazy-loaded via `React.lazy` + `Suspense`, while `HomePage` loads eagerly for fast LCP.
- **Build Chunking (`frontend/vite.config.js`)**: Splits vendor libraries into `vendor-react`, `vendor-icons`, and `vendor-http`.
- **Guards & Resilience**:
  - `ProtectedRoute` enforces authentication and role checks (`owner`, `manager`, `staff`).
  - `RouteErrorBoundary` catches lazy-load or runtime errors gracefully.
  - `ScrollToTop` resets scroll position on route change.
  - `*` renders a real `NotFoundPage` (`404`, `noindex`).
  - `frontend/vercel.json` rewrites all paths to `/index.html` so refreshing nested routes works in production.

---

## How Backend API Routing Works

- `backend/server.js` configures `trust proxy`, `compression()`, `helmet()`, `cors()`, `cookieParser()`, and global NoSQL injection sanitization (`sanitizeMongoInput`).
- Modular separation across `routes/`, `controllers/`, `models/`, `middleware/`, `services/`, and `utils/`:
  - `/api/auth`: Login (rate-limited), current user, logout.
  - `/api/cars`: Public available inventory + authenticated owner/manager CRUD (supports both ObjectId and SEO slug).
  - `/api/enquiries`: Public enquiry creation (rate-limited) + staff/manager/owner management.
  - `/api/users`: Owner-only employee management.
  - `/api/dashboard/stats`: Role-scoped dashboard metrics.
  - `/api/settings`: Public dealership/RTO config + owner-only updates.
  - `/api/uploads`: Owner/manager multi-image upload (Cloudinary or local fallback).
  - `/sitemap.xml` & `/robots.txt`: Dynamic SEO endpoints via `seoRoutes.js`.

---

## How Caching Works

- **Server In-Memory TTL Cache (`backend/services/cacheService.js`)**:
  - Public `GET /api/cars` queries (30s TTL), distinct filter facets (120s TTL), `GET /api/settings` (60s TTL), and `/sitemap.xml` (300s TTL) are cached in memory and **automatically invalidated** whenever cars or settings are created, updated, or deleted.
- **HTTP Cache-Control Headers (`backend/middleware/securityMiddleware.js`)**:
  - Unauthenticated public `GET /api/cars` and `GET /api/settings` return `Cache-Control: public, max-age=..., stale-while-revalidate=...`.
  - Authenticated requests and all private routes (`/api/auth`, `/api/users`, `/api/enquiries`, `/api/dashboard`, `/api/uploads`) strictly emit `Cache-Control: no-store, private`.
- **Static & CDN Caching (`frontend/vercel.json`)**:
  - Hashed Vite `/assets/*` bundles use `public, max-age=31536000, immutable`.
  - Car images under `/cars/*` use `public, max-age=2592000, stale-while-revalidate=86400`.
  - Cloudinary image URLs automatically inject `f_auto,q_auto` for WebP/AVIF delivery.

---

## How to Add New SEO-Friendly Pages

1. Create your page component under `frontend/src/pages/` with proper semantic `<h1>`/`<h2>` hierarchy.
2. Render `<SEO title="..." description="..." canonicalPath="/your-path" structuredData={...} />` at the top of the page.
3. Add a lazy-loaded `<Route path="/your-path" element={<YourPage />} />` inside `PublicLayout` in `frontend/src/App.jsx`.
4. Add `/your-path` to `staticRoutes` in `backend/controllers/seoController.js` so it is included in `/sitemap.xml`.

---

## How to Monitor Website Performance

- **Core Web Vitals & Lighthouse**: Run Chrome DevTools → **Lighthouse** (Mobile & Desktop) on `/`, `/cars`, and `/cars/:slug` to monitor LCP (<= 2.5s), INP (<= 200ms), CLS (<= 0.1), and SEO score.
- **Google Search Console**: Submit `/sitemap.xml` and monitor indexing, canonical status, and Core Web Vitals reports.
- **Google Analytics 4**: Configure `VITE_GA_MEASUREMENT_ID` to monitor page views, traffic sources, and user engagement.

---

## Environment Variables & Deployment

### Backend (`backend/.env`)
- `PORT=5001`
- `NODE_ENV=production`
- `MONGODB_URI=<your MongoDB Atlas URI>`
- `JWT_SECRET=<long random secret>`
- `CLIENT_URL=https://your-frontend.vercel.app`
- `SITE_URL=https://your-frontend.vercel.app`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `OWNER_NAME`, `OWNER_EMAIL`, `OWNER_PASSWORD`

### Frontend (`frontend/.env`)
- `VITE_API_URL=https://your-backend.onrender.com/api`
- `VITE_SITE_URL=https://your-frontend.vercel.app`
- `VITE_GA_MEASUREMENT_ID=` *(optional GA4 ID)*
- `VITE_GTM_ID=` *(optional GTM ID)*

### Quick Local Run
```bash
cd "/Users/rajyadav/Documents/react (chaiaurcode )/car-reselling-app"
npm run dev
```
