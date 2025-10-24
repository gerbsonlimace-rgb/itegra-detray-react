
import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { ReceivableSearchFilters } from "@/pages/receivables/components/ReceivableSearchFilters";
import { receivableService, Receivable } from "@/services/crud/receivableService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash, Receipt } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

const ReceivableSearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<Receivable[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<Receivable> | null>(null);

  const {
    data: receivablesData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['receivables', currentPage, pageSize, filters],
    queryFn: () => receivableService.getReceivables(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!receivablesData) return;

    // Extract receivables array from the response
    const receivables = 'data' in receivablesData ? receivablesData.data : receivablesData as Receivable[];

    if (!searchTerm) {
      setFilteredData(receivables);
      return;
    }

    const filtered = receivables.filter((receivable) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (receivable.document_number && receivable.document_number.toLowerCase().includes(searchLower)) ||
        (receivable.card_brand && receivable.card_brand.toLowerCase().includes(searchLower)) ||
        (receivable.authorization_code && receivable.authorization_code.toLowerCase().includes(searchLower)) ||
        String(receivable.id).includes(searchTerm) ||
        String(receivable.amount).includes(searchTerm) ||
        (receivable.payment_method_id?.name && receivable.payment_method_id.name.toLowerCase().includes(searchLower))
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, receivablesData]);

  const deleteReceivableMutation = useMutation({
    mutationFn: receivableService.deleteReceivable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receivables'] });
      toast({
        title: "Recebimento excluído",
        description: "Recebimento foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o recebimento.",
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

  const handleNewReceivable = () => {
    navigate('/receivable/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid': return 'Pago';
      case 'pending': return 'Pendente';
      case 'reversed': return 'Estornado';
      default: return status;
    }
  };

  const getStatusChip = (status: string) => {
    let variant: "default" | "success" | "destructive" | "outline" | "warning" | "secondary" | "info" = "default";
    
    switch (status) {
      case 'paid':
        variant = "success"; // Verde para pago
        return <Badge variant={variant}>Pago</Badge>;
      case 'pending':
        variant = "warning"; // Amarelo para pendente
        return <Badge variant={variant}>Pendente</Badge>;
      case 'reversed':
        variant = "destructive"; // Vermelho para estornado
        return <Badge variant={variant}>Estornado</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const columns: CrudColumn<Receivable>[] = [
    { key: 'id', header: 'ID', sortable: true },
    { key: 'document_number', header: 'Nº Documento', sortable: true },
    { 
      key: 'amount', 
      header: 'Valor', 
      sortable: true,
      render: (receivable) => formatCurrency(Number(receivable.amount))
    },
    {
      key: 'status_in',
      header: 'Status',
      sortable: true,
      render: (receivable) => getStatusChip(receivable.status_in)
    },
    {
      key: 'payment_method_id',
      header: 'Meio de Pagamento',
      render: (receivable) => receivable.payment_method_id?.name || '-'
    },
    {
      key: 'payment_date',
      header: 'Data de Pagamento',
      sortable: true,
      render: (receivable) => receivable.payment_date ? format(new Date(receivable.payment_date), 'dd/MM/yyyy') : '-'
    },
    { key: 'card_brand', header: 'Bandeira', sortable: true },
    { key: 'installments', header: 'Parcelas', sortable: true }
  ];

  const actions: CrudAction<Receivable>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (receivable) => navigate(`/receivable/${receivable.documentId}`)
    },
    {
      id: 'delete',
      icon: <Trash size={16} />,
      onClick: (receivable) => deleteReceivableMutation.mutate(receivable.documentId)
    }
  ];

  // Ensure dataToDisplay is always Receivable[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (receivablesData && 'data' in receivablesData ? receivablesData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Contas a Receber"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewReceivable}
          destroyAction="delete"
          pagination={{
            totalItems: receivablesData && 'meta' in receivablesData ? receivablesData.meta.pagination.total : 0,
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
              Erro ao carregar os recebimentos: {(error as Error).message}
            </div>
          ) : undefined}
          permissionBase={{
            api: "api::receivable",
            controller: "receivable"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <ReceivableSearchFilters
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

export default ReceivableSearch;
