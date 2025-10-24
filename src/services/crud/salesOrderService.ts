
import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

export interface SalesOrder {
  id: number;
  documentId: string;
  user_id: any;
  customer_id: any;
  vehicle_type_id: any;
  status_in: 'authorized' | 'pending' | 'denied' | 'paid' | 'reversed';
  vehicle_price: number;
  billing_date: string;
  original_amount: number;
  current_amount: number;
  is_vehicle_financed: boolean;
  is_vehicle_special_plate: boolean;
  createdAt: string;
  updatedAt: string;
}

const filterConfig: FilterConfig<SalesOrder> = {
  id: { operator: "$eq" },
  status_in: { operator: "$eq" },
  billing_date: { operator: "$containsi" },
  vehicle_price: { operator: "$eq" },
  original_amount: { operator: "$eq" },
  current_amount: { operator: "$eq" },
  is_vehicle_financed: { operator: "$eq" },
  is_vehicle_special_plate: { operator: "$eq" },
  // Adicionando filtros para relacionamentos
  user_id: { operator: "$eq" },
  customer_id: { operator: "$eq" },
  vehicle_type_id: { operator: "$eq" },
};

export const salesOrderService = {
  getSalesOrders: async (filters?: Partial<SalesOrder>, page = 1, pageSize = 10): Promise<PaginatedResponse<SalesOrder>> => {
    console.log("Service: Buscando pedidos com filtros:", filters);
    try {
      // Ajustando filtros para lidar com os objetos relacionados
      let adjustedFilters = { ...filters };
      if (filters?.user_id && typeof filters.user_id === 'object') {
        // @ts-ignore
        adjustedFilters["user_id.id"] = filters.user_id.id;
        delete adjustedFilters.user_id;
      }
      if (filters?.customer_id && typeof filters.customer_id === 'object') {
        // @ts-ignore
        adjustedFilters["customer_id.id"] = filters.customer_id.id;
        delete adjustedFilters.customer_id;
      }
      if (filters?.vehicle_type_id && typeof filters.vehicle_type_id === 'object') {
        // @ts-ignore
        adjustedFilters["vehicle_type_id.id"] = filters.vehicle_type_id.id;
        delete adjustedFilters.vehicle_type_id;
      }

      const queryString =
        buildGenericQueryString<SalesOrder>(adjustedFilters as any,
          filterConfig,
          { page, pageSize },
        );
      console.log("Service: Query string gerada:", queryString);
      const response = await api.get(`/sales-orders?populate=*&${queryString}`);
      console.log("Service: Resposta de pedidos:", response.data);
      return response.data;
    } catch (error) {
      console.error("Service: Erro ao buscar pedidos:", error);
      // Retornar um objeto vazio no formato esperado para não quebrar a aplicação
      return { data: [], meta: { pagination: { total: 0, page, pageSize, pageCount: 0 } } };
    }
  },

  getSalesOrder: async (documentId: string): Promise<SalesOrder> => {
    const response = await api.get(`/sales-orders/${documentId}?populate=*`);
    return response.data.data;
  },

  createSalesOrder: async (salesOrder: any): Promise<SalesOrder> => {
    try {
      // Formatar os dados para a API
      const formattedData = {
        ...salesOrder,
        user_id: salesOrder.user_id?.id || null,
        customer_id: salesOrder.customer_id?.id || null,
        vehicle_type_id: salesOrder.vehicle_type_id?.id || null,
        status_in: ['authorized', 'pending', 'denied', 'paid', 'reversed'].includes(salesOrder.status_in)
          ? salesOrder.status_in
          : 'pending'
      };
      
      console.log("Dados formatados para criação:", { data: formattedData });
      const response = await api.post("/sales-orders", { data: formattedData });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar pedido');
    }
  },

  updateSalesOrder: async (documentId: string, salesOrder: any): Promise<SalesOrder> => {
    try {
      // Formatar os dados para a API
      const formattedData = {
        ...salesOrder,
        user_id: salesOrder.user_id?.id || null,
        customer_id: salesOrder.customer_id?.id || null,
        vehicle_type_id: salesOrder.vehicle_type_id?.id || null,
        status_in: ['authorized', 'pending', 'denied', 'paid', 'reversed'].includes(salesOrder.status_in)
          ? salesOrder.status_in
          : 'pending'
      };
      
      console.log("Dados formatados para atualização:", { data: formattedData });
      const response = await api.put(`/sales-orders/${documentId}`, { data: formattedData });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar pedido');
    }
  },

  deleteSalesOrder: async (documentId: string): Promise<void> => {
    await api.delete(`/sales-orders/${documentId}`);
  }
};
