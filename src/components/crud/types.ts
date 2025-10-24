
import React from "react";

export interface CrudColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
}

export interface CrudAction<T> {
  id: string;
  label?: string;
  icon?: React.ReactNode;
  onClick: (item: T) => void;
  show?: (item: T) => boolean;
}

export interface CrudTableProps<T> {
  data: T[];
  columns: CrudColumn<T>[];
  keyField: keyof T;
  actions?: CrudAction<T>[];
  selectedItems: string[];
  sortColumn?: string | null;
  sortDirection?: "asc" | "desc";
  enableRowSelection?: boolean;
  switchField?: keyof T | null;
  destroyAction?: String
  onSort?: (column: string) => void;
  onSelectAll?: (checked: boolean) => void;
  onSelectRow?: (id: string) => void;
  onStatusChange?: (id: string, value: boolean) => void;
  renderMobileCard?: (item: T) => React.ReactNode;
}

export interface PermissionBase {
  api: string;
  controller: string;
}
