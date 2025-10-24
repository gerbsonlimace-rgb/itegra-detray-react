import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

export interface PaymentMethod {
  id: number;
  documentId: string;
  name: string;
  description: string;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
  is_online_payment: boolean;
  interest_tax: number;
  max_installments: number;
}

const filterConfig: FilterConfig<PaymentMethod> = {
  id: { operator: "$eq" },
  name: { operator: "$containsi" },
  description: { operator: "$containsi" },
  is_active: { operator: "$eq" },
};

export const paymentMethodService = {
  getPaymentMethods: async (filters?: Partial<PaymentMethod>, page = 1, pageSize = 10): Promise<PaginatedResponse<PaymentMethod>> => {
    console.log("Service: Buscando métodos de pagamento com filtros:", filters);
    try {
      const queryString =
        buildGenericQueryString<PaymentMethod>(filters,
          filterConfig,
          { page, pageSize },
        );
      console.log("Service: Query string gerada:", queryString);
      const response = await api.get(`/payment-methods?${queryString}`);
      console.log("Service: Resposta de métodos de pagamento:", response.data);
      return response.data;
    } catch (error) {
      console.error("Service: Erro ao buscar métodos de pagamento:", error);
      // Retornar um objeto vazio no formato esperado para não quebrar a aplicação
      return { data: [], meta: { pagination: { total: 0, page, pageSize, pageCount: 0 } } };
    }
  },

  getPaymentMethod: async (documentId: string): Promise<PaymentMethod> => {
    const response = await api.get(`/payment-methods/${documentId}`);
    return response.data.data;
  },

  createPaymentMethod: async (paymentMethod: any): Promise<PaymentMethod> => {
    try {
      const response = await api.post("/payment-methods", { data: paymentMethod});
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar método de pagamento');
    }
  },

  updatePaymentMethod: async (documentId: string, paymentMethod: any): Promise<PaymentMethod> => {
    try {
      const response = await api.put(`/payment-methods/${documentId}`, { data: paymentMethod});
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar método de pagamento');
    }
  },

  deletePaymentMethod: async (documentId: string): Promise<void> => {
    await api.delete(`/payment-methods/${documentId}`);
  },
};
