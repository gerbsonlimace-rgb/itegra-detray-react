
import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

export interface Receivable {
  id: number;
  documentId: string;
  sales_order: any;
  payment_method_id: {
    id: number;
    name: string;
  } | null;
  document_number: string;
  amount: number;
  status_in: 'paid' | 'pending' | 'reversed'; // Valores corretos conforme o schema
  payment_date: string;
  card_brand: string | null;
  card_last4: string | null;
  installments: number;
  authorization_code: string | null;
  createdAt: string;
  updatedAt: string;
}

const filterConfig: FilterConfig<Receivable> = {
  id: { operator: "$eq" },
  document_number: { operator: "$containsi" },
  amount: { operator: "$eq" },
  status_in: { operator: "$eq" },
  payment_date: { operator: "$containsi" },
  card_brand: { operator: "$containsi" },
  installments: { operator: "$eq" },
  payment_method_id: { operator: "$eq" }, // Corrigido para acessar o ID do método de pagamento
};

export const receivableService = {
  getReceivables: async (filters?: Partial<Receivable>, page = 1, pageSize = 10): Promise<PaginatedResponse<Receivable>> => {
    console.log("Service: Buscando recebimentos com filtros:", filters);
    try {
      // Ajustando filtros para lidar com o objeto payment_method_id
      let adjustedFilters = { ...filters };
      if (filters?.payment_method_id && typeof filters.payment_method_id === 'object') {
        // @ts-ignore - Precisamos ignorar o tipo aqui para lidar com o filtro aninhado
        adjustedFilters["payment_method_id.id"] = filters.payment_method_id.id;
        delete adjustedFilters.payment_method_id;
      }

      const queryString =
        buildGenericQueryString<Receivable>(adjustedFilters as any,
          filterConfig,
          { page, pageSize },
        );
      console.log("Service: Query string gerada:", queryString);
      const response = await api.get(`/receivables?populate=payment_method_id&${queryString}`);
      console.log("Service: Resposta de recebimentos:", response.data);
      return response.data;
    } catch (error) {
      console.error("Service: Erro ao buscar recebimentos:", error);
      // Retornar um objeto vazio no formato esperado para não quebrar a aplicação
      return { data: [], meta: { pagination: { total: 0, page, pageSize, pageCount: 0 } } };
    }
  },

  getReceivable: async (documentId: string): Promise<Receivable> => {
    console.log("Buscando recebimento com ID:", documentId);
    const response = await api.get(`/receivables/${documentId}?populate=payment_method_id`);
    console.log("Dados do recebimento recebidos:", response.data);
    
    // Garantir que status_in é um valor válido
    const data = response.data.data;
    if (data && !['paid', 'pending', 'reversed'].includes(data.status_in)) {
      console.warn(`Status inválido recebido: ${data.status_in}, definindo como 'pending'`);
      data.status_in = 'pending';
    }
    
    return data;
  },

  createReceivable: async (receivable: any): Promise<Receivable> => {
    try {
      // Formatar os dados para a API e garantir status válido
      const formattedData = {
        ...receivable,
        payment_method_id: receivable.payment_method_id?.id || null,
        status_in: ['paid', 'pending', 'reversed'].includes(receivable.status_in) 
          ? receivable.status_in 
          : 'pending'
      };
      
      console.log("Dados formatados para criação:", { data: formattedData });
      const response = await api.post("/receivables", { data: formattedData });
      return response.data;
    } catch (error: any) {
      console.error("Erro ao criar recebimento:", error.response?.data || error);
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar recebimento');
    }
  },

  updateReceivable: async (documentId: string, receivable: any): Promise<Receivable> => {
    try {
      // Formatar os dados para a API e garantir status válido
      const formattedData = {
        ...receivable,
        payment_method_id: receivable.payment_method_id?.id || null,
        status_in: ['paid', 'pending', 'reversed'].includes(receivable.status_in) 
          ? receivable.status_in 
          : 'pending'
      };
      
      console.log("Dados formatados para atualização:", { data: formattedData });
      const response = await api.put(`/receivables/${documentId}`, { data: formattedData });
      return response.data;
    } catch (error: any) {
      console.error("Erro ao atualizar recebimento:", error.response?.data || error);
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar recebimento');
    }
  },

  deleteReceivable: async (documentId: string): Promise<void> => {
    await api.delete(`/receivables/${documentId}`);
  }
};
