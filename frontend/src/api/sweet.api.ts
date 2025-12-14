import api from './axios';
import type { Sweet, SweetsResponse, SweetSearchParams, ApiResponse, CreateSweetData, UpdateSweetData } from '../types';

// ============================================
// SWEET API
// ============================================

export const sweetApi = {
  /**
   * Get all sweets with pagination
   */
  getAll: async (page = 1, limit = 12): Promise<SweetsResponse> => {
    const response = await api.get<SweetsResponse>('/sweets', {
      params: { page, limit },
    });
    return response.data;
  },

  /**
   * Search sweets with filters
   */
  search: async (params: SweetSearchParams): Promise<SweetsResponse> => {
    const response = await api.get<SweetsResponse>('/sweets/search', { params });
    return response.data;
  },

  /**
   * Get sweet by ID
   */
  getById: async (id: string): Promise<ApiResponse<{ sweet: Sweet }>> => {
    const response = await api.get(`/sweets/${id}`);
    return response.data;
  },

  /**
   * Purchase sweet
   */
  purchase: async (id: string, quantity: number): Promise<ApiResponse<{ sweet: Sweet; purchased: number; remainingStock: number }>> => {
    const response = await api.post(`/sweets/${id}/purchase`, { quantity });
    return response.data;
  },

  // ============================================
  // ADMIN FUNCTIONS
  // ============================================

  /**
   * Create sweet (Admin only)
   */
  create: async (data: CreateSweetData): Promise<ApiResponse<{ sweet: Sweet }>> => {
    const response = await api.post('/sweets', data);
    return response.data;
  },

  /**
   * Update sweet (Admin only)
   */
  update: async (id: string, data: UpdateSweetData): Promise<ApiResponse<{ sweet: Sweet }>> => {
    const response = await api.put(`/sweets/${id}`, data);
    return response.data;
  },

  /**
   * Delete sweet (Admin only)
   */
  delete: async (id: string): Promise<ApiResponse<{ id: string }>> => {
    const response = await api.delete(`/sweets/${id}`);
    return response.data;
  },

  /**
   * Restock sweet (Admin only)
   */
  restock: async (id: string, quantity: number): Promise<ApiResponse<{ sweet: Sweet; added: number }>> => {
    const response = await api.post(`/sweets/${id}/restock`, { quantity });
    return response.data;
  },
};

export default sweetApi;
