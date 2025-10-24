
import {
  LayoutDashboard,
  Calendar,
  UserCircle,
  Shield,
  LucideIcon,
  Building,
  Users,
  Camera,
  Box,
  Activity,
  CheckSquare,
  BookOpenCheck,
  ClipboardList,
  UserRound,
  Truck,
  MapPin,
  CreditCard,
  ShoppingCart,
  Receipt,
  ShoppingBag,
  Percent,
  Settings,
  FileText,
} from "lucide-react";

export interface MenuItem {
  path: string;
  label: string;
  icon: LucideIcon;
  permission: {
    api: string;
    controller: string;
    action: string;
  };
  requiresAdmin?: boolean;
  group: string;
}

export const menuItems: MenuItem[] = [
  {
    path: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    group: "PRINCIPAL",
    permission: {
      api: "plugin::users-permissions",
      controller: "user",
      action: "me"
    }
  },
  {
    path: "/sales-orders",
    label: "Pedidos",
    icon: ShoppingBag,
    group: "PEDIDOS E SERVIÇOS",
    permission: {
      api: "api::sales-order",
      controller: "sales-order",
      action: "find"
    }
  },
  {
    path: "/customers",
    label: "Clientes",
    icon: UserRound,
    group: "CADASTROS",
    permission: {
      api: "api::customer",
      controller: "customer",
      action: "find"
    }
  },
  {
    path: "/sales-items",
    label: "Itens de Venda",
    icon: ShoppingCart,
    group: "CADASTROS",
    permission: {
      api: "api::sales-item",
      controller: "sales-item",
      action: "find"
    }
  },
  {
    path: "/payment-methods",
    label: "Métodos de Pagamento",
    icon: CreditCard,
    group: "CADASTROS",
    permission: {
      api: "api::payment-method",
      controller: "payment-method",
      action: "find"
    }
  },
  {
    path: "/receivables",
    label: "Contas a Receber",
    icon: Receipt,
    group: "PEDIDOS E SERVIÇOS",
    permission: {
      api: "api::receivable",
      controller: "receivable",
      action: "find"
    }
  },
  {
    path: "/users",
    label: "Usuários",
    icon: UserCircle,
    group: "CADASTROS",
    permission: {
      api: "plugin::users-permissions",
      controller: "user",
      action: "find"
    }
  },
  {
    path: "/companies",
    label: "Concessionárias",
    icon: Building,
    group: "ADMINISTRAÇÃO",
    permission: {
      api: "api::company",
      controller: "company",
      action: "find"
    },
    //requiresAdmin: true
  },
  {
    path: "/roles",
    label: "Perfis de acesso",
    icon: Shield,
    group: "ADMINISTRAÇÃO",
    permission: {
      api: "plugin::users-permissions",
      controller: "role",
      action: "createRole"
    },
    //requiresAdmin: true
  },
  {
    path: "/vehicle-types",
    label: "Tipos de Veículo",
    icon: Truck,
    group: "ADMINISTRAÇÃO",
    permission: {
      api: "api::vehicle-type",
      controller: "vehicle-type",
      action: "find"
    },
    //requiresAdmin: true
  },
  {
    path: "/states",
    label: "Estados",
    icon: MapPin,
    group: "ADMINISTRAÇÃO",
    permission: {
      api: "api::state",
      controller: "state",
      action: "find"
    },
    //requiresAdmin: true
  },
];

export const menuService = {
  hasPermission: (
    userPermissions: any,
    permission: { api: string; controller: string; action: string }
  ): boolean => {
    try {
      const hasAccess = userPermissions?.[permission.api]?.controllers?.[permission.controller]?.[permission.action]?.enabled ?? false;
      return hasAccess;
    } catch (error) {
      return false;
    }
  },

  getAuthorizedMenuItems: (userPermissions: any, userType?: string): MenuItem[] => {
    return menuItems.filter(item => {
      // Verificar permissão básica
      const hasPermission = menuService.hasPermission(userPermissions, item.permission);
      
      // Se requer admin, verificar se o usuário é admin
      const adminCheck = item.requiresAdmin ? userType === 'admin' : true;
      
      // O usuário só pode acessar se tiver permissão E, quando necessário, for admin
      return hasPermission && adminCheck;
    });
  },

  getGroupedMenuItems: (userPermissions: any, userType?: string): Record<string, MenuItem[]> => {
    const authorizedItems = menuService.getAuthorizedMenuItems(userPermissions, userType);
    
    return authorizedItems.reduce((groups, item) => {
      const group = item.group;
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(item);
      return groups;
    }, {} as Record<string, MenuItem[]>);
  }
};
