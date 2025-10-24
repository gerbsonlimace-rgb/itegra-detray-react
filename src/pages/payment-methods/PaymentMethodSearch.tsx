import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { PaymentMethodSearchFilters } from "@/pages/payment-methods/components/PaymentMethodSearchFilters";
import { paymentMethodService, PaymentMethod } from "@/services/crud/paymentMethodService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";

const PaymentMethodSearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<PaymentMethod[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<PaymentMethod> | null>(null);

  const {
    data: paymentMethodsData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['payment-methods', currentPage, pageSize, filters],
    queryFn: () => paymentMethodService.getPaymentMethods(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!paymentMethodsData) return;

    // Extract payment methods array from the response
    const paymentMethods = 'data' in paymentMethodsData ? paymentMethodsData.data : paymentMethodsData as PaymentMethod[];

    if (!searchTerm) {
      setFilteredData(paymentMethods);
      return;
    }

    const filtered = paymentMethods.filter((paymentMethod) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        paymentMethod.name.toLowerCase().includes(searchLower) ||
        String(paymentMethod.id).includes(searchTerm)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, paymentMethodsData]);

  const updatePaymentMethodMutation = useMutation({
    mutationFn: ({ documentId, data }: { documentId: string; data: Partial<PaymentMethod> }) =>
      paymentMethodService.updatePaymentMethod(documentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
      toast({
        title: "Status atualizado",
        description: "Status do método de pagamento atualizado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status do método de pagamento.",
        variant: "destructive",
      });
    }
  });

  const deletePaymentMethodMutation = useMutation({
    mutationFn: paymentMethodService.deletePaymentMethod,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
      toast({
        title: "Método de pagamento excluído",
        description: "Método de pagamento foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o método de pagamento.",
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

  const handleStatusChange = (paymentMethodId: string, is_active: boolean) => {
    const item = dataToDisplay.find(item => item.id.toString() === paymentMethodId);
    if (item) {
      updatePaymentMethodMutation.mutate({ 
        documentId: item.documentId, 
        data: { is_active } 
      });
    }
  };

  const handleNewPaymentMethod = () => {
    navigate('/payment-method/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const columns: CrudColumn<PaymentMethod>[] = [
    { key: 'id', header: 'ID', sortable: true },
    { key: 'name', header: 'Nome', sortable: true },
    { 
      key: 'is_online_payment', 
      header: 'Pagamento Online', 
      render: (item) => item.is_online_payment ? 'Sim' : 'Não',
      sortable: true 
    },
    { key: 'max_installments', header: 'Parcelas Máx.', sortable: true },
    { 
      key: 'interest_tax', 
      header: 'Taxa de Juros', 
      render: (item) => `${Number(item.interest_tax).toLocaleString('pt-BR')}%`,
      sortable: true 
    },
    {
      key: 'createdAt',
      header: 'Criado em',
      render: (item) => new Date(item.createdAt).toLocaleDateString()
    }
  ];

  const actions: CrudAction<PaymentMethod>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (paymentMethod) => navigate(`/payment-method/${paymentMethod.documentId}`)
    },
    {
      id: 'delete',
      icon: <Trash size={16} />,
      onClick: (paymentMethod) => deletePaymentMethodMutation.mutate(paymentMethod.documentId)
    }
  ];

  // Ensure dataToDisplay is always PaymentMethod[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (paymentMethodsData && 'data' in paymentMethodsData ? paymentMethodsData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Métodos de Pagamento"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewPaymentMethod}
          destroyAction="delete"
          pagination={{
            totalItems: paymentMethodsData && 'meta' in paymentMethodsData ? paymentMethodsData.meta.pagination.total : 0,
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
              Erro ao carregar os métodos de pagamento: {error.message}
            </div>
          ) : undefined}
          permissionBase={{
            api: "api::payment-method",
            controller: "payment-method"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <PaymentMethodSearchFilters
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

export default PaymentMethodSearch;
