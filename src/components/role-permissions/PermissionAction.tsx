
import React from "react";
import { Switch } from "@/components/ui/switch";
import { getDictionaryValue, actionDictionary } from "@/utils/permissionDictionary";

interface PermissionActionProps {
  api: string;
  controller: string;
  action: string;
  enabled: boolean;
  onToggle: (api: string, controller: string, action: string, enabled: boolean) => void;
}

export const PermissionAction: React.FC<PermissionActionProps> = ({
  api,
  controller,
  action,
  enabled,
  onToggle,
}) => {
  return (
    <div className="flex items-center gap-3 p-2 bg-white rounded border">
      <Switch
        checked={enabled}
        onCheckedChange={(checked) => onToggle(api, controller, action, checked)}
        className="data-[state=checked]:bg-green-500"
      />
      <span className="text-sm">{getDictionaryValue(actionDictionary, action)}</span>
    </div>
  );
};
