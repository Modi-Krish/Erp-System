-- Migration 003: Database Search Optimization
-- Improves search performance for LIKE/ILIKE queries using pg_trgm and GIN indexes

-- 1. Enable pg_trgm extension
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2. Add GIN indexes for Customers table
CREATE INDEX IF NOT EXISTS idx_customers_name_trgm ON customers USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_customers_business_name_trgm ON customers USING GIN (business_name gin_trgm_ops);

-- 3. Add GIN indexes for Products table
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_sku_trgm ON products USING GIN (sku gin_trgm_ops);

-- Note: challans uses ILIKE on challan_number, but it's already an exact match most of the time, 
-- and it joins with customers, so the customer TRGM indexes will help significantly.
