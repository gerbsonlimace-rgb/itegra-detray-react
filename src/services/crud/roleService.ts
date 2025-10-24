
import api from "../api";

export interface Role {
  id: number;
  name: string;
  description: string;
  type: string;
  permissions: Record<string, any>;
  users: any[];
}

export const roleService = {
  getRoles: async (): Promise<Role[]> => {
    const res = await api.get("/users-permissions/roles");
    return res.data.roles;
  },

  getRole: async (id: number): Promise<Role> => {
    const res = await api.get(`/users-permissions/roles/${id}`);
    return res.data.role;
  },

  createRole: async (data: Partial<Role>): Promise<Role> => {
    const res = await api.post("/users-permissions/roles", data);
    return res.data.role;
  },

  updateRole: async (id: number, data: Partial<Role>): Promise<Role> => {
    const res = await api.put(`/users-permissions/roles/${id}`, data);
    return res.data.role;
  },

  deleteRole: async (id: number): Promise<void> => {
    await api.delete(`/users-permissions/roles/${id}`);
  },

  updateRolePermissions: async (
    id: number,
    role: { name: string; description: string; permissions: Record<string, any> }
  ): Promise<Role> => {
    const res = await api.put(`/users-permissions/roles/${id}`, role);
    return res.data.role;
  }
};
