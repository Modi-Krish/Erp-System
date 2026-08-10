# Mini ERP + CRM Operations Portal

> A full-stack web application designed for a wholesale/distribution company to centralize customer CRM, product catalog, inventory tracking, and sales challan workflows with strict role-based access control and transactional stock safety.

---

## 🌟 Features

### 1. 🔐 Authentication & Role-Based Access Control
- JWT-based authentication with 24-hour expiration.
- Four distinct business roles:
  - **Admin:** Full access to all modules, system users, and operational controls.
  - **Sales:** Customer CRM management, creating & confirming sales challans.
  - **Warehouse:** Product catalog, inventory stock levels, manual Stock IN/OUT movements.
  - **Accounts:** Access to sales challans and accounting information.

### 2. 📊 Operations Dashboard
- Real-time KPI summary cards (Total Customers, Active Clients, Products in Catalog, Total Units in Stock, Low Stock Alerts, Draft & Confirmed Challans).
- Low Stock Warning Banner when products fall below minimum stock thresholds.
- Feeds for Recent Sales Challans and Recent Stock Movements.

### 3. 👥 Customer CRM Module
- Customer information tracking (Name, Mobile, Email, Business Name, optional GST, Address, Type, Status, Follow-up date, Notes).
- Customer Types: `Wholesale`, `Retail`, `Distributor`.
- Customer Statuses: `Lead`, `Active`, `Inactive`.
- Real-time search across name, business name, mobile, and email.

### 4. 📦 Product & Inventory Module
- Product catalog management (Product Name, SKU code, Category, Unit Price, Current Stock, Minimum Stock Alert, Warehouse Location).
- Automatic low-stock highlighting and filter alerts.
- Stock Movement Log tracking `Product`, `Quantity Changed`, `Movement Type (IN/OUT)`, `Reason`, `Created By User`, and `Timestamp`.

### 5. 📜 Sales Challan Workflow & Product Snapshots
- Auto-generated daily sequential challan numbers (`CH-YYYYMMDD-XXXX`).
- Multi-product row selection with running quantity calculations.
- **Draft Status:** Saved without modifying inventory. Can be edited.
- **Confirmed Status:** Executes a single PostgreSQL database transaction with `SELECT FOR UPDATE` row locks.
  - Validates `current_stock >= requested_quantity`.
  - **Insufficient Stock:** Returns a clean `400 INSUFFICIENT_STOCK` API error and rolls back the entire transaction.
  - **Success:** Deducts inventory and logs an explicit `OUT` stock movement.
- **Product Snapshot Data:** Challans freeze product details (`product_name_snapshot`, `sku_snapshot`, `unit_price_snapshot`) at creation time so historical challan data remains accurate even if product catalog prices change later.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Lucide React Icons, React Router v7, Axios.
- **Backend:** Node.js, Express.js, TypeScript, JWT (`jsonwebtoken`), `bcryptjs`, `pg` (node-postgres), Zod validation.
- **Database:** PostgreSQL (Hosted on Neon / Supabase).
- **Architecture:** Layered Architecture (`Routes` → `Controllers` → `Services` → `Database Pool`).

---

## 🔑 Test Credentials

The database comes seeded with demo accounts for each role (Password for all: `<role>123`):

| Role | Email | Password | Allowed Access |
|------|-------|----------|----------------|
| **Admin** | `admin@erp.com` | `admin123` | Full access to all modules |
| **Sales** | `sales@erp.com` | `sales123` | Dashboard, Customers (CRUD), Challans (CRUD), Products (View) |
| **Warehouse** | `warehouse@erp.com` | `warehouse123` | Dashboard, Products (CRUD), Inventory (CRUD), Customers (View) |
| **Accounts** | `accounts@erp.com` | `accounts123` | Dashboard, Customers (View), Challans (View), Products (View) |

---

## 💻 Local Development Setup

### Prerequisites
- **Node.js:** `v18.x` or higher
- **npm:** `v9.x` or higher
- **PostgreSQL Database:** Local instance or cloud database (Neon.tech / Supabase)

### 1. Clone & Environment Configuration

Create a `.env` file inside the `backend/` directory:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@ep-host.neon.tech/neondb?sslmode=require
JWT_SECRET=super-secret-key-change-in-production-min-32-chars
CORS_ORIGIN=http://localhost:5173
```

Create a `.env` file inside the `frontend/` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Backend Setup & Database Migration

```bash
cd backend
npm install

# Run database migrations
npm run migrate

# Seed initial admin, sales, warehouse & accounts test accounts
npm run seed

# Start backend server in development mode
npm run dev
```

The backend server will run on `http://localhost:5000`.

### 3. Frontend Setup

```bash
cd frontend
npm install

# Start Vite development server
npm run dev
```

The frontend portal will open at `http://localhost:5173`.

---

## 🚀 Deployment Instructions

### 1. Database Deployment (Neon / Supabase)
1. Create a PostgreSQL database on [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com).
2. Copy the Connection String URI.
3. Run `npm run migrate` and `npm run seed` against the production URI.

### 2. Backend Deployment (Render / Railway)
1. Create a new Web Service on [Render](https://render.com).
2. Connect your GitHub repository and set Root Directory to `backend`.
3. Set Build Command: `npm install && npm run build`
4. Set Start Command: `npm start`
5. Configure Environment Variables (`DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `CORS_ORIGIN=https://your-frontend.vercel.app`).

### 3. Frontend Deployment (Vercel / Netlify)
1. Create a new Project on [Vercel](https://vercel.com).
2. Set Root Directory to `frontend`.
3. Set Build Command: `npm run build`
4. Set Output Directory: `dist`
5. Add Environment Variable: `VITE_API_URL=https://your-backend.onrender.com/api`.

---

## 📄 Postman Collection

A complete Postman collection covering all API endpoints is included in:
`postman/mini-erp.postman_collection.json`

Imports endpoints for:
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/customers`, `POST /api/customers`, `PUT /api/customers/:id`
- `GET /api/products`, `POST /api/products`, `PUT /api/products/:id`
- `GET /api/inventory/movements`, `POST /api/inventory/movements`
- `GET /api/challans`, `POST /api/challans`, `POST /api/challans/:id/confirm`
- `GET /api/dashboard/stats`

---

## 📌 Assumptions & Known Limitations

1. **Challan Cancellation:** Cancelling a confirmed challan marks its status as `CANCELLED` for audit trail purposes; it does not reverse inventory automatically (physical goods are assumed to remain shipped unless manually restocked).
2. **Product Price Snapshots:** Product price and SKU are frozen at challan creation time in `challan_items`. Editing a draft re-snapshots current catalog prices.
3. **Currency:** All monetary values are processed in INR (₹).
