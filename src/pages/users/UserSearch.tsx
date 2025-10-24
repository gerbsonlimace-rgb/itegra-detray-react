// src/pages/users/UserSearch.tsx

import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { UserSearchFilters } from "@/pages/users/components/UserSearchFilters";
import { userService, User} from "@/services/crud/userService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";
import { applyDocumentMask } from "@/utils/masks";

const UserSearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<User[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<User> | null>(null);

  const {
    data: usersData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['users', currentPage, pageSize, filters],
    queryFn: () => userService.getUsers(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!usersData) return;

    // Extract users array from the response
    const users = 'data' in usersData ? usersData.data : usersData as User[];

    if (!searchTerm) {
      setFilteredData(users);
      return;
    }

    const filtered = users.filter((user) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        user.username.toLowerCase().includes(searchLower) ||
        user.name.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        String(user.id).includes(searchTerm)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, usersData]);

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<User> }) =>
      userService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Status updated",
        description: "User status updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Unable to update user status.",
        variant: "destructive",
      });
    }
  });

  const deleteUserMutation = useMutation({
    mutationFn: userService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "User deleted",
        description: "User has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Unable to delete the user.",
        variant: "destructive",
      });
    }
  });

  const handleFilter = (values: any) => {
    const cleanedValues = Object.fromEntries(
      Object.entries(values).filter(([_, value]) =>
        value !== "" && value !== undefined && value !== null
      )
    );

    setFilters(Object.keys(cleanedValues).length > 0 ? cleanedValues : null);
    setCurrentPage(1);
    setHasActiveFilters(Object.keys(cleanedValues).length > 0);
  };

  const handleClearFilters = () => {
    setFilters(null);
    setHasActiveFilters(false);
    setCurrentPage(1);
  };

  const handleStatusChange = (userId: string, blocked: boolean) => {
    updateUserMutation.mutate({ id: Number(userId), data: { blocked } });
  };

  const handleNewUser = () => {
    navigate('/user/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const columns: CrudColumn<User>[] = [
    { key: 'id', header: 'ID', sortable: true },
    { 
      key: 'username', 
      header: 'CPF/CNPJ', 
      sortable: true,
      render: (user) => {
        return applyDocumentMask(user.username);
      }
    },
    { key: 'name', header: 'Nome completo', sortable: true },
    { key: 'email', header: 'Email', sortable: true },
    {
      key: 'address_state_id',
      header: 'Estado',
      render: (item) => item.address_state_id?.name || 'N/A'
    },
  ];

  const actions: CrudAction<User>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (user) => navigate(`/user/${user.id}`)
    },
    {
      id: 'destroy',
      icon: <Trash size={16} />,
      onClick: (user) => deleteUserMutation.mutate(user.id)
    }
  ];

  // Ensure dataToDisplay is always User[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (usersData && 'data' in usersData ? usersData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Usuários"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewUser}
          destroyAction="destroy"
          pagination={{
            totalItems: usersData && 'meta' in usersData ? usersData.meta.pagination.total : 0,
            currentPage,
            pageSize: String(pageSize),
            onPageChange: setCurrentPage,
            onPageSizeChange: (value) => {
              setPageSize(Number(value));
              setCurrentPage(1);
            }
          }}
          switchField="blocked"
          onStatusChange={handleStatusChange}
          errorState={error ? (
            <div className="flex justify-center items-center p-8 text-red-600">
              Erro ao carregar os usuários: {error.message}
            </div>
          ) : undefined}
          permissionBase={{
            api: "plugin::users-permissions",
            controller: "user"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <UserSearchFilters
                onFilter={handleFilter}
                onClear={handleClearFilters}
              />
            )
          }}
          onSearch={handleSearch}
          searchValue={searchTerm}
        />
      </div>
    </Layout>
  );
};

export default UserSearch;
