import React, { createContext, useState, useEffect, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/auth";
import { useToast } from "@/components/ui/use-toast";

interface User {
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
  type?: string; // Adicionar propriedade type para verificar se é admin
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  permissions: any;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: false,
  login: async () => { },
  logout: () => { },
  isAuthenticated: false,
  permissions: null
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  const loadUser = async () => {
    setLoading(true);
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);

      if (currentUser?.role?.id) {
        await loadPermissions(currentUser.role.id);
      }

      localStorage.setItem("user", JSON.stringify(currentUser));
    } catch (error) {
      if (error.response?.status === 403) {
        logout();
        return;
      }

      const storedUser = localStorage.getItem("user");
      const storedPermissions = localStorage.getItem("permissions");

      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        console.log("[Auth] Usuário recuperado do localStorage:", parsedUser);
        if (storedPermissions) {
          const parsedPerms = JSON.parse(storedPermissions);
          setPermissions(parsedPerms);
        }
      } else {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const loadPermissions = async (roleId: number) => {
    try {
      const roleDetails = await authService.getRoleWithPermissions(roleId);
      setPermissions(roleDetails.permissions);
    } catch (error) {
      console.error('Failed to load permissions:', error);
      setPermissions(null);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (identifier: string, password: string) => {
    try {
      setLoading(true);
      const response = await authService.login({ identifier, password });  
      localStorage.setItem("token", response.jwt);
      const currentUser = await authService.getCurrentUser();
      localStorage.setItem("user", JSON.stringify(currentUser));
      setUser(currentUser);
  
      if (currentUser?.role?.id) {
        await loadPermissions(currentUser.role.id);
      }
  
      toast({
        title: "Login sucesso",
        description: `Seja bem-vindo, ${currentUser.name || currentUser.username}!`,
      });
  
      navigate("/");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login falhou",
        description: error.response?.data?.error?.message || "Credenciais inválidas. Tente novamente.",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const logout = () => {
    authService.logout();
    setUser(null);
    setPermissions(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("permissions");
    navigate("/login");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
        permissions
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
