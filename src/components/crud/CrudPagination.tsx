
import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CrudPaginationProps {
  totalItems: number;
  currentPage: number;
  itemsPerPage: string;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (value: string) => void;
  pageSizeOptions?: string[];
}

export const CrudPagination: React.FC<CrudPaginationProps> = ({
  totalItems,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  pageSizeOptions = ["5", "10", "20", "50"],
}) => {
  const isMobile = useIsMobile();
  const startIndex = ((currentPage - 1) * Number(itemsPerPage)) + 1;
  const endIndex = Math.min(startIndex + Number(itemsPerPage) - 1, totalItems);
  const totalPages = Math.ceil(totalItems / Number(itemsPerPage));

  return (
    <div
      className={`flex ${isMobile ? "flex-col gap-4" : "items-center justify-between"} px-4 py-4 border-t`}
    >
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span>Visualizações por página</span>
        <Select value={itemsPerPage} onValueChange={onItemsPerPageChange}>
          <SelectTrigger className="w-[70px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizeOptions.map((option) => (
              <SelectItem key={option} value={option}>{option}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-sm text-gray-600">
          {totalItems === 0 ? "0 itens" : `${startIndex}-${endIndex} de ${totalItems} itens`}
        </div>
        
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft size={16} />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
};
