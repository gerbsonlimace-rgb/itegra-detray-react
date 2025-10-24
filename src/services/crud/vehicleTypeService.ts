import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

export interface VehicleType {
  id: number;
  documentId: string;
  name: string;
  description: string;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

const filterConfig: FilterConfig<VehicleType> = {
  id: { operator: "$eq" },
  name: { operator: "$containsi" },
  description: { operator: "$containsi" },
  is_active: { operator: "$eq" },
};

export const vehicleTypeService = {
  getVehicleTypes: async (filters?: Partial<VehicleType>, page = 1, pageSize = 10): Promise<PaginatedResponse<VehicleType>> => {
    console.log("Service: Buscando tipos de veículo com filtros:", filters);
    try {
      const queryString =
        buildGenericQueryString<VehicleType>(filters,
          filterConfig,
          { page, pageSize },
        );
      console.log("Service: Query string gerada:", queryString);
      const response = await api.get(`/vehicle-types?${queryString}`);
      console.log("Service: Resposta de tipos de veículo:", response.data);
      return response.data;
    } catch (error) {
      console.error("Service: Erro ao buscar tipos de veículo:", error);
      // Retornar um objeto vazio no formato esperado para não quebrar a aplicação
      return { data: [], meta: { pagination: { total: 0, page, pageSize, pageCount: 0 } } };
    }
  },

  getVehicleType: async (documentId: string): Promise<VehicleType> => {
    const response = await api.get(`/vehicle-types/${documentId}`);
    return response.data.data;
  },

  createVehicleType: async (vehicleType: any): Promise<VehicleType> => {
    try {
      const response = await api.post("/vehicle-types", { data: vehicleType});
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar tipo de veículo');
    }
  },

  updateVehicleType: async (documentId: string, vehicleType: any): Promise<VehicleType> => {
    try {
      const response = await api.put(`/vehicle-types/${documentId}`, { data: vehicleType});
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar tipo de veículo');
    }
  },

  deleteVehicleType: async (documentId: string): Promise<void> => {
    await api.delete(`/vehicle-types/${documentId}`);
  }
};
