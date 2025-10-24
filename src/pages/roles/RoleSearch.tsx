// src/pages/roles/RoleSearch.tsx

import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Shield, Trash } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";
import { roleService, Role } from "@/services/crud/roleService";

export default function RoleSearch() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const {
    data: rolesData,
    isLoading,
    error
  } = useQuery({
    queryKey: ["roles"],
    queryFn: () => roleService.getRoles(),
  });

  const deleteMutation = useMutation({
    mutationFn: roleService.deleteRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast({ title: "Sucesso", description: "Papel deletado com sucesso." });
    },
    onError: () => {
      toast({ title: "Erro", description: "Não foi possível deletar o papel.", variant: "destructive" });
    }
  });

  const handleNew = () => navigate("/role/new");

  const columns: CrudColumn<Role>[] = [
    { key: "id", header: "ID" },
    { key: "name", header: "Nome" },
    { key: "description", header: "Descrição" },
    //{ key: "type", header: "Tipo" },
  ];

  const actions: CrudAction<Role>[] = [
    {
      id: "updateRole",
      icon: <Pencil size={16} />,
      onClick: (role) => navigate(`/role/${role.id}`),
    },
    {
      id: "updateRole",
      icon: <Shield size={18} />,
      onClick: (role) => navigate(`/role/${role.id}/permissions`),
    },
    {
      id: "deleteRole",
      icon: <Trash size={16} />,
      onClick: (role) => deleteMutation.mutate(role.id),
      show: (role) => !["public", "authenticated"].includes(role.type),
    }
  ];

  const [searchTerm, setSearchTerm] = useState("");

  const handleQuickSearch = (value: string) => {
    setSearchTerm(value);
  };
    
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);

  useEffect(() => {
    if (!rolesData) {
      setFilteredRoles([]);
      return;
    }
    
    let filtered = rolesData.filter((role) => {
      if (searchTerm && 
          !role.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !role.description.toLowerCase().includes(searchTerm.toLowerCase()) &&
          !String(role.id).includes(searchTerm)) {
        return false;
      }
      
      return true;
    });
    
    setFilteredRoles(filtered);
  }, [rolesData, searchTerm]);

  return (
    <Layout>
      <CrudFormSearch
        title="Papéis & Permissões"
        data={filteredRoles}
        columns={columns}
        keyField="id"
        actions={actions}
        loading={isLoading}
        onNew={handleNew}
        pagination={{
          totalItems: rolesData?.length || 0,
          currentPage,
          pageSize: String(pageSize),
          onPageChange: setCurrentPage,
          onPageSizeChange: (value) => {
            setPageSize(Number(value));
            setCurrentPage(1);
          }
        }}
        createAction="createRole"
        destroyAction="deleteRole"
        permissionBase={{
          api: "plugin::users-permissions",
          controller: "role"
        }}
        onSearch={handleQuickSearch}
        searchValue={searchTerm}
        placeholder="Pesquisar papel"
      />
    </Layout>
  );
}
