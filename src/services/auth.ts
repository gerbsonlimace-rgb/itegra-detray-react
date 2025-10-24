import api from "./api";

interface LoginCredentials {
  identifier: string;
  password: string;
}

interface LoginResponse {
  jwt: string;
  user: UserInfo;  // Alterado para usar a mesma interface UserInfo
}

interface UserInfo {
  id: number;
  username: string;
  email: string;
  provider: string;
  confirmed: boolean;
  blocked: boolean;
  name: string;
  phoneNumber: string;
  createdAt: string;
  updatedAt: string;
  role: {
    id: number;
    name: string;
    description: string;
    type: string;
    createdAt: string;
    updatedAt: string;
  };
}

interface RolePermission {
  action: string;
  subject: string;
  fields: string[];
  conditions: any[];
}

interface Permission {
  enabled: boolean;
  policy: string;
}

interface ControllerPermissions {
  [key: string]: Permission;
}

interface ApiController {
  [key: string]: {
    [key: string]: Permission;
  };
}

interface ApiPermissions {
  controllers: ApiController;
}

interface RolePermissions {
  [key: string]: {
    controllers: {
      [key: string]: {
        [key: string]: Permission;
      };
    };
  };
}

interface Role {
  id: number;
  name: string;
  description: string;
  type: string;
  createdAt: string;
  updatedAt: string;
  permissions: RolePermissions;
}

interface PasswordChangeData {
  currentPassword: string;
  password: string;
  passwordConfirmation: string;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>("/auth/local", credentials);
    return response.data;
  },
  
  forgotPassword: async (email: string): Promise<void> => {
    await api.post("/auth/forgot-password", { email });
  },
  
  resetPassword: async (code: string, password: string, passwordConfirmation: string): Promise<void> => {
    await api.post("/auth/reset-password", {
      code,
      password,
      passwordConfirmation,
    });
  },
  
  getCurrentUser: async (): Promise<UserInfo> => {
    try {
      const response = await api.get<UserInfo>("/users/me?populate=role");
      return response.data; // Não precisa acessar .data.data pois a resposta já está correta
    } catch (error) {
      console.error('getCurrentUser error:', error);
      return null;
      //throw error;
    }
  },
  
  updateUser: async (id: number, data: Partial<UserInfo>): Promise<UserInfo> => {
    const response = await api.put<UserInfo>(`/users/${id}`, data);
    // Após atualizar, busca dados atualizados
    await authService.getCurrentUser();
    return response.data;
  },

  changePassword: async (userId: number, data: PasswordChangeData): Promise<void> => {
    await api.post(`/users/${userId}/change-password`, data);
  },

  getRoles: async (): Promise<Array<{ id: number; name: string; type: string }>> => {
    const response = await api.get("/users-permissions/roles");
    return response.data.roles;
  },

  getRoleWithPermissions: async (roleId: number): Promise<Role> => {
    const response = await api.get(`/users-permissions/roles/${roleId}`);
    return response.data.role;
  },

  getPermissions: async (): Promise<RolePermissions> => {
    const response = await api.get(`/users-permissions/permissions`);
    return response.data.permissions;
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  isAuthenticated: (): boolean => {
    const token = localStorage.getItem("token");
    return !!token;
  }
};
