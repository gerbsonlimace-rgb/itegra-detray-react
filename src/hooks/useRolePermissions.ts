
import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { roleService } from "@/services/crud/roleService";
import { toast } from "@/components/ui/use-toast";

export const useRolePermissions = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [permissions, setPermissions] = useState<Record<string, any>>({});
  const [isModified, setIsModified] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["role-permissions", id],
    queryFn: () => roleService.getRole(Number(id)),
  });

  // Use useEffect to handle success and error cases
  useEffect(() => {
    if (data) {
      setPermissions(data.permissions || {});
      setRoleName(data.name || "");
      setRoleDescription(data.description || "");
    }
  }, [data]);

  // Handle query errors
  useEffect(() => {
    const handleError = () => {
      toast({
        title: "Erro ao carregar permissões",
        description: "Não foi possível carregar as permissões do papel.",
        variant: "destructive",
      });
      navigate("/roles");
    };

    // This would execute if query.error exists
    if (!data && !isLoading) {
      handleError();
    }
  }, [data, isLoading, navigate]);

  const updateMutation = useMutation({
    mutationFn: () => roleService.updateRolePermissions(Number(id), {
      name: roleName,
      description: roleDescription,
      permissions,
    }),
    onSuccess: () => {
      toast({
        title: "Permissões atualizadas",
        description: "As permissões do papel foram atualizadas com sucesso.",
      });
      setIsModified(false);
    },
    onError: () => {
      toast({
        title: "Erro ao atualizar permissões",
        description: "Não foi possível atualizar as permissões do papel.",
        variant: "destructive",
      });
    },
  });

  const handleSavePermissions = async (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate();
  };

  const handleToggleAction = (api: string, controller: string, action: string, enabled: boolean) => {
    setPermissions((prev) => {
      const updated = { ...prev };

      if (!updated[api]) {
        updated[api] = { controllers: {} };
      }

      if (!updated[api].controllers[controller]) {
        updated[api].controllers[controller] = {};
      }

      if (!updated[api].controllers[controller][action]) {
        updated[api].controllers[controller][action] = { enabled: false, policy: "" };
      }

      updated[api].controllers[controller][action].enabled = enabled;

      setIsModified(true);
      return updated;
    });
  };

  const handleToggleController = (api: string, controller: string, enabled: boolean) => {
    setPermissions((prev) => {
      const updated = { ...prev };

      if (!updated[api]) {
        updated[api] = { controllers: {} };
      }

      if (!updated[api].controllers[controller]) {
        updated[api].controllers[controller] = {};
      }

      // Find all actions for this controller
      const actions = Object.keys(updated[api].controllers[controller]);

      // If there are no actions yet, we need to check if there are actions in other controllers
      // to know what actions might be applicable
      if (actions.length === 0) {
        const allActions = new Set<string>();

        // Gather all possible actions from other controllers in the same API
        Object.keys(updated[api].controllers).forEach(otherController => {
          Object.keys(updated[api].controllers[otherController]).forEach(action => {
            allActions.add(action);
          });
        });

        // If we found some actions, apply them to this controller
        if (allActions.size > 0) {
          Array.from(allActions).forEach(action => {
            if (!updated[api].controllers[controller][action]) {
              updated[api].controllers[controller][action] = {
                enabled: enabled,
                policy: ""
              };
            }
          });
        } else {
          // If we didn't find any actions, create some common ones
          ['find', 'findOne', 'create', 'update', 'delete'].forEach(action => {
            updated[api].controllers[controller][action] = {
              enabled: enabled,
              policy: ""
            };
          });
        }
      } else {
        // Update all existing actions
        actions.forEach(action => {
          updated[api].controllers[controller][action].enabled = enabled;
        });
      }

      setIsModified(true);
      return updated;
    });
  };

  const handleToggleApi = (api: string, enabled: boolean) => {
    setPermissions((prev) => {
      const updated = { ...prev };

      if (!updated[api]) {
        updated[api] = { controllers: {} };

        // If we're enabling an empty API, we should create at least one controller
        if (enabled) {
          updated[api].controllers['default'] = {};
          ['find', 'findOne', 'create', 'update', 'delete'].forEach(action => {
            updated[api].controllers['default'][action] = {
              enabled: true,
              policy: ""
            };
          });
        }
      } else {
        // Update all controllers and their actions
        Object.keys(updated[api].controllers).forEach(controller => {
          Object.keys(updated[api].controllers[controller]).forEach(action => {
            updated[api].controllers[controller][action].enabled = enabled;
          });
        });
      }

      setIsModified(true);
      return updated;
    });
  };

  const isApiEnabled = (api: string) => {
    if (!permissions[api]) return false;

    for (const controller in permissions[api].controllers) {
      for (const action in permissions[api].controllers[controller]) {
        if (permissions[api].controllers[controller][action].enabled) {
          return true;
        }
      }
    }

    return false;
  };

  const isControllerEnabled = (api: string, controller: string) => {
    if (!permissions[api] || !permissions[api].controllers[controller]) return false;

    for (const action in permissions[api].controllers[controller]) {
      if (permissions[api].controllers[controller][action].enabled) {
        return true;
      }
    }

    return false;
  };

  return {
    permissions,
    isLoading,
    isModified,
    isSubmitting: updateMutation.isPending,
    handleSavePermissions,
    handleToggleAction,
    handleToggleController,
    handleToggleApi,
    isApiEnabled,
    isControllerEnabled,
  };
};
