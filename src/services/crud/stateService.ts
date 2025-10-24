import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

export interface State {
  id: number;
  documentId?: string;
  name: string;
  abbreviation: string;
  createdAt: string;
  updatedAt: string;
}

const filterConfig: FilterConfig<State> = {
  id: { operator: "$eq" },
  name: { operator: "$containsi" },
  abbreviation: { operator: "$containsi" },
};

export const stateService = {
  getStates: async (filters?: Partial<State>, page = 1, pageSize = 10): Promise<PaginatedResponse<State>> => {
    console.log("Service: Buscando estados com filtros:", filters);
    try {
      const queryString = buildGenericQueryString<State>(filters, filterConfig, { page, pageSize });
      console.log("Service: Query string gerada:", queryString);
      const response = await api.get(`/states?${queryString}`);
      console.log("Service: Resposta de estados:", response.data);
      return response.data;
    } catch (error) {
      console.error("Service: Erro ao buscar estados:", error);
      // Retornar um objeto vazio no formato esperado para não quebrar a aplicação
      return { data: [], meta: { pagination: { total: 0, page, pageSize, pageCount: 0 } } };
    }
  },

  getState: async (id: string): Promise<State> => {
    const response = await api.get(`/states/${id}`);
    return response.data.data;
  },

  createState: async (state: Partial<State>): Promise<State> => {
    try {
      const response = await api.post("/states", { data: state });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar estado');
    }
  },

  updateState: async (id: string, state: Partial<State>): Promise<State> => {
    try {
      const response = await api.put(`/states/${id}`, { data: state });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar estado');
    }
  },

  deleteState: async (id: string): Promise<void> => {
    await api.delete(`/states/${id}`);
  },
};
