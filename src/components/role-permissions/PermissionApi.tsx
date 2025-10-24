
import React from "react";
import { Switch } from "@/components/ui/switch";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PermissionController } from "./PermissionController";
import { getDictionaryValue, apiDictionary } from "@/utils/permissionDictionary";

interface PermissionApiProps {
  api: string;
  controllers: Record<string, Record<string, { enabled: boolean; policy: string }>>;
  isApiEnabled: boolean;
  isControllerEnabled: (api: string, controller: string) => boolean;
  onToggleApi: (api: string, enabled: boolean) => void;
  onToggleController: (api: string, controller: string, enabled: boolean) => void;
  onToggleAction: (api: string, controller: string, action: string, enabled: boolean) => void;
}

export const PermissionApi: React.FC<PermissionApiProps> = ({
  api,
  controllers,
  isApiEnabled,
  isControllerEnabled,
  onToggleApi,
  onToggleController,
  onToggleAction,
}) => {
  return (
    <AccordionItem key={api} value={api} className="border rounded-lg p-4">
      <AccordionTrigger className="hover:no-underline">
        <div className="flex items-center gap-4 w-full">
          <Switch
            checked={isApiEnabled}
            onCheckedChange={(checked) => onToggleApi(api, checked)}
          />
          <h3 className="text-lg font-medium flex-1 text-left">
            {getDictionaryValue(apiDictionary, api)}
          </h3>
        </div>
      </AccordionTrigger>
      <AccordionContent className="mt-6 space-y-4 pl-12">
        {Object.keys(controllers).map((controller) => (
          <PermissionController
            key={`${api}-${controller}`}
            api={api}
            controller={controller}
            actions={controllers[controller]}
            isEnabled={isControllerEnabled(api, controller)}
            onToggleController={onToggleController}
            onToggleAction={onToggleAction}
          />
        ))}
      </AccordionContent>
    </AccordionItem>
  );
};
