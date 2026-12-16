# Database Design — NARULACARS

The application uses **MongoDB** with **Mongoose** schemas across four collections.

---

## 1. Collections & Relationships

- `users` (`User`): Stores owner, manager, and staff accounts.
  - Referenced by `cars.createdBy`, `cars.updatedBy`, and `enquiries.assignedTo`.
- `cars` (`Car`): Stores vehicle inventory, pricing, specifications, RTO details, and Cloudinary image references.
  - Referenced by `enquiries.carId`.
- `enquiries` (`Enquiry`): Stores customer enquiries from the public website or walk-in entries by staff.
- `businesssettings` (`BusinessSetting`): Singleton document storing dealership profile, contact details, logo path, and RTO service options.

---

## 2. Schemas

### A. `users`
| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `email` | String | Required, unique, lowercase |
| `password` | String | Required, bcrypt-hashed (`select: false`) |
| `role` | String | Enum: `owner`, `manager`, `staff` |
| `phone` | String | Optional |
| `isActive` | Boolean | Default `true` |
| `createdAt`, `updatedAt` | Date | Auto timestamps |

### B. `cars`
| Field | Type | Notes |
|---|---|---|
| `brand`, `model`, `variant` | String | Required |
| `manufacturingYear` | Number | Required, indexed |
| `registrationYear` | Number | Optional |
| `price` | Number | Required, indexed |
| `originalPrice` | Number | Optional reference price |
| `fuelType` | String | `Petrol`, `Diesel`, `CNG`, `Electric`, `Hybrid` |
| `transmission` | String | `Manual`, `Automatic` |
| `kilometersDriven` | Number | Required |
| `color`, `ownership` | String | Required |
| `registrationNumber` | String | Private (`select: false`, visible only to owner/manager) |
| `rtoCode`, `rtoCity`, `rtoState` | String | Public RTO code/location |
| `rtoTransferAvailable` | Boolean | Default `true` |
| `rtoTransferStatus` | String | `included`, `extra_charges`, `noc_ready`, `pending` |
| `rtoChargesEstimate` | Number | Optional estimated fee |
| `description` | String | Vehicle overview |
| `features` | [String] | Feature list |
| `images` | `[{ url, publicId }]` | Cloudinary / upload image refs |
| `status` | String | `available`, `sold`, `reserved` |
| `createdBy`, `updatedBy` | ObjectId (`User`) | Audit references |
| `createdAt`, `updatedAt` | Date | Auto timestamps |

**Indexes**: `brand`, `manufacturingYear`, `price`, `fuelType`, `transmission`, `rtoCode`, `status`, and text index on `(brand, model, variant, rtoCode, rtoCity)`.

### C. `enquiries`
| Field | Type | Notes |
|---|---|---|
| `customerName` | String | Required |
| `phone` | String | Required |
| `email` | String | Optional |
| `carId` | ObjectId (`Car`) | Optional vehicle reference |
| `message` | String | Enquiry message |
| `status` | String | `New`, `Contacted`, `Follow-up Required`, `Completed` |
| `assignedTo` | ObjectId (`User`) | Assigned employee |
| `internalNotes` | String | Internal staff/owner notes |
| `createdAt`, `updatedAt` | Date | Auto timestamps |

### D. `businesssettings`
| Field | Type | Notes |
|---|---|---|
| `businessName`, `logo` | String | Default `NARULACARS`, `/narula-cars-logo.png` |
| `phone`, `whatsapp`, `email`, `address` | String | Showroom contact info |
| `description` | String | About text |
| `rtoSettings` | Object | `{ rtoAssistanceEnabled, supportedStates, standardRtoFeeNote, nocAssistance }` |
| `socialLinks` | Object | `{ instagram, facebook, youtube }` |
| `updatedAt`, `createdAt` | Date | Auto timestamps |

---

## 3. Example Car Document

```json
{
  "brand": "Hyundai",
  "model": "Creta",
  "variant": "SX (O) 1.5 Turbo",
  "manufacturingYear": 2022,
  "registrationYear": 2022,
  "price": 1485000,
  "originalPrice": 1850000,
  "fuelType": "Petrol",
  "transmission": "Automatic",
  "kilometersDriven": 24500,
  "color": "Polar White",
  "ownership": "1st Owner",
  "rtoCode": "DL-01",
  "rtoCity": "New Delhi",
  "rtoState": "Delhi",
  "rtoTransferAvailable": true,
  "rtoTransferStatus": "included",
  "rtoChargesEstimate": 0,
  "features": ["Sunroof", "Reverse Camera", "6 Airbags"],
  "images": [{ "url": "https://res.cloudinary.com/.../creta.jpg", "publicId": "narulacars/cars/creta1" }],
  "status": "available"
}
```
