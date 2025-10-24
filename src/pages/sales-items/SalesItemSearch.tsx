import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { SalesItemSearchFilters } from "@/pages/sales-items/components/SalesItemSearchFilters";
import { salesItemService, SalesItem } from "@/services/crud/salesItemService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";

const SalesItemSearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<SalesItem[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<SalesItem> | null>(null);

  const {
    data: salesItemsData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['sales-items', currentPage, pageSize, filters],
    queryFn: () => salesItemService.getSalesItems(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!salesItemsData) return;

    // Extract sales items array from the response
    const salesItems = 'data' in salesItemsData ? salesItemsData.data : salesItemsData as SalesItem[];

    if (!searchTerm) {
      setFilteredData(salesItems);
      return;
    }

    const filtered = salesItems.filter((item) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        item.name.toLowerCase().includes(searchLower) ||
        (item.description && item.description.toLowerCase().includes(searchLower)) ||
        String(item.id).includes(searchTerm) ||
        (item.vehicle_type_id && item.vehicle_type_id.name.toLowerCase().includes(searchLower)) ||
        (item.state_id && item.state_id.name.toLowerCase().includes(searchLower))
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, salesItemsData]);

  const deleteSalesItemMutation = useMutation({
    mutationFn: salesItemService.deleteSalesItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-items'] });
      toast({
        title: "Item de venda excluído",
        description: "Item de venda foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o item de venda.",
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

  const handleNewSalesItem = () => {
    navigate('/sales-item/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  };

  const columns: CrudColumn<SalesItem>[] = [
    { key: 'id', header: 'ID', sortable: true },
    { key: 'name', header: 'Nome', sortable: true },
    { 
      key: 'price', 
      header: 'Preço', 
      render: (item) => item.billing_type === 'fixed_value' ? 
        formatCurrency(item.price) : 
        `${item.price}%`,
      sortable: true 
    },
    { 
      key: 'billing_type', 
      header: 'Tipo de Cobrança', 
      render: (item) => item.billing_type === 'fixed_value' ? 'Valor Fixo' : 'Percentual',
      sortable: true 
    },
    {
      key: 'vehicle_type_id',
      header: 'Tipo de Veículo',
      render: (item) => item.vehicle_type_id?.name || 'N/A'
    },
    {
      key: 'state_id',
      header: 'Estado',
      render: (item) => item.state_id?.name || 'N/A'
    },
  ];

  const actions: CrudAction<SalesItem>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (item) => navigate(`/sales-item/${item.documentId}`) // Usando documentId
    },
    {
      id: 'delete',
      icon: <Trash size={16} />,
      onClick: (item) => deleteSalesItemMutation.mutate(item.documentId) // Usando documentId
    }
  ];

  // Ensure dataToDisplay is always SalesItem[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (salesItemsData && 'data' in salesItemsData ? salesItemsData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Itens de Venda"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewSalesItem}
          destroyAction="delete"
          pagination={{
            totalItems: salesItemsData && 'meta' in salesItemsData ? salesItemsData.meta.pagination.total : 0,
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
              Erro ao carregar os itens de venda: {error.message}
            </div>
          ) : undefined}
          permissionBase={{
            api: "api::sales-item",
            controller: "sales-item"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <SalesItemSearchFilters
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

export default SalesItemSearch;
