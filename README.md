# Mini ERP + CRM Operations Portal

> A full-stack web application designed for a wholesale/distribution company to centralize customer CRM, product catalog, inventory tracking, and sales challan workflows with strict role-based access control and transactional stock safety.

---

## 🌟 Features

### 1. 🔐 Authentication & Role-Based Access Control
- JWT-based authentication (Bearer tokens in LocalStorage).
- Rate Limiting implemented on auth endpoints to prevent brute-force attacks.
- Four distinct business roles:
  - **Admin:** Full access to all modules, system users, and operational controls.
  - **Sales:** Customer CRM management, creating & confirming sales challans.
  - **Warehouse:** Product catalog, inventory stock levels, manual Stock IN/OUT movements.
  - **Accounts:** Access to sales challans and accounting information.

### 2. 📊 Operations Dashboard
- Real-time KPI summary cards.
- Low Stock Warning Banner.
- Feeds for Recent Sales Challans and Recent Stock Movements.

### 3. 👥 Customer CRM Module
- Comprehensive Customer Profiles (Name, Mobile, Email, Business Name, GST, Address, Type, Status, Follow-up date).
- **Dedicated Customer Detail Page** with history of Sales Challans and editable CRM Notes.
- Search optimized using PostgreSQL `pg_trgm` GIN Indexes.

### 4. 📦 Product & Inventory Module
- Product catalog management (Product Name, SKU code, Category, Unit Price, Current Stock, Minimum Stock Alert).
- Stock Movement Log tracking `Product`, `Quantity Changed`, `Movement Type (IN/OUT)`, `Reason`, `Created By User`, and `Timestamp`.

### 5. 📜 Sales Challan Workflow & Product Snapshots
- Auto-generated daily sequential challan numbers (`CH-YYYYMMDD-XXXX`).
- **Draft Status:** Saved without modifying inventory. Can be edited.
- **Confirmed Status:** Executes a single PostgreSQL database transaction with `SELECT FOR UPDATE` row locks.
  - Validates `current_stock >= requested_quantity`.
  - **Insufficient Stock:** Returns a clean `400 INSUFFICIENT_STOCK` API error and rolls back the transaction.
  - **Success:** Deducts inventory and logs an explicit `OUT` stock movement.
- **Cancelled Status:** Restores stock seamlessly if the challan was previously confirmed, automatically creating an `IN` stock movement reason "Challan Cancelled".
- **Export PDF:** Click `Print` on any challan to generate a clean, print-friendly Sales Invoice that natively hooks into the browser's PDF saving engine.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Lucide React Icons, React Router v7.
- **Backend:** Node.js, Express.js, TypeScript, JWT (`jsonwebtoken`), `bcryptjs`, `pg` (node-postgres), Zod validation.
- **Database:** PostgreSQL (Hosted on Neon / Supabase).
- **Architecture:** Layered Architecture (`Routes` → `Controllers` → `Services` → `Database Pool`).

---

## 🔑 Test Credentials

The database comes seeded with demo accounts for each role (Password for all: `<role>123`):

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@erp.com` | `admin123` |
| **Sales** | `sales@erp.com` | `sales123` |
| **Warehouse** | `warehouse@erp.com` | `warehouse123` |
| **Accounts** | `accounts@erp.com` | `accounts123` |

---

## 🐳 Docker Setup (Recommended)

You can spin up the Frontend, Backend, and PostgreSQL database instantly using Docker Compose.

```bash
# Start all services
docker-compose up -d --build
```
- **Frontend** will be available at: `http://localhost:5173`
- **Backend API** will be available at: `http://localhost:5000`
- **Database** will be exposed on port `5432`
*(Note: The docker-compose backend container automatically runs migrations and seeders on startup).*

---

## 💻 Local Development Setup (Manual)

### 1. Environment Configuration

Create a `.env` file inside the `backend/` directory:
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/minierp
JWT_SECRET=super-secret-key-change-in-production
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
npm run migrate # Run schema migrations (includes pg_trgm optimizations)
npm run seed    # Seed demo users
npm run dev     # Start server (Uses tsx instead of ts-node-dev for stability)
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🚀 Deployment Instructions

### 1. AWS / Cloud Hosting Option (Docker)
The easiest way to deploy to AWS is using an EC2 instance with Docker installed. Clone the repo and run `docker-compose up -d`.

### 2. Free Tier Deployment Option (Render + Vercel)
**Backend (Render.com):**
- Create Web Service pointing to `/backend`.
- Build Command: `npm install && npm run build`
- Start Command: `npm run migrate && npm run seed && npm start`
- Env Vars: `DATABASE_URL` (Supabase/Neon), `JWT_SECRET`, `NODE_ENV=production`.

**Frontend (Vercel.com):**
- Create Project pointing to `/frontend`.
- Build Command: `npm run build`
- Output Directory: `dist`
- Env Vars: `VITE_API_URL=https://your-render-backend-url.onrender.com/api`

---

## 📄 Postman Collection

A complete Postman collection is located in the root directory: `postman_collection.json`. 
You can import this into Postman to test the auth flows, CRM creation, inventory tracking, and transactional challan validations.

---

## 📌 Assumptions & Known Limitations

1. **JWT Storage:** For simplicity and ease of testing via Postman, JWTs are stored in LocalStorage as Bearer tokens. In a strict enterprise scenario, HttpOnly cookies would be preferred.
2. **Product S3 Image Mocking:** S3 Image Uploads were skipped in favor of building a robust print-friendly PDF invoice engine.
3. **Currency:** All monetary values are processed assuming a standard currency (e.g. USD).
