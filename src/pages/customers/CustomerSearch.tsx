import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { CustomerSearchFilters } from "@/pages/customers/components/CustomerSearchFilters";
import { Customer, customerService } from "@/services/crud/customerService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";
import { applyDocumentMask } from "@/utils/masks";

const CustomerSearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<Customer[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<Customer> | null>(null);

  const {
    data: customersData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['customers', currentPage, pageSize, filters],
    queryFn: () => customerService.getCustomers(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!customersData) return;

    // Extract customers array from the response
    const customers = 'data' in customersData ? customersData.data : customersData as Customer[];

    if (!searchTerm) {
      setFilteredData(customers);
      return;
    }

    const filtered = customers.filter((customer) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        customer.name.toLowerCase().includes(searchLower) ||
        customer.cpf_cnpj.toLowerCase().includes(searchLower) ||
        customer.email?.toLowerCase().includes(searchLower) ||
        String(customer.id).includes(searchTerm)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, customersData]);

  const deleteCustomerMutation = useMutation({
    mutationFn: customerService.deleteCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast({
        title: "Cliente removido",
        description: "Cliente foi removido com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível remover o cliente.",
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

  const handleNewCustomer = () => {
    navigate('/customer/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const columns: CrudColumn<Customer>[] = [
    { key: 'id', header: 'ID', sortable: true },
    { key: 'name', header: 'Nome', sortable: true },
    { 
      key: 'cpf_cnpj', 
      header: 'CPF/CNPJ', 
      sortable: true,
      render: (customer) => applyDocumentMask(customer.cpf_cnpj)
    },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'phone_number', header: 'Telefone', sortable: true },
    {
      key: 'createdAt',
      header: 'Criado em',
      render: (customer) => customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : '-'
    }
  ];

  const actions: CrudAction<Customer>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (customer) => navigate(`/customer/${customer.documentId}`)
    },
    {
      id: 'delete',
      icon: <Trash size={16} />,
      onClick: (customer) => deleteCustomerMutation.mutate(customer.documentId)
    }
  ];

  // Ensure dataToDisplay is always Customer[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (customersData && 'data' in customersData ? customersData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Clientes"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewCustomer}
          destroyAction="delete"
          pagination={{
            totalItems: customersData && 'meta' in customersData ? customersData.meta.pagination.total : 0,
            currentPage,
            pageSize: String(pageSize),
            onPageChange: setCurrentPage,
            onPageSizeChange: (value) => {
              setPageSize(Number(value));
              setCurrentPage(1);
            }
          }}
          errorState={error ? (
            <div className="flex justify-center items-center p-8 text-red-600">
              Erro ao carregar os clientes: {error.message}
            </div>
          ) : undefined}
          permissionBase={{
            api: "api::customer",
            controller: "customer"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <CustomerSearchFilters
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

export default CustomerSearch;
