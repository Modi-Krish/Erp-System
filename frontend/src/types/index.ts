export type UserRole = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export type CustomerType = 'RETAIL' | 'WHOLESALE' | 'DISTRIBUTOR';
export type CustomerStatus = 'LEAD' | 'ACTIVE' | 'INACTIVE';

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  business_name: string;
  gst_number: string | null;
  customer_type: CustomerType;
  address: string;
  status: CustomerStatus;
  follow_up_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit_price: number;
  current_stock: number;
  minimum_stock: number;
  warehouse_location: string;
  created_at: string;
  updated_at: string;
}

export type MovementType = 'IN' | 'OUT';

export interface StockMovement {
  id: string;
  product_id: string;
  quantity: number;
  movement_type: MovementType;
  reason: string;
  created_by: string;
  created_at: string;
  product_name?: string;
  product_sku?: string;
  created_by_name?: string;
}

export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface ChallanItem {
  id: string;
  challan_id: string;
  product_id: string;
  product_name_snapshot: string;
  sku_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
}

export interface Challan {
  id: string;
  challan_number: string;
  customer_id: string;
  total_quantity: number;
  status: ChallanStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  customer_business_name?: string;
  created_by_name?: string;
  items?: ChallanItem[];
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
  };
  pagination?: PaginationInfo;
}

export interface DashboardStats {
  kpis: {
    totalCustomers: number;
    activeCustomers: number;
    totalProducts: number;
    totalStockCount: number;
    lowStockProducts: number;
    draftChallans: number;
    confirmedChallans: number;
  };
  recentChallans: Array<{
    id: string;
    challan_number: string;
    status: ChallanStatus;
    total_quantity: number;
    created_at: string;
    customer_name: string;
    business_name: string;
  }>;
  recentMovements: Array<{
    id: string;
    quantity: number;
    movement_type: MovementType;
    reason: string;
    created_at: string;
    product_name: string;
    sku: string;
    created_by_name: string;
  }>;
}
