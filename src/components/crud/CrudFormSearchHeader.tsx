import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Filter, Plus, Search, SlidersHorizontal } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Input } from "../ui/input";
import { CrudFormHeader } from "./CrudFormHeader";

interface CrudFormSearchHeaderProps {
  title: string;
  selectedCount?: number;
  hasActiveFilters?: boolean;
  onToggleFilters?: () => void;
  onNew?: () => void;
  showNewButton?: boolean;
  newButtonLabel?: string;
  onSearch?: (value: string) => void;
  searchValue?: string;
  placeholder?: string;
  showSearch?: boolean;
}

export const CrudFormSearchHeader: React.FC<CrudFormSearchHeaderProps> = ({
  title,
  selectedCount = 0,
  hasActiveFilters = false,
  onToggleFilters,
  onNew,
  showNewButton = true,
  newButtonLabel = "Novo",
  onSearch,
  searchValue = "",
  placeholder = "Pesquisar",
  showSearch = true,
}) => {
  const isMobile = useIsMobile();

  if (!title) return null;

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearch) {
      onSearch(e.target.value);
    }
  };

  return (
    <>
      <CrudFormHeader
        title={title}
        selectedCount={selectedCount}
      />
      <div className={`flex ${isMobile ? "flex-col gap-4" : "justify-between"} items-start md:items-center mb-5`}>
        {showSearch && onSearch && (
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div className="relative flex items-center w-full sm:w-auto">
              <Input
                type="text"
                placeholder={placeholder}
                className="w-full px-3 py-2 pr-10 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={searchValue}
                onChange={handleSearchChange}
              />
              <Search className="absolute right-3 h-4 w-4 text-gray-400" />
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          {onToggleFilters && (
            <Button
              variant="outline"
              size="sm"
              className="text-sm flex items-center gap-2"
              onClick={onToggleFilters}
            >
              <Filter className="h-4 w-4" />
              <span>Filtro</span>
              {hasActiveFilters && (
                <span className="ml-1 w-2 h-2 bg-blue-600 rounded-full" />
              )}
            </Button>
          )}
          {showNewButton && onNew && (
            <Button
              onClick={onNew}
              variant="primary"
              size="sm"
              className="text-sm flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              <span>{newButtonLabel}</span>
            </Button>
          )}
        </div>
      </div>
    </>
  );
};
