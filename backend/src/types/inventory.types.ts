export type MovementType = 'IN' | 'OUT';

export interface StockMovement {
  id: string;
  product_id: string;
  quantity: number;
  movement_type: MovementType;
  reason: string;
  created_by: string;
  created_at: string;
  // Joined fields
  product_name?: string;
  product_sku?: string;
  created_by_name?: string;
}

export interface CreateMovementRequest {
  product_id: string;
  quantity: number;
  movement_type: MovementType;
  reason: string;
}
