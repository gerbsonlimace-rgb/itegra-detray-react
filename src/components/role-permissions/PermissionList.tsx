
import React from "react";
import { Shield } from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { PermissionApi } from "./PermissionApi";

interface PermissionListProps {
  permissions: Record<string, any>;
  isApiEnabled: (api: string) => boolean;
  isControllerEnabled: (api: string, controller: string) => boolean;
  onToggleApi: (api: string, enabled: boolean) => void;
  onToggleController: (api: string, controller: string, enabled: boolean) => void;
  onToggleAction: (api: string, controller: string, action: string, enabled: boolean) => void;
}

export const PermissionList: React.FC<PermissionListProps> = ({
  permissions,
  isApiEnabled,
  isControllerEnabled,
  onToggleApi,
  onToggleController,
  onToggleAction,
}) => {
  return (
    <Card className="p-6">
      <div className="space-y-6">
        {Object.entries(permissions).length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <Shield size={48} className="text-muted-foreground mb-4" />
            <h3 className="text-lg font-bold">No permissions found</h3>
            <p className="text-sm text-muted-foreground">
              This role has no configured permissions.
            </p>
          </div>
        ) : (
          <Accordion type="multiple" className="space-y-4">
            {Object.keys(permissions).map((api) => (
              <PermissionApi
                key={api}
                api={api}
                controllers={permissions[api].controllers}
                isApiEnabled={isApiEnabled(api)}
                isControllerEnabled={isControllerEnabled}
                onToggleApi={onToggleApi}
                onToggleController={onToggleController}
                onToggleAction={onToggleAction}
              />
            ))}
          </Accordion>
        )}
      </div>
    </Card>
  );
};
