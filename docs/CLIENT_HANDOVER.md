# Client Handover Guide — NARULA CARS

**Business**: NARULA CARS (Karol Bagh, New Delhi)  
**Address**: outside street no 22 corner, near Ajmal khan park, Block A, Karol Bagh, New Delhi, Delhi, 110005 (`M52X+28 New Delhi, Delhi`)  
**Phone / WhatsApp**: `+91 88603 07854`  
**Opening Hours**: Tuesday–Sunday, 10:00 AM – 8:00 PM (Monday Closed)  

---

## 1. Website & Admin URLs

| Environment | Customer Website | Owner & Staff Portal |
|---|---|---|
| **Local Development** | `http://localhost:5173/` | `http://localhost:5173/owner` |
| **Production (After Deployment)** | `https://<your-domain>` | `https://<your-domain>/owner` |

> **Important**: Never share passwords in plain text over email or chat documents. Change the initial owner password after first login or store credentials in a password manager.

---

## 2. Owner Account & 5-Partner Access Rules

- **First-Time Setup (Developer Only)**: Configured via `OWNER_NAME`, `OWNER_EMAIL`, and `OWNER_PASSWORD` in `backend/.env` and initialized via `npm run setup:owner`.
- **5-Partner Limit**:
  - Up to **5 Owner (Partner) accounts** can exist at once.
  - Up to **5 simultaneous Owner login sessions** can stay signed in at once.
  - Under **Employees** (`/owner/employees`), any owner can view active partner sessions and click **Sign Out Session** on an unused device to free a login slot.
- **Staff & Manager Accounts**: Owners can create `manager` or `staff` accounts from `/owner/employees` and deactivate access anytime.

---

## 3. Day-to-Day Owner Operations (No Developer Needed)

1. **Add a Car (`/owner/cars/new`)**:
   - Fill in Basic Info, Pricing (including **Price Negotiable** and **EMI / Bank Finance**), Vehicle Details, Condition/Insurance/Warranty, RTO Details, Quick Features, and upload multiple photos.
   - Click **Save Car** — it publishes to the public `/cars` page immediately.
2. **Edit Car, Price, or Specifications (`/owner/inventory` → Edit)**:
   - Use **Update Price** or **Make Negotiable / Set Fixed** directly from the list, or click **Edit** to update full specs, RTO info, or photos.
3. **Upload, Reorder Cover, Replace & Delete Photos**:
   - Select multiple photos in Add/Edit Car (auto-compressed to WebP in the browser).
   - Click **Make Cover** to set the primary card photo, or click **`X`** to remove a photo (automatically cleaned up from storage when saved).
4. **Mark a Car as Sold or Reserved (`/owner/inventory`)**:
   - Click **Mark as Sold** or **Reserve**. Sold/reserved vehicles are immediately removed from the public Available Cars catalog.
5. **Delete a Car (`/owner/inventory` → Delete)**:
   - Only `owner` accounts can permanently delete a car listing (and its stored photos).
6. **Manage RTO Records (`/owner/rto`)**:
   - View private registration numbers, RTO codes, and update each vehicle's RTO transfer status (`Included`, `NOC Ready`, `Extra Charges`, `Processing`).
7. **Manage Customer Enquiries (`/owner/enquiries`)**:
   - Filter by status (`New`, `Contacted`, `Follow-up Required`, `Completed`), assign follow-ups to staff, save internal notes, or click **Call** / **WhatsApp**.
8. **Update Showroom Details (`/owner/settings`)**:
   - Update phone, WhatsApp, address, Plus Code, Google Maps Directions URL, opening hours, services summary, or RTO notes anytime.

---

## 4. Photo Storage (MongoDB Atlas + Optional Cloudinary CDN)

- **Current Active Storage (Free MongoDB Atlas)**: Uploaded car photos are compressed in the browser and stored in the `uploadedimages` collection in MongoDB Atlas (`narulamotors.mxbmgj8.mongodb.net/narulacars`), served via `/api/uploads/file/:id`. Free M0 tier provides **512 MB** (~2,000+ compressed car photos).
- **Optional Cloudinary CDN Upgrade ($0 Free Tier)**:
  - Create a free account at `cloudinary.com` (25 monthly credits free).
  - Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to your backend host environment variables and restart the backend. All new uploads automatically use Cloudinary CDN.

---

## 5. Database Backup & Recovery

### Automated Backup Command
Run from `car-reselling-app/backend`:
```bash
npm run backup
```
Creates a timestamped JSON snapshot of `cars`, `enquiries`, `businesssettings`, and `users-metadata` under `backend/backups/`.

### Full MongoDB Atlas Backup & Restore (`mongodump` / `mongorestore`)
```bash
# Export backup
mongodump --uri="<YOUR_MONGODB_URI>" --out=./atlas-backup

# Restore from backup
mongorestore --uri="<YOUR_MONGODB_URI>" --drop ./atlas-backup/narulacars
```
*(In MongoDB Atlas paid tiers M2+, automated continuous cloud snapshots are also available in the Atlas Backup tab.)*

---

## 6. Hosting, Account Ownership & Recurring Costs

| Service | Purpose | Free Tier Limits | Ownership Checklist |
|---|---|---|---|
| **MongoDB Atlas** | Primary Database + Photo Store | Free M0: 512 MB storage | Client owns Atlas Organization & Cluster |
| **Vercel** | Frontend Hosting (HTTPS + CDN) | Free Hobby: 100 GB bandwidth/mo | Client owns Vercel Team / Project |
| **Render** | Backend Node.js API Hosting | Free Tier (sleeps after 15m idle; Starter $7/mo for zero cold-start) | Client owns Render Account & Web Service |
| **Cloudinary** *(Optional)* | Image CDN | Free: 25 credits/mo | Client owns Cloudinary Account |
| **GitHub** | Source Code Repository | Free | Transfer repo ownership to client |
| **Google Search Console & GA4** | SEO Indexing & Traffic Analytics | Free | Verify client domain & grant Admin access |
| **Domain Registrar** | Custom `.com` / `.in` domain | ~$10–$15/year renewal | Client owns Registrar login & auto-renew |

---

## 7. Basic Troubleshooting & Rollback

- **Backend won't start / DB error**: Check `MONGODB_URI` in backend env vars and ensure MongoDB Atlas Network Access allows the host IP (`0.0.0.0/0` for Render). Verify health at `GET /api/health`.
- **Owner cannot log in (403 "Maximum limit of 5 active owner logins")**: Another partner device is logged in. Any currently logged-in owner can open `/owner/employees` → **Active Owner Sessions** and click **Sign Out Session** on an old device.
- **CORS error after deployment**: Confirm `CLIENT_URL` in Render matches the exact `https://` Vercel frontend URL (no trailing slash).
- **Rollback**: In **Vercel → Deployments** or **Render → Events/Deploys**, click **Promote / Redeploy** on the previous working commit/build.
