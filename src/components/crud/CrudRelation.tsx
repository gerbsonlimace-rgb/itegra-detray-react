
import React, { useState } from "react";
import { Button } from "../ui/button";
import { CrudTable, CrudColumn, CrudAction } from "./CrudTable";
import { Plus } from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { CrudForm } from "./CrudForm";

interface CrudRelationProps<T, ParentT> {
  title: string;
  showTitle?: boolean;
  parentId: string | undefined;
  data: T[];
  isLoading: boolean;
  columns: CrudColumn<T>[];
  actions: CrudAction<T>[];
  keyField: keyof T;
  formComponent: React.ReactNode;
  emptyState?: React.ReactNode;
  itemToEdit?: T | null;
  onEditClose?: () => void;
  isFormOpen?: boolean;
  onFormOpenChange?: (open: boolean) => void;
}

export function CrudRelation<T, ParentT>({
  title,
  showTitle = true,
  parentId,
  data,
  isLoading,
  columns,
  actions,
  keyField,
  formComponent,
  emptyState,
  itemToEdit,
  onEditClose,
  isFormOpen,
  onFormOpenChange,
}: CrudRelationProps<T, ParentT>) {
  const [internalIsFormOpen, setInternalIsFormOpen] = useState(false);
  
  const isControlled = isFormOpen !== undefined && onFormOpenChange !== undefined;
  const dialogOpen = isControlled ? isFormOpen : internalIsFormOpen;
  
  const handleDialogChange = (open: boolean) => {
    if (isControlled) {
      onFormOpenChange(open);
    } else {
      setInternalIsFormOpen(open);
      
      if (!open && itemToEdit && onEditClose) {
        onEditClose();
      }
    }
  };

  const handleAddClick = () => {
    handleDialogChange(true);
  };
  
  if (!parentId) {
    return null;
  }

  const formWithProps = React.cloneElement(formComponent as React.ReactElement, {
    parentId,
    itemToEdit,
    onSaved: () => {
      const formOnSaved = (formComponent as any)?.props?.onSaved;
      if (formOnSaved) {
        formOnSaved();
      }
      handleDialogChange(false);
    },
    onCancel: () => {
      handleDialogChange(false);
    }
  });

  return (
    <CrudForm
      title={title}
      showTitle={showTitle}
      isLoading={false}
      isSubmitting={false}
      onSubmit={() => {}}
      showFooter={false}
      dialogContent={formWithProps}
      isDialogOpen={dialogOpen}
      onDialogOpenChange={handleDialogChange}
      dialogTitle={itemToEdit ? `Editar ${title}` : `Adicionar ${title}`}
      dialogDescription={itemToEdit 
        ? "Editar informações deste item" 
        : "Preencha os campos para adicionar um novo item"}
    >
      <div className="space-y-4">
        <div className="flex items- justify-between w-full">
          <Button 
            onClick={handleAddClick}
            className="flex items-center gap-1"
          >
            <Plus size={16} />
            Adicionar
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center items-center p-8">
                <span>Carregando...</span>
              </div>
            ) : data.length === 0 ? (
              emptyState || (
                <div className="flex justify-center items-center p-8 text-gray-500">
                  Nenhum item encontrado
                </div>
              )
            ) : (
              <CrudTable
                data={data}
                columns={columns}
                keyField={keyField}
                actions={actions}
                enableRowSelection={false}
                selectedItems={[]}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </CrudForm>
  );
}
