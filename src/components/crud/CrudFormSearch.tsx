
import React, { useState, ReactNode } from "react";
import { CrudTable, CrudColumn, CrudAction } from "./CrudTable";
import { CrudPagination } from "./CrudPagination";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { menuService } from "@/services/menuService";
import { CrudFormSearchHeader } from "./CrudFormSearchHeader";

interface CrudFormSearchProps<T> {
  title: string;
  data: T[];
  columns: CrudColumn<T>[];
  keyField: keyof T;
  actions?: CrudAction<T>[];
  loading?: boolean;
  pagination?: {
    totalItems: number;
    currentPage: number;
    pageSize: string;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: string) => void;
  };
  filters?: {
    show: boolean;
    hasActiveFilters: boolean;
    onToggle: () => void;
    renderFilterContent: () => ReactNode;
  };
  onSearch?: (value: string) => void;
  searchValue?: string;
  placeholder?: string;
  showSearch?: boolean;
  onNew?: () => void;
  destroyAction?: string;
  createAction?: string;
  newButtonLabel?: string;
  showNewButton?: boolean;
  enableRowSelection?: boolean;
  switchField?: keyof T | null;
  onStatusChange?: (id: string, value: boolean) => void;
  renderMobileCard?: (item: T) => ReactNode;
  emptyState?: ReactNode;
  errorState?: ReactNode;
  permissionBase?: {
    api: string;
    controller: string;
  };
}

export function CrudFormSearch<T>({
  title,
  data,
  columns,
  keyField,
  actions = [],
  loading = false,
  pagination,
  filters,
  onSearch,
  searchValue = "",
  placeholder = "Pesquisar",
  showSearch = true,
  onNew,
  newButtonLabel = "Novo",
  createAction = "create",
  destroyAction = "delete",
  showNewButton = true,
  enableRowSelection = true,
  switchField = null,
  onStatusChange,
  renderMobileCard,
  emptyState,
  errorState,
  permissionBase,
}: CrudFormSearchProps<T>) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const { permissions } = useAuth();

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(data.map(item => String(item[keyField])));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectRow = (id: string) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(itemId => itemId !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  // Check permissions based on action
  const hasPermission = (action: string): boolean => {
    if (!permissionBase || !permissions) return true;
    
    return menuService.hasPermission(permissions, {
      api: permissionBase.api,
      controller: permissionBase.controller,
      action: action
    });
  };

  // Filter actions based on permissions
  const filteredActions = permissionBase 
    ? actions.map(action => {
        const permissionAction = action.id;
        
        return {
          ...action,
          show: (item) => {
            const baseShow = action.show ? action.show(item) : true;
            return baseShow && hasPermission(permissionAction);
          }
        };
      })
    : actions;

  // Check if user has permission to create new items
  const canCreateNew = !permissionBase || hasPermission(createAction);

  return (
    <div className="space-y-6">
      <CrudFormSearchHeader
        title={title}
        selectedCount={selectedItems.length}
        hasActiveFilters={filters?.hasActiveFilters || false}
        onToggleFilters={filters?.onToggle}
        onNew={canCreateNew ? onNew : undefined}
        showNewButton={showNewButton && canCreateNew}
        newButtonLabel={newButtonLabel}
        onSearch={onSearch}
        searchValue={searchValue}
        placeholder={placeholder}
        showSearch={showSearch}
      />

      {filters?.show && filters.renderFilterContent()}
      
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <span>Carregando...</span>
            </div>
          ) : errorState ? (
            errorState
          ) : data.length === 0 ? (
            emptyState || (
              <div className="flex justify-center items-center p-8 text-gray-500">
                Nenhum item encontrado
              </div>
            )
          ) : (
            <>
              <CrudTable
                data={data}
                columns={columns}
                keyField={keyField}
                actions={filteredActions}
                selectedItems={selectedItems}
                sortColumn={sortColumn}
                sortDirection={sortDirection}
                enableRowSelection={enableRowSelection}
                switchField={switchField}
                destroyAction={destroyAction}
                onSort={handleSort}
                onSelectAll={handleSelectAll}
                onSelectRow={handleSelectRow}
                onStatusChange={onStatusChange}
                renderMobileCard={renderMobileCard}
              />
              
              {pagination && (
                <CrudPagination
                  totalItems={pagination.totalItems}
                  currentPage={pagination.currentPage}
                  itemsPerPage={pagination.pageSize}
                  onPageChange={pagination.onPageChange}
                  onItemsPerPageChange={pagination.onPageSizeChange}
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
