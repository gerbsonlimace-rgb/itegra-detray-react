
import React from "react";
import { Switch } from "@/components/ui/switch";
import { PermissionAction } from "./PermissionAction";
import { getDictionaryValue, controllerDictionary } from "@/utils/permissionDictionary";

interface PermissionControllerProps {
  api: string;
  controller: string;
  actions: Record<string, { enabled: boolean; policy: string }>;
  isEnabled: boolean;
  onToggleController: (api: string, controller: string, enabled: boolean) => void;
  onToggleAction: (api: string, controller: string, action: string, enabled: boolean) => void;
}

export const PermissionController: React.FC<PermissionControllerProps> = ({
  api,
  controller,
  actions,
  isEnabled,
  onToggleController,
  onToggleAction,
}) => {
  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center gap-4 mb-4">
        <Switch
          checked={isEnabled}
          onCheckedChange={(checked) => onToggleController(api, controller, checked)}
        />
        <h4 className="font-medium text-base">
          {getDictionaryValue(controllerDictionary, controller)}
        </h4>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pl-12">
        {Object.keys(actions).map((action) => (
          <PermissionAction
            key={`${api}-${controller}-${action}`}
            api={api}
            controller={controller}
            action={action}
            enabled={actions[action].enabled}
            onToggle={onToggleAction}
          />
        ))}
      </div>
    </div>
  );
};
