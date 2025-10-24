
import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { CompanySearchFilters } from "@/pages/companies/components/CompanySearchFilters";
import { companyService, Company } from "@/services/crud/companyService";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash } from "lucide-react";
import { CrudFormSearch, CrudColumn, CrudAction } from "@/components/crud";
import { applyCnpjMask } from "@/utils/masks";

const CompanySearch = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [hasActiveFilters, setHasActiveFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<Company[]>([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Partial<Company> | null>(null);

  const {
    data: companiesData,
    isLoading,
    error
  } = useQuery({
    queryKey: ['companies', currentPage, pageSize, filters],
    queryFn: () => companyService.getCompanies(filters, currentPage, pageSize)
  });

  // Effect to filter data based on search term
  useEffect(() => {
    if (!companiesData) return;

    // Extract companies array from the response
    const companies = 'data' in companiesData ? companiesData.data : companiesData as Company[];

    if (!searchTerm) {
      setFilteredData(companies);
      return;
    }

    const filtered = companies.filter((company) => {
      const searchLower = searchTerm.toLowerCase();
      return (
        (company.trade_name && company.trade_name.toLowerCase().includes(searchLower)) ||
        (company.legal_name && company.legal_name.toLowerCase().includes(searchLower)) ||
        (company.cnpj && company.cnpj.toLowerCase().includes(searchLower)) ||
        (company.email && company.email.toLowerCase().includes(searchLower)) ||
        (company.phone_number && company.phone_number.toLowerCase().includes(searchLower)) ||
        (company.address_city && company.address_city.toLowerCase().includes(searchLower)) ||
        String(company.id).includes(searchTerm)
      );
    });

    setFilteredData(filtered);
  }, [searchTerm, companiesData]);

  const updateCompanyMutation = useMutation({
    mutationFn: ({ documentId, data }: { documentId: string; data: Partial<Company> }) =>
      companyService.updateCompany(documentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast({
        title: "Status atualizado",
        description: "Status da empresa atualizado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status da empresa.",
        variant: "destructive",
      });
    }
  });

  const deleteCompanyMutation = useMutation({
    mutationFn: companyService.deleteCompany,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast({
        title: "Empresa excluída",
        description: "Empresa foi excluída com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir a empresa.",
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

  const handleStatusChange = (companyDocumentId: string, is_active: boolean) => {
    updateCompanyMutation.mutate({ documentId: companyDocumentId, data: { is_active } });
  };

  const handleNewCompany = () => {
    navigate('/company/new');
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const columns: CrudColumn<Company>[] = [
    { key: 'id', header: 'ID', sortable: true },
    { key: 'trade_name', header: 'Nome Fantasia', sortable: true },
    { key: 'legal_name', header: 'Razão Social', sortable: true },
    { 
      key: 'cnpj', 
      header: 'CNPJ', 
      sortable: true,
      render: (company) => company.cnpj ? applyCnpjMask(company.cnpj) : ''
    },
    {
      key: 'state.abbreviation',
      header: 'Estado',
      render: (company) => company.address_state_id?.abbreviation
    }
  ];

  const actions: CrudAction<Company>[] = [
    {
      id: 'update',
      icon: <Pencil size={16} />,
      onClick: (company) => navigate(`/company/${company.documentId}`)
    },
    {
      id: 'delete',
      icon: <Trash size={16} />,
      onClick: (company) => deleteCompanyMutation.mutate(company.documentId)
    }
  ];

  // Ensure dataToDisplay is always Company[]
  const dataToDisplay = filteredData.length > 0 || searchTerm
    ? filteredData
    : (companiesData && 'data' in companiesData ? companiesData.data : []);

  return (
    <Layout>
      <div className="space-y-6">
        <CrudFormSearch
          title="Empresas"
          data={dataToDisplay}
          columns={columns}
          keyField="id"
          actions={actions}
          loading={isLoading}
          onNew={handleNewCompany}
          destroyAction="delete"
          pagination={{
            totalItems: companiesData && 'meta' in companiesData ? companiesData.meta.pagination.total : 0,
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
              Erro ao carregar as empresas: {(error as Error).message}
            </div>
          ) : undefined}
          permissionBase={{
            api: "api::company",
            controller: "company"
          }}
          filters={{
            show: showFilters,
            hasActiveFilters: hasActiveFilters,
            onToggle: () => setShowFilters((prev) => !prev),
            renderFilterContent: () => (
              <CompanySearchFilters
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

export default CompanySearch;
