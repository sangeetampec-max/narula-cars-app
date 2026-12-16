# REST API Documentation — NARULACARS

Base URL: `/api`

Authenticated endpoints use the HTTP-only `narulacars_token` cookie (with `X-Requested-With: XMLHttpRequest` on state-changing requests) or `Authorization: Bearer <token>`.

---

## 1. Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate owner/manager/staff and set cookie |
| `GET` | `/api/auth/me` | Authenticated | Get currently logged-in user |
| `POST` | `/api/auth/logout` | Authenticated | Clear session cookie |

**Login Request**:
```json
{ "email": "owner@narulacars.com", "password": "NarulaOwner@2026" }
```

---

## 2. Cars

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/cars` | Public / Auth | List cars (default `limit=25`; filters: `search`, `brand`, `minPrice`, `maxPrice`, `year`, `fuelType`, `transmission`, `rtoCode`, `rtoTransferStatus`, `sort`, `page`) |
| `GET` | `/api/cars/:id` | Public / Auth | Single car details (`registrationNumber` hidden from public) |
| `POST` | `/api/cars` | `owner`, `manager` | Create new car listing |
| `PUT` | `/api/cars/:id` | `owner`, `manager` | Update car details, price, status, or RTO fields |
| `DELETE` | `/api/cars/:id` | `owner` only | Delete car and its uploaded photos |

---

## 3. Enquiries

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/enquiries` | Public / Auth | Submit customer enquiry |
| `GET` | `/api/enquiries` | `owner`, `manager`, `staff` | List enquiries (staff sees assigned/unassigned only) |
| `GET` | `/api/enquiries/:id` | `owner`, `manager`, `staff` | View single enquiry |
| `PUT` | `/api/enquiries/:id` | `owner`, `manager`, `staff` | Update status/notes (owner/manager can also assign `assignedTo`) |
| `DELETE` | `/api/enquiries/:id` | `owner`, `manager` | Delete enquiry |

---

## 4. Employees (`Users`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/users` | `owner` only | List all employees |
| `GET` | `/api/users/assignable` | `owner`, `manager` | Active staff list for enquiry assignment |
| `POST` | `/api/users` | `owner` only | Create employee account |
| `PUT` | `/api/users/:id` | `owner` only | Update role, details, or `isActive` status |
| `DELETE` | `/api/users/:id` | `owner` only | Delete employee |

---

## 5. Dashboard, Settings & Image Uploads

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/stats` | `owner`, `manager`, `staff` | Inventory, RTO, and enquiry counts + recent activity |
| `GET` | `/api/settings` | Public | Dealership settings & RTO options |
| `PUT` | `/api/settings` | `owner` only | Update dealership profile & RTO settings |
| `POST` | `/api/uploads` | `owner`, `manager` | Upload up to 10 images (`multipart/form-data`, field `images`) |
| `DELETE` | `/api/uploads/:publicId` | `owner`, `manager` | Remove uploaded image |

---

## 6. Standard Error Response

```json
{
  "success": false,
  "message": "Human-readable error description"
}
```
HTTP codes: `400` Validation error, `401` Unauthenticated, `403` Insufficient role permission, `404` Not found, `409` Duplicate email, `429` Too many login/enquiry attempts.
