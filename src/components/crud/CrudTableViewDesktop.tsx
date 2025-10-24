import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { CrudColumn, CrudAction } from "./types";

interface CrudTableViewDesktopProps<T> {
  data: T[];
  columns: CrudColumn<T>[];
  keyField: keyof T;
  actions?: CrudAction<T>[];
  selectedItems: string[];
  sortColumn?: string | null;
  sortDirection?: "asc" | "desc";
  enableRowSelection?: boolean;
  switchField?: keyof T | null;
  destroyAction?: String;
  onSort?: (column: string) => void;
  onSelectAll?: (checked: boolean) => void;
  onSelectRow?: (id: string) => void;
  onStatusChange?: (id: string, value: boolean) => void;
  setItemToDelete: (id: string | null) => void;
}

export function CrudTableViewDesktop<T>({
  data,
  columns,
  keyField,
  actions = [],
  selectedItems,
  sortColumn = null,
  sortDirection = "asc",
  enableRowSelection = true,
  switchField = null,
  destroyAction = "destroy",
  onSort,
  onSelectAll,
  onSelectRow,
  onStatusChange,
  setItemToDelete,
}: CrudTableViewDesktopProps<T>) {
  const sortedData = React.useMemo(() => {
    if (!sortColumn) return data;

    const sorted = [...data].sort((a, b) => {
      const getValue = (obj: any, path: string) =>
        path.split('.').reduce((acc, part) => acc?.[part], obj);

      const aValue = getValue(a, sortColumn);
      const bValue = getValue(b, sortColumn);

      if (aValue == null) return 1;
      if (bValue == null) return -1;

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }

      return sortDirection === "asc"
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });

    return sorted;
  }, [data, sortColumn, sortDirection]);

  return (
    <Table>
      <TableHeader className="bg-gray-50">
        <TableRow className="hover:bg-transparent border-b border-gray-200">
          {enableRowSelection && onSelectAll && (
            <TableHead className="w-[50px] py-3">
              <Checkbox
                checked={selectedItems.length === data.length && data.length > 0}
                onCheckedChange={onSelectAll}
              />
            </TableHead>
          )}
          {columns.map((column) => (
            <TableHead
              key={column.key}
              className={`py-3 text-gray-600 font-medium text-sm ${column.sortable && onSort ? "cursor-pointer" : ""}`}
              onClick={() => {
                if (column.sortable && onSort) onSort(column.key);
              }}
            >
              <div className="flex items-center gap-2">
                <span>{column.header}</span>
                {column.sortable && sortColumn === column.key && onSort && (
                  sortDirection === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                )}
              </div>
            </TableHead>
          ))}
          {(switchField || actions.length > 0) && (
            <TableHead className={`py-3 text-gray-600 font-medium text-sm ${actions.length > 0 ? "text-right" : ""}`}>
              <span>{switchField ? "Status" : "Ações"}</span>
            </TableHead>
          )}
          {switchField && actions.length > 0 && (
            <TableHead className="py-3 text-gray-600 font-medium text-sm text-right">
              <span>Ações</span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedData.map((item) => {
          const id = String(item[keyField]);
          return (
            <TableRow key={id} className="hover:bg-gray-50 border-b border-gray-200">
              {enableRowSelection && onSelectRow && (
                <TableCell className="py-3">
                  <Checkbox
                    checked={selectedItems.includes(id)}
                    onCheckedChange={() => onSelectRow(id)}
                  />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell key={column.key} className="py-3 text-gray-700">
                  {column.render
                    ? column.render(item)
                    : column.key.includes('.')
                      ? column.key.split('.').reduce((obj, key) => obj?.[key], item as any)
                      : String((item as any)[column.key] || '')}
                </TableCell>
              ))}
              {switchField && onStatusChange && (
                <TableCell className="py-3">
                  <div className="flex items-center justify-center">
                    <Switch
                      checked={!(item[switchField] as unknown as boolean)}
                      onCheckedChange={(checked) => onStatusChange(id, !checked)}
                    />
                  </div>
                </TableCell>
              )}
              {actions.length > 0 && (
                <TableCell className="text-right py-3">
                  {actions.map((action) => {
                    if (action.show && !action.show(item)) return null;
                    return (
                      <Button
                        key={action.id}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-500 hover:text-blue-600"
                        onClick={() => {
                          if (action.id === destroyAction) {
                            setItemToDelete(id);
                          } else {
                            action.onClick(item);
                          }
                        }}
                      >
                        {action.icon || <ExternalLink size={16} />}
                      </Button>
                    );
                  })}
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
