# User Workflows — NARULACARS

## 1. Customer Browsing & Enquiry

```mermaid
flowchart TD
    A[Customer opens Home /] --> B[Searches by Brand or Price Range]
    B --> C[Navigates to Available Cars /cars]
    C --> D[Filters by Brand, Price, Year, Fuel, Transmission, RTO]
    D --> E[Clicks View Details /cars/:id]
    E --> F{Chooses Action}
    F -->|Enquire Now| G[Submits Enquiry Form -> POST /api/enquiries]
    F -->|Call Dealer| H[Opens Phone Dialer]
    F -->|WhatsApp Dealer| I[Opens Pre-filled WhatsApp Chat]
    G --> J[Saved in MongoDB -> Visible in Owner Dashboard]
```

## 2. Adding a Car & Uploading Photographs

```mermaid
flowchart TD
    A[Owner logs in at /owner/login] --> B[Opens /owner/cars/new]
    B --> C[Fills Basic Info, Pricing, Details, RTO Info]
    C --> D[Selects Multiple Photos]
    D --> E[POST /api/uploads -> Cloudinary / Storage]
    E --> F[Returns Image URLs & publicIds]
    F --> G[Owner clicks Save Car -> POST /api/cars]
    G --> H[Saved in MongoDB -> Live on /cars]
```

## 3. Editing a Car, Updating Price & Marking as Sold

```mermaid
flowchart TD
    A[Owner opens /owner/inventory] --> B{Action}
    B -->|Update Price| C[Edits Price -> PUT /api/cars/:id]
    B -->|Edit Full Details| D[Opens /owner/cars/:id/edit -> PUT /api/cars/:id]
    B -->|Mark as Sold| E[Clicks Mark as Sold -> status = sold]
    E --> F[Car immediately hidden from public /cars listings]
```

## 4. Deleting a Car

```mermaid
flowchart TD
    A[Owner opens /owner/inventory] --> B[Clicks Delete on a Car]
    B --> C[Confirms Deletion]
    C --> D[DELETE /api/cars/:id]
    D --> E[Backend checks role === owner]
    E --> F[Deletes Cloudinary Images + MongoDB Car Document]
```

## 5. Managing Enquiries, Employees & RTO

```mermaid
flowchart LR
    Enq[Owner/Staff opens /owner/enquiries] --> Status[Updates Status & Internal Notes]
    Enq --> Contact[Calls or WhatsApps Customer]
    Emp[Owner opens /owner/employees] --> CreateEmp[Creates Staff/Manager & Sets Active/Inactive]
    RTO[Owner opens /owner/rto] --> RtoUpdate[Updates Car RTO Transfer Status & NOC Readiness]
```
