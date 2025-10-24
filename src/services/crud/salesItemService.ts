import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

export interface SalesItem {
  id: number;
  documentId: string; // Adicionado para suporte ao Strapi 5
  name: string;
  description: string;
  price: number;
  is_discount_allowed: boolean;
  is_state_tax: boolean;
  is_vehicle_financed: boolean;
  is_special_plate: boolean;
  is_ipva: boolean;
  billing_type: 'fixed_value' | 'percentage';
  vehicle_type_id: {
    id: number;
    name: string;
  };
  state_id: {
    id: number;
    name: string;
    abbreviation: string;
  };
  createdAt: string;
  updatedAt: string;
}

const filterConfig: FilterConfig<SalesItem> = {
  id: { operator: "$eq" },
  name: { operator: "$containsi" },
  price: { operator: "$eq" },
  is_discount_allowed: { operator: "$eq" },
  is_state_tax: { operator: "$eq" },
  is_vehicle_financed: { operator: "$eq" },
  is_special_plate: { operator: "$eq" },
  is_ipva: { operator: "$eq" },
  billing_type: { operator: "$eq" },
};

export const salesItemService = {
  getSalesItems: async (filters?: Partial<SalesItem>, page = 1, pageSize = 10): Promise<PaginatedResponse<SalesItem>> => {
    const queryString =
      buildGenericQueryString<SalesItem>(filters,
        filterConfig,
        { page, pageSize },
      );
    const response = await api.get(`/sales-items?populate=*&${queryString}`);
    return response.data;
  },

  getSalesItem: async (documentId: string): Promise<SalesItem> => {
    const response = await api.get(`/sales-items/${documentId}?populate=*`);
    return response.data.data;
  },

  createSalesItem: async (salesItem: any): Promise<SalesItem> => {
    try {
      const response = await api.post("/sales-items", { data: salesItem });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar item de venda');
    }
  },

  updateSalesItem: async (documentId: string, salesItem: any): Promise<SalesItem> => {
    try {
      const response = await api.put(`/sales-items/${documentId}`, { data: salesItem });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar item de venda');
    }
  },

  deleteSalesItem: async (documentId: string): Promise<void> => {
    await api.delete(`/sales-items/${documentId}`);
  },
};
