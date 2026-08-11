# 🚀 Mini ERP + CRM System (Production Ready)

> **Live Demo:** [http://13.60.208.130:5173](http://13.60.208.130:5173) *(Currently Deployed on AWS EC2)*

A full-stack, enterprise-grade web application designed for wholesale and distribution companies. This system centralizes customer relationship management (CRM), product catalogs, real-time inventory tracking, and transactional sales challan workflows.

Built with performance, security, and strict Role-Based Access Control (RBAC) in mind, this project demonstrates industry-grade architectural patterns, secure API design, and modern UX/UI principles.

---

## 👨‍💻 Developer Information
**Krish Modi** - Full Stack Developer
- 📧 **Email:** [krishmody311@gmail.com](mailto:krishmody311@gmail.com)
- 🐙 **GitHub:** [Modi-Krish](https://github.com/Modi-Krish)
- 💼 **LinkedIn:** [modikrish0311](https://linkedin.com/in/modikrish0311)

*Currently open to Full-Stack and Backend Engineering opportunities. Feel free to reach out!*

---

## 🏗️ System Architecture

The application is built on a modern, containerized stack:
- **Frontend:** React with TailwindCSS and Vite, offering a fully responsive, Material-inspired Single Page Application (SPA).
- **Backend:** Node.js with Express.js and TypeScript, handling business logic, validation, and REST API routes via a Controller-Service-Repository pattern.
- **Database:** PostgreSQL for ACID-compliant, relational data storage.
- **Deployment:** Fully containerized using Docker and Docker Compose. Hosted live on an AWS EC2 instance.

---

## 🌟 Key Technical Achievements

### 1. 🔐 Robust Security & RBAC
- **Strict Role-Based Access Control:** Four distinct business roles (`Admin`, `Sales`, `Warehouse`, `Accounts`). Roles are strictly enforced at the database layer, the Express middleware layer, and the React UI layer.
- **Rate Limiting:** Authentication endpoints are protected against brute-force attacks using `express-rate-limit`.
- **Stateless Auth:** Secure JWT-based authentication architecture.

### 2. ⚡ Transactional Integrity & Database Optimization
- **ACID Compliant:** Sales Challan confirmation uses PostgreSQL `BEGIN/COMMIT` transactions with `SELECT FOR UPDATE` row-level locking to prevent race conditions during inventory deductions.
- **Auto-Reconciliation:** Canceling a confirmed challan safely rolls back stock and generates detailed `IN` movement logs.
- **High-Performance Search:** Utilizes PostgreSQL `pg_trgm` GIN Indexes for lightning-fast, fuzzy searching across millions of customer and product records.

### 3. 🎨 Modern, Premium UI/UX
- **Material You (MD3) Design Language:** Custom-built React components using raw CSS and Tailwind for a vibrant, accessible, and responsive user experience.
- **Dynamic Animations:** Spring-based micro-animations and a pill-style bottom navigation bar for a native app feel.
- **PDF Generation:** Native browser-level rendering engine for generating print-ready, styled Sales Invoices.

### 4. 🐳 DevOps & Containerization
- **Multi-Stage Docker Builds:** Optimized `Dockerfile` configurations for both Node.js (Backend) and Nginx (Frontend).
- **Docker Compose:** One-click deployment strategy for the entire stack (Database, API, Client).

---

## 🛠️ Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v4, Lucide React Icons, React Router v7.
- **Backend:** Node.js, Express.js, TypeScript, JWT (`jsonwebtoken`), `bcryptjs`, `pg` (node-postgres), Zod validation.
- **Database:** PostgreSQL (Hosted on Neon / Supabase).
- **Architecture:** Controller-Service-Repository Pattern.
- **DevOps:** Docker, Docker Compose, AWS EC2, Nginx.

---

## 🔑 Test Credentials (Live Demo)

The live database comes seeded with demo accounts for each role. You can log in at `http://13.60.208.130:5173` to test the RBAC features:

| Role | Email | Password | Allowed Access |
|------|-------|----------|----------------|
| **Admin** | `admin@erp.com` | `admin123` | Full access to all modules |
| **Sales** | `sales@erp.com` | `sales123` | Dashboard, Customers (CRUD), Challans (CRUD), Products (View) |
| **Warehouse** | `warehouse@erp.com` | `warehouse123` | Dashboard, Products (CRUD), Inventory (CRUD), Customers (View) |
| **Accounts** | `accounts@erp.com` | `accounts123` | Dashboard, Customers (View), Challans (View), Products (View) |

---

## ⚙️ Setup & Deployment Instructions

### Option 1: Docker Deployment (Recommended)
You can spin up the Frontend, Backend, and PostgreSQL database instantly using Docker Compose.

```bash
# Clone the repository
git clone https://github.com/Modi-Krish/Erp-System.git
cd Erp-System

# Start all services
docker-compose up -d --build
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
*(Note: The docker-compose backend container automatically runs migrations and seeders on startup).*

### Option 2: Local Manual Setup (For Development)

**1. Database**
Ensure PostgreSQL is running locally or create a free database on Supabase/Neon.

**2. Backend Setup**
```bash
cd backend
# Create a .env file with your DATABASE_URL and JWT_SECRET
npm install
npm run migrate
npm run seed
npm run dev
```
*(The backend will start on port 5000).*

**3. Frontend Setup**
```bash
cd frontend
# Create a .env file with VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```
*(The frontend will start on port 5173).*

---

## 📄 API Documentation

A complete Postman collection is located in the root directory: `postman_collection.json`. 
Import this into Postman to test the auth flows, CRM creation, inventory tracking, and transactional challan validations.

---

## 🚧 Known Limitations & Future Roadmap

Since this was developed within a strict 48-hour timeframe, a few features remain simplified:
- **No Email Integration:** Password resets and automated email alerts (like low stock warnings) are not currently hooked up to an SMTP server.
- **Mobile App:** Currently optimized as a responsive web app. A dedicated React Native app would be a future enhancement.
- **Advanced Reports:** While the dashboard shows key metrics, customizable PDF analytical reports (e.g., Sales by Region, Top Customers) are not yet implemented.
- **Pagination Caching:** Server-side pagination is implemented, but advanced client-side caching (like React Query or SWR) could be added to further reduce network waterfalls.

---
*Built with ❤️ by Krish Modi*
