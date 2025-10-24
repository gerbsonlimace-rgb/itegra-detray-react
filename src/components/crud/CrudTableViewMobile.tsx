
import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { CrudColumn, CrudAction } from "./types";

interface CrudTableViewMobileProps<T> {
  data: T[];
  columns: CrudColumn<T>[];
  keyField: keyof T;
  actions?: CrudAction<T>[];
  selectedItems: string[];
  enableRowSelection?: boolean;
  switchField?: keyof T | null;
  destroyAction?: String;
  onSelectRow?: (id: string) => void;
  onStatusChange?: (id: string, value: boolean) => void;
  setItemToDelete: (id: string | null) => void;
  renderMobileCard?: (item: T) => React.ReactNode;
}

export function CrudTableViewMobile<T>({
  data,
  columns,
  keyField,
  actions = [],
  selectedItems,
  enableRowSelection = true,
  switchField = null,
  destroyAction = "destroy",
  onSelectRow,
  onStatusChange,
  setItemToDelete,
  renderMobileCard,
}: CrudTableViewMobileProps<T>) {
  if (renderMobileCard) {
    return (
      <div className="space-y-4">
        {data.map((item) => renderMobileCard(item))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {data.map((item) => {
        const id = String(item[keyField]);
        return (
          <Card key={id} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {enableRowSelection && onSelectRow && (
                  <Checkbox
                    checked={selectedItems.includes(id)}
                    onCheckedChange={() => onSelectRow(id)}
                  />
                )}
                <span className="font-medium">#{id}</span>
              </div>
              <div className="flex gap-1">
                {actions.map((action) => {
                  if (action.show && !action.show(item)) return null;
                  return (
                    <Button 
                      key={action.id}
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        if (action.id === destroyAction) {
                          setItemToDelete(id);
                        } else {
                          action.onClick(item);
                        }
                      }}
                    >
                      {action.icon}
                    </Button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              {columns.slice(0, 4).map((column) => {
                if (column.key === keyField.toString()) return null;
                return (
                  <div key={column.key}>
                    <span className="text-sm text-gray-500">{column.header}:</span>
                    <p className="font-medium">
                      {column.render 
                        ? column.render(item) 
                        : column.key.includes('.') 
                          ? column.key.split('.').reduce((obj, key) => obj && obj[key], item as any) 
                          : String((item as any)[column.key] || '')}
                    </p>
                  </div>
                );
              })}
              {switchField && onStatusChange && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Status:</span>
                  <Switch
                    checked={!(item[switchField] as unknown as boolean)}
                    onCheckedChange={(checked) => onStatusChange(id, !checked)}
                    className="ml-2"
                  />
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
