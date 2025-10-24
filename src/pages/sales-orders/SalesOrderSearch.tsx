
import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { SalesOrderSearchFilters } from "@/pages/sales-orders/components/SalesOrderSearchFilters";
import { salesOrderService, SalesOrder } from "@/services/crud/salesOrderService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash, FileText } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

const SalesOrderSearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<SalesOrder[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<SalesOrder> | null>(null);

  const {
    data: salesOrdersData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['salesOrders', currentPage, pageSize, filters],
    queryFn: () => salesOrderService.getSalesOrders(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!salesOrdersData) return;

    // Extract salesOrders array from the response
    const salesOrders = 'data' in salesOrdersData ? salesOrdersData.data : salesOrdersData as SalesOrder[];

    if (!searchTerm) {
      setFilteredData(salesOrders);
      return;
    }

    const filtered = salesOrders.filter((salesOrder) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        String(salesOrder.id).includes(searchTerm) ||
        (salesOrder.status_in && salesOrder.status_in.toLowerCase().includes(searchLower)) ||
        String(salesOrder.vehicle_price).includes(searchTerm) ||
        String(salesOrder.original_amount).includes(searchTerm) ||
        String(salesOrder.current_amount).includes(searchTerm) ||
        (salesOrder.customer_id?.name && salesOrder.customer_id.name.toLowerCase().includes(searchLower)) ||
        (salesOrder.vehicle_type_id?.name && salesOrder.vehicle_type_id.name.toLowerCase().includes(searchLower))
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, salesOrdersData]);

  // Log para depurar os dados recebidos da API
  useEffect(() => {
    if (salesOrdersData && 'data' in salesOrdersData) {
      console.log("Dados de pedidos recebidos:", salesOrdersData.data);
      // Verificar especificamente os status
      const statuses = salesOrdersData.data.map(order => order.status_in);
      console.log("Status dos pedidos:", statuses);
    }
  }, [salesOrdersData]);

  const deleteSalesOrderMutation = useMutation({
    mutationFn: salesOrderService.deleteSalesOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['salesOrders'] });
      toast({
        title: "Pedido excluído",
        description: "Pedido foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o pedido.",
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

  const handleNewSalesOrder = () => {
    navigate('/sales-order/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const getStatusChip = (status: string) => {
    // Log para depurar o status recebido
    console.log(`Renderizando chip para status: "${status}"`);
    
    // Tratamento mais robusto para o status
    if (!status) {
      return <Badge variant="default">Indefinido</Badge>;
    }
    
    const statusLower = status.toLowerCase();
    
    switch (statusLower) {
      case 'authorized':
        return <Badge variant="success">Autorizado</Badge>;
      case 'pending':
        return <Badge variant="warning">Pendente</Badge>;
      case 'denied':
        return <Badge variant="destructive">Negado</Badge>;
      case 'paid':
        return <Badge variant="success">Pago</Badge>;
      case 'reversed':
        return <Badge variant="destructive">Estornado</Badge>;
      default:
        console.warn(`Status desconhecido encontrado: "${status}"`);
        return <Badge variant="default">{status}</Badge>;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const columns: CrudColumn<SalesOrder>[] = [
    { key: 'id', header: 'ID', sortable: true },
    {
      key: 'status_in',
      header: 'Status',
      sortable: true,
      render: (salesOrder) => {
        // Log adicional para depurar o objeto completo do pedido
        console.log("Dados do pedido ao renderizar status:", salesOrder);
        return getStatusChip(salesOrder.status_in);
      }
    },
    {
      key: 'billing_date',
      header: 'Data de Faturamento',
      sortable: true,
      render: (salesOrder) => salesOrder.billing_date ? format(new Date(salesOrder.billing_date), 'dd/MM/yyyy') : '-'
    },
    { 
      key: 'vehicle_price', 
      header: 'Preço do Veículo', 
      sortable: true,
      render: (salesOrder) => formatCurrency(Number(salesOrder.vehicle_price))
    },
    { 
      key: 'original_amount', 
      header: 'Valor Original', 
      sortable: true,
      render: (salesOrder) => formatCurrency(Number(salesOrder.original_amount))
    },
    { 
      key: 'current_amount', 
      header: 'Valor Atual', 
      sortable: true,
      render: (salesOrder) => formatCurrency(Number(salesOrder.current_amount))
    },
    {
      key: 'is_vehicle_financed',
      header: 'Financiado',
      render: (salesOrder) => salesOrder.is_vehicle_financed ? 'Sim' : 'Não'
    },
    {
      key: 'is_vehicle_special_plate',
      header: 'Placa Especial',
      render: (salesOrder) => salesOrder.is_vehicle_special_plate ? 'Sim' : 'Não'
    }
  ];

  const actions: CrudAction<SalesOrder>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (salesOrder) => navigate(`/sales-order/${salesOrder.documentId}`)
    },
    {
      id: 'delete',
      icon: <Trash size={16} />,
      onClick: (salesOrder) => deleteSalesOrderMutation.mutate(salesOrder.documentId)
    }
  ];

  // Ensure dataToDisplay is always SalesOrder[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (salesOrdersData && 'data' in salesOrdersData ? salesOrdersData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Pedidos"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewSalesOrder}
          destroyAction="delete"
          pagination={{
            totalItems: salesOrdersData && 'meta' in salesOrdersData ? salesOrdersData.meta.pagination.total : 0,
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
              Erro ao carregar os pedidos: {(error as Error).message}
            </div>
          ) : undefined}
          permissionBase={{
            api: "api::sales-order",
            controller: "sales-order"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <SalesOrderSearchFilters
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

export default SalesOrderSearch;
