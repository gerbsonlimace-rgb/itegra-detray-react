
import React from "react";
import { LogOut, ChevronLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { menuService } from "@/services/menuService";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { theme } from '@/config/theme';


export const MainSidebar = () => {
  const { logout, permissions, loading, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const groupedMenuItems = React.useMemo(() => {
    if (!permissions) return {};
    return menuService.getGroupedMenuItems(permissions, user?.type);
  }, [permissions, user?.type]);

  if (loading) {
    return <div>Carregando...</div>;
  }

  if (!permissions) {
    return <div>Carregando permissões...</div>;
  }

  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name.split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Sidebar className="w-64 bg-white h-full border-r border-gray-200 flex flex-col">
      {/* Logo no topo */}
      <SidebarHeader className="p-4 border-b border-gray-200">
        <img
          src={theme.assets.logo}
          alt="DetraPay"
          className="h-8 mr-8"
          onClick={() => navigate('/')}
          style={{ cursor: "pointer" }}
        />
      </SidebarHeader>

      <SidebarContent className="flex-1 py-4">
        {Object.entries(groupedMenuItems).map(([groupName, items]) => (
          <SidebarGroup key={groupName} className="mb-6">
            <SidebarGroupLabel className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {groupName}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={index}>
                      <SidebarMenuButton
                        onClick={() => navigate(item.path)}
                        className={`flex items-center w-full px-4 py-2.5 transition-colors text-sm ${location.pathname === item.path
                          ? 'bg-blue-50 text-blue-800 border-l-4 border-blue-700 font-medium'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                          }`}
                      >
                        <Icon size={18} className={`mr-3 ${location.pathname === item.path
                          ? 'text-blue-800'
                          : 'text-gray-500'
                          }`} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* Perfil do usuário no rodapé */}
      <SidebarFooter className="border-t border-gray-200 p-4">
        <div className="flex items-center space-x-3 mb-4">
          <Link to="/profile" className="block hover:bg-gray-100 rounded-lg transition-colors duration-150 p-1">
            <Avatar className="h-10 w-10 bg-blue-100 text-blue-800">
              <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.name || "Usuário"}</p>
            <p className="text-xs text-gray-500 truncate">{user?.role?.name || ""}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            className="h-8 w-8 text-gray-500 hover:text-gray-700"
          >
            <LogOut size={16} className="rotate-180" />
          </Button>
        </div>
        v2025.06.10.b2
      </SidebarFooter>
    </Sidebar>
  );
};
