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
  // Joined fields
  customer_name?: string;
  customer_business_name?: string;
  created_by_name?: string;
  items?: ChallanItem[];
}

export interface CreateChallanItemRequest {
  product_id: string;
  quantity: number;
}

export interface CreateChallanRequest {
  customer_id: string;
  items: CreateChallanItemRequest[];
}

export interface UpdateChallanRequest {
  customer_id?: string;
  items?: CreateChallanItemRequest[];
}
