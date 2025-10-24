import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

export interface Customer {
  id: number;
  documentId: string;
  name: string;
  cpf_cnpj: string;
  phone_number: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

const filterConfig: FilterConfig<Customer> = {
  id: { operator: "$eq" },
  name: { operator: "$containsi" },
  cpf_cnpj: { operator: "$containsi" },
  email: { operator: "$containsi" },
  phone_number: { operator: "$containsi" },
};

export const customerService = {
  getCustomers: async (filters?: Partial<Customer>, page = 1, pageSize = 10): Promise<PaginatedResponse<Customer>> => {
    const queryString =
      buildGenericQueryString<Customer>(filters,
        filterConfig,
        { page, pageSize },
      );
    const response = await api.get(`/customers?${queryString}`);
    return response.data;
  },

  getCustomer: async (id: string): Promise<Customer> => {
    const response = await api.get(`/customers/${id}`);
    return response.data.data;
  },

  createCustomer: async (customer: Partial<Customer>): Promise<Customer> => {
    try {
      const response = await api.post("/customers", { data: customer });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar cliente');
    }
  },

  updateCustomer: async (id: string, customer: Partial<Customer>): Promise<Customer> => {
    try {
      const response = await api.put(`/customers/${id}`, { data: customer });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar cliente');
    }
  },

  deleteCustomer: async (id: string): Promise<void> => {
    await api.delete(`/customers/${id}`);
  },
};
