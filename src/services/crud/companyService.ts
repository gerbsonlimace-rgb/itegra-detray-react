import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

export interface Company {
  id: number;
  documentId: string;
  trade_name: string;
  legal_name: string;
  cnpj: string;
  address_street: string;
  address_number: string;
  address_postal_code: string;
  address_city: string;
  address_state_id: any;
  email: string;
  phone_number: string;
  is_active: boolean;
  logo: any;
  createdAt: string;
  updatedAt: string;
}

const filterConfig: FilterConfig<Company> = {
  id: { operator: "$eq" },
  trade_name: { operator: "$containsi" },
  legal_name: { operator: "$containsi" },
  cnpj: { operator: "$containsi" },
  email: { operator: "$containsi" },
  phone_number: { operator: "$containsi" },
  address_city: { operator: "$containsi" },
  is_active: { operator: "$eq" },
};

export const companyService = {
  getCompanies: async (filters?: Partial<Company>, page = 1, pageSize = 10): Promise<PaginatedResponse<Company>> => {
    console.log("Service: Buscando empresas com filtros:", filters);
    try {
      const queryString =
        buildGenericQueryString<Company>(filters,
          filterConfig,
          { page, pageSize },
        );
      console.log("Service: Query string gerada:", queryString);
      const response = await api.get(`/companies?populate=*&${queryString}`);
      console.log("Service: Resposta de empresas:", response.data);
      return response.data;
    } catch (error) {
      console.error("Service: Erro ao buscar empresas:", error);
      // Retornar um objeto vazio no formato esperado para não quebrar a aplicação
      return { data: [], meta: { pagination: { total: 0, page, pageSize, pageCount: 0 } } };
    }
  },

  getCompany: async (documentId: string): Promise<Company> => {
    const response = await api.get(`/companies/${documentId}?populate=*`);
    return response.data.data;
  },

  createCompany: async (company: any): Promise<Company> => {
    try {
      const response = await api.post("/companies", { data: company });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar empresa');
    }
  },

  updateCompany: async (documentId: string, company: any): Promise<Company> => {
    try {
      console.log('CompanyService updateCompany - payload:', company);
      const response = await api.put(`/companies/${documentId}`, { data: company });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar empresa');
    }
  },

  deleteCompany: async (documentId: string): Promise<void> => {
    await api.delete(`/companies/${documentId}`);
  }
};
