
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { theme } from '@/config/theme';
import { MainSidebar } from "./Sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const isMobile = useIsMobile();

  // Função para alternar visibilidade do sidebar
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 w-full">
      {/* Sidebar para desktop fixa, não rola junto com conteúdo */}
      {!isMobile ? (
        <div
          className={`transition-all duration-300 ease-in-out ${sidebarOpen ? 'w-64' : 'w-0'
            } flex-shrink-0 z-20 bg-white`}
        >
          {sidebarOpen && <MainSidebar />}
        </div>
      ) : null}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header simplificado */}
        <header className="h-16 flex items-center justify-between px-4 sm:px-6 bg-white border-b border-gray-200 shadow-sm z-10">
          <div className="flex items-center">
            {isMobile ? (
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="mr-4">
                    <Menu size={20} />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-64">
                  <MainSidebar />
                </SheetContent>
              </Sheet>
            ) : (
              <>
                <Button variant="ghost" size="icon" onClick={toggleSidebar} className="mr-4">
                  {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                </Button>
                {sidebarOpen ?<></>:
                  <>
                    <img
                      src={theme.assets.logo}
                      alt="DetraPay"
                      className="h-8 mr-8"
                      style={{ cursor: "pointer" }}
                    />
                  </>
                }
              </>
            )}
          </div>

          {/* Header vazio - logo e perfil foram movidos para o sidebar */}
          <div className="flex items-center gap-4">
            {/* Espaço reservado para futuras funcionalidades do header */}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
};
