import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { VehicleTypeSearchFilters } from "@/pages/vehicle-types/components/VehicleTypeSearchFilters";
import { vehicleTypeService, VehicleType } from "@/services/crud/vehicleTypeService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";

const VehicleTypeSearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<VehicleType[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<VehicleType> | null>(null);

  const {
    data: vehicleTypesData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['vehicleTypes', currentPage, pageSize, filters],
    queryFn: () => vehicleTypeService.getVehicleTypes(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!vehicleTypesData) return;

    // Extract vehicleTypes array from the response
    const vehicleTypes = 'data' in vehicleTypesData ? vehicleTypesData.data : vehicleTypesData as VehicleType[];

    if (!searchTerm) {
      setFilteredData(vehicleTypes);
      return;
    }

    const filtered = vehicleTypes.filter((vehicleType) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        vehicleType.name.toLowerCase().includes(searchLower) ||
        (vehicleType.description && vehicleType.description.toLowerCase().includes(searchLower)) ||
        String(vehicleType.id).includes(searchTerm)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, vehicleTypesData]);

  const updateVehicleTypeMutation = useMutation({
    mutationFn: ({ documentId, data }: { documentId: string; data: Partial<VehicleType> }) =>
      vehicleTypeService.updateVehicleType(documentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicleTypes'] });
      toast({
        title: "Status atualizado",
        description: "Status do tipo de veículo atualizado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status do tipo de veículo.",
        variant: "destructive",
      });
    }
  });

  const deleteVehicleTypeMutation = useMutation({
    mutationFn: vehicleTypeService.deleteVehicleType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vehicleTypes'] });
      toast({
        title: "Tipo de veículo excluído",
        description: "Tipo de veículo foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o tipo de veículo.",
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

  const handleStatusChange = (vehicleTypeDocumentId: string, is_active: boolean) => {
    updateVehicleTypeMutation.mutate({ documentId: vehicleTypeDocumentId, data: { is_active } });
  };

  const handleNewVehicleType = () => {
    navigate('/vehicle-type/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const columns: CrudColumn<VehicleType>[] = [
    { key: 'id', header: 'ID', sortable: true },
    { key: 'name', header: 'Nome', sortable: true },
    { key: 'description', header: 'Descrição', sortable: true },
    {
      key: 'createdAt',
      header: 'Criado em',
      render: (vehicleType) => new Date(vehicleType.createdAt).toLocaleDateString()
    }
  ];

  const actions: CrudAction<VehicleType>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (vehicleType) => navigate(`/vehicle-type/${vehicleType.documentId}`)
    },
    {
      id: 'delete',
      icon: <Trash size={16} />,
      onClick: (vehicleType) => deleteVehicleTypeMutation.mutate(vehicleType.documentId)
    }
  ];

  // Ensure dataToDisplay is always VehicleType[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (vehicleTypesData && 'data' in vehicleTypesData ? vehicleTypesData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Tipos de Veículo"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewVehicleType}
          destroyAction="delete"
          pagination={{
            totalItems: vehicleTypesData && 'meta' in vehicleTypesData ? vehicleTypesData.meta.pagination.total : 0,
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
              Erro ao carregar os tipos de veículo: {error.message}
            </div>
          ) : undefined}
          permissionBase={{
            api: "api::vehicle-type",
            controller: "vehicle-type"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <VehicleTypeSearchFilters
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

export default VehicleTypeSearch;
