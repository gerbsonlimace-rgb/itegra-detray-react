import { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { menuService } from "@/services/menuService";

interface PermissionRouteProps {
  children?: ReactNode;
  permission: {
    api: string;
    controller: string;
    action: string;
  };
  requiresAdmin?: boolean; // Nova propriedade para indicar se a rota requer admin
}

export const PermissionRoute = ({ children, permission, requiresAdmin = false }: PermissionRouteProps) => {
  const { permissions, loading, user } = useAuth();
  
  if (loading) {
    return <div>Carregando...</div>;
  }

  if (!permissions) {
    return <Navigate to="/login" replace />;
  }

  const hasPermission = menuService.hasPermission(permissions, permission);
  
  // Verificação adicional para admin, quando necessário
  const isAdmin = requiresAdmin ? user?.type === 'admin' : true;

  if (!hasPermission || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
