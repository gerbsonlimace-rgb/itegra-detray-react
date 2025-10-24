
import React, { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { CrudTableViewMobile } from "./CrudTableViewMobile";
import { CrudTableViewDesktop } from "./CrudTableViewDesktop";
import { CrudDeleteDialog } from "./CrudDeleteDialog";
import { CrudTableProps, CrudColumn, CrudAction } from "./types";

export type { CrudColumn, CrudAction };

export function CrudTable<T>({
  data,
  columns,
  keyField,
  actions = [],
  selectedItems = [],
  sortColumn = null,
  sortDirection = "asc",
  enableRowSelection = true,
  switchField = null,
  destroyAction = "destroy",
  onSort,
  onSelectAll,
  onSelectRow,
  onStatusChange,
  renderMobileCard,
}: CrudTableProps<T>) {
  const isMobile = useIsMobile();
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  const deleteAction = actions.find(action => action.id === destroyAction);

  const handleConfirmDelete = () => {
    if (itemToDelete && deleteAction) {
      const item = data.find(d => String(d[keyField]) === itemToDelete);
      if (item) {
        deleteAction.onClick(item);
      }
      setItemToDelete(null);
    }
  };

  if (isMobile) {
    return (
      <>
        <CrudTableViewMobile 
          data={data}
          columns={columns}
          keyField={keyField}
          actions={actions}
          selectedItems={selectedItems}
          enableRowSelection={enableRowSelection}
          switchField={switchField}
          onSelectRow={onSelectRow}
          onStatusChange={onStatusChange}
          setItemToDelete={setItemToDelete}
          renderMobileCard={renderMobileCard}
          destroyAction={destroyAction}
        />
        <CrudDeleteDialog
          itemToDelete={itemToDelete}
          setItemToDelete={setItemToDelete}
          onConfirmDelete={handleConfirmDelete}
        />
      </>
    );
  }

  return (
    <>
      <CrudTableViewDesktop
        data={data}
        columns={columns}
        keyField={keyField}
        actions={actions}
        selectedItems={selectedItems}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        enableRowSelection={enableRowSelection}
        switchField={switchField}
        onSort={onSort}
        onSelectAll={onSelectAll}
        onSelectRow={onSelectRow}
        onStatusChange={onStatusChange}
        setItemToDelete={setItemToDelete}
        destroyAction={destroyAction}
      />
      <CrudDeleteDialog
        itemToDelete={itemToDelete}
        setItemToDelete={setItemToDelete}
        onConfirmDelete={handleConfirmDelete}
      />
    </>
  );
}
