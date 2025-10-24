import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { StateSearchFilters } from "@/pages/states/components/StateSearchFilters";
import { stateService, State } from "@/services/crud/stateService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";

const StateSearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<State[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<State> | null>(null);

  const {
    data: statesData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['states', currentPage, pageSize, filters],
    queryFn: () => stateService.getStates(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!statesData) return;

    // Extract states array from the response
    const states = 'data' in statesData ? statesData.data : [];

    if (!searchTerm) {
      setFilteredData(states);
      return;
    }

    const filtered = states.filter((state) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        state.name.toLowerCase().includes(searchLower) ||
        state.abbreviation.toLowerCase().includes(searchLower) ||
        String(state.id).includes(searchTerm)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, statesData]);

  const deleteStateMutation = useMutation({
    mutationFn: stateService.deleteState,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['states'] });
      toast({
        title: "Estado excluído",
        description: "Estado foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o estado.",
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

  const handleNewState = () => {
    navigate('/state/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const columns: CrudColumn<State>[] = [
    { key: 'id', header: 'ID', sortable: true },
    { key: 'name', header: 'Nome', sortable: true },
    { key: 'abbreviation', header: 'UF', sortable: true },
    {
      key: 'createdAt',
      header: 'Criado em',
      render: (state) => new Date(state.createdAt).toLocaleDateString()
    }
  ];

  const actions: CrudAction<State>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (state) => navigate(`/state/${state.documentId}`)
    },
    {
      id: 'delete',
      icon: <Trash size={16} />,
      onClick: (state) => deleteStateMutation.mutate(state.documentId)
    }
  ];

  // Ensure dataToDisplay is always State[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (statesData && 'data' in statesData ? statesData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Estados"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewState}
          destroyAction="delete"
          pagination={{
            totalItems: statesData && 'meta' in statesData ? statesData.meta.pagination.total : 0,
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
              Erro ao carregar os estados: {error instanceof Error ? error.message : 'Erro desconhecido'}
            </div>
          ) : undefined}
          permissionBase={{
            api: "api::state",
            controller: "state"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <StateSearchFilters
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

export default StateSearch;
