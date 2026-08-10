# Technical Architecture Document
## Mini ERP + CRM Operations Portal

### 1. System Overview
The application follows a modular, 3-tier full-stack architecture:

- **Frontend Tier:** React + TypeScript single-page application built with Vite, Tailwind CSS v4, Lucide icons, and React Router.
- **Backend Tier:** Node.js + Express + TypeScript server enforcing strict layered architecture (Routes → Controllers → Services → Repository/Database).
- **Data Tier:** PostgreSQL database with column-level constraints, `SELECT FOR UPDATE` row locks, and SQL migration files.

---

### 2. Relational Database Design
```
                       +-------------------+
                       |       users       |
                       +-------------------+
                       | id (PK)           |
                       | name, email       |
                       | password_hash     |
                       | role (ENUM)       |
                       +---------+---------+
                                 |
         +-----------------------+-----------------------+
         |                                               |
         v                                               v
+------------------+                    +------------------+
|    customers     |                    | stock_movements  |
+------------------+                    +------------------+
| id (PK)          |                    | id (PK)          |
| name, mobile     |                    | product_id (FK)  |
| business_name    |                    | quantity         |
| customer_type    |                    | movement_type    |
| status           |                    | reason           |
+--------+---------+                    | created_by (FK)  |
         |                              +--------+---------+
         |                                       |
         v                                       v
+------------------+                    +------------------+
|     challans     |                    |     products     |
+------------------+                    +------------------+
| id (PK)          |                    | id (PK)          |
| challan_number   |                    | name, sku (UNIQ) |
| customer_id (FK) |                    | unit_price       |
| total_quantity   |                    | current_stock    |
| status (ENUM)    |                    | minimum_stock    |
+--------+---------+                    +--------+---------+
         |                                       |
         +-------------------+-------------------+
                             |
                             v
                  +--------------------+
                  |   challan_items    |
                  +--------------------+
                  | id (PK)            |
                  | challan_id (FK)    |
                  | product_id (FK)    |
                  | product_name_snap  |
                  | sku_snapshot       |
                  | unit_price_snap    |
                  | quantity           |
                  +--------------------+
```

---

### 3. Inventory & Transactional Safety

#### Stock Deduction Rules:
1. When a Sales Challan is saved as **DRAFT**, inventory is **NOT** modified.
2. When a Sales Challan is **CONFIRMED**:
   - A single PostgreSQL database transaction is initiated (`BEGIN`).
   - Every product in the challan is fetched using `SELECT ... FOR UPDATE` row locks to prevent race conditions.
   - If `requested_quantity > current_stock`, the server immediately throws `InsufficientStockError` and executes a full transaction `ROLLBACK`. Zero partial deductions occur.
   - If stock is available, `current_stock` is updated (`current_stock = current_stock - quantity`) and an explicit `OUT` record is written to `stock_movements`.
   - Challan status changes to `CONFIRMED` and transaction is committed (`COMMIT`).
