import api from "../api";
import { buildGenericQueryString, FilterConfig, PaginatedResponse } from "../types";

// Interface do usuário atualizada
export interface User {
  id: number;
  username: string;
  email: string;
  provider: string;
  confirmed: boolean;
  blocked: boolean;
  name: string;
  phone_number: string;
  createdAt: string;
  updatedAt: string;
  address_street: string;
  address_number: string;
  address_postal_code: string;
  address_state_id: any;
  birth_date: string | null;
  last_login: string;
  type: 'company' | 'salesman' | 'admin';
  role: any;
  password?: string;
}

const filterConfig: FilterConfig<User> = {
  id: { operator: "$eq" },
  username: { operator: "$containsi" },
  email: { operator: "$containsi" },
  name: { operator: "$containsi" },
  blocked: { operator: "$eq" },
  type: { operator: "$eq" },
};

export const userService = {
  getUsers: async (filters?: Partial<User>, page = 1, pageSize = 10): Promise<PaginatedResponse<User>> => {
    const queryString =
      buildGenericQueryString<User>(filters,
        filterConfig,
        { page, pageSize },
      );
    const response = await api.get(`/users?populate=*&${queryString}`);
    return response.data;
  },

  getUser: async (id: number): Promise<User> => {
    const response = await api.get(`/users/${id}?populate=*`);
    return response.data;
  },

  createUser: async (user: Partial<User>): Promise<User> => {
    try {
      const response = await api.post("/users", { data: user });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao criar usuário');
    }
  },

  updateUser: async (id: number, user: Partial<User>): Promise<User> => {
    try {
      const response = await api.put(`/users/${id}`, user);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erro ao atualizar usuário');
    }
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
