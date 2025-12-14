// ============================================
// SWEET TYPES
// ============================================

export type SweetCategory =
  | 'CAKE'
  | 'PASTRY'
  | 'COOKIE'
  | 'CHOCOLATE'
  | 'CANDY'
  | 'INDIAN'
  | 'ICE_CREAM'
  | 'OTHER';

export interface Sweet {
  _id: string;
  name: string;
  category: SweetCategory;
  price: number;
  quantity: number;
  description?: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSweetData {
  name: string;
  category: SweetCategory;
  price: number;
  quantity: number;
  description?: string;
}

export interface UpdateSweetData {
  name?: string;
  category?: SweetCategory;
  price?: number;
  quantity?: number;
  description?: string;
}

export interface SweetSearchParams {
  name?: string;
  category?: SweetCategory;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext?: boolean;
  hasPrev?: boolean;
}

export interface SweetsResponse {
  success: boolean;
  message: string;
  data: {
    sweets: Sweet[];
    pagination: PaginationInfo;
  };
}
