
import React from "react";
import { Layout } from "@/components/layout/Layout";
import { CrudFormHeader, CrudFormFooter } from "@/components/crud";
import { PermissionList } from "@/components/role-permissions/PermissionList";
import { useRolePermissions } from "@/hooks/useRolePermissions";
import { getDictionaryValue, getVisiblePermissions } from "@/utils/permissionDictionary";

const RolePermissions: React.FC = () => {
  const {
    permissions,
    isLoading,
    isModified,
    isSubmitting,
    handleSavePermissions,
    handleToggleAction,
    handleToggleController,
    handleToggleApi,
    isApiEnabled,
    isControllerEnabled,
  } = useRolePermissions();

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-8">
          <div className="flex items-center justify-center h-64">
            <p>Carregando permissões...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        <form onSubmit={handleSavePermissions} className="space-y-10">
          <CrudFormHeader
            title="Manage Permissions"
            backPath="/roles"
            isSubmitting={isSubmitting}
          />

          <PermissionList
            permissions={getVisiblePermissions(permissions)}
            isApiEnabled={isApiEnabled}
            isControllerEnabled={isControllerEnabled}
            onToggleApi={handleToggleApi}
            onToggleController={handleToggleController}
            onToggleAction={handleToggleAction}
          />

          <CrudFormFooter
            isSubmitting={isSubmitting}
            backPath="/roles"
            submitLabel={isModified ? "Salvar permissões" : "Salvar"}
          />
        </form>
      </div>
    </Layout>
  );
};

export default RolePermissions;
