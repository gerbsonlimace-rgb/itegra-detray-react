// src/pages/roles/RoleForm.tsx

import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/ui/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";
import { RoleFormFields } from "./components/RoleFormFields";
import { roleService, Role } from "@/services/crud/roleService";

const roleFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatório"),
  type: z.string().optional(),
});

export type RoleFormSchema = z.infer<typeof roleFormSchema>;

export default function RoleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEditMode = Boolean(id);

  const form = useForm<RoleFormSchema>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const { data: roleData, isLoading } = useQuery({
    queryKey: ["role", id],
    queryFn: () => roleService.getRole(Number(id)),
    enabled: !!id,
  });

  React.useEffect(() => {
    if (roleData) {
      form.reset({
        name: roleData.name,
        description: roleData.description,
      });
    }
  }, [roleData]);

  const createMutation = useMutation({
    mutationFn: async (data: RoleFormSchema) => {
      return roleService.createRole({
        ...data,
        permissions: { "api::company": { "controllers": { "company": { "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::company-user": { "controllers": { "company-user": { "getCompanyUsers": { "enabled": false, "policy": "" }, "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::customer": { "controllers": { "customer": { "findByCpfCnpj": { "enabled": false, "policy": "" }, "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::notification": { "controllers": { "notification": { "getCompanyNotificationsUnread": { "enabled": false, "policy": "" }, "getCompanyNotifications": { "enabled": false, "policy": "" }, "updateNotificationReadStatus": { "enabled": false, "policy": "" }, "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::payment-method": { "controllers": { "payment-method": { "getCompanyPaymentMethods": { "enabled": false, "policy": "" }, "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::receivable": { "controllers": { "receivable": { "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::sales-item": { "controllers": { "sales-item": { "getCompanySalesItemsSimulation": { "enabled": false, "policy": "" }, "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::sales-order": { "controllers": { "sales-order": { "getCompanyOrders": { "enabled": false, "policy": "" }, "getCompanyOrder": { "enabled": false, "policy": "" }, "createCompanyOrder": { "enabled": false, "policy": "" }, "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::sales-order-item": { "controllers": { "sales-order-item": { "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::state": { "controllers": { "state": { "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "api::vehicle-type": { "controllers": { "vehicle-type": { "getCompanyVehicleTypes": { "enabled": false, "policy": "" }, "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "delete": { "enabled": false, "policy": "" } } } }, "plugin::content-type-builder": { "controllers": { "components": { "getComponents": { "enabled": false, "policy": "" }, "getComponent": { "enabled": false, "policy": "" } }, "content-types": { "getContentTypes": { "enabled": false, "policy": "" }, "getContentType": { "enabled": false, "policy": "" } } } }, "plugin::email": { "controllers": { "email": { "send": { "enabled": false, "policy": "" } } } }, "plugin::upload": { "controllers": { "content-api": { "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "destroy": { "enabled": false, "policy": "" }, "upload": { "enabled": false, "policy": "" } } } }, "plugin::i18n": { "controllers": { "locales": { "listLocales": { "enabled": false, "policy": "" } } } }, "plugin::users-permissions": { "controllers": { "auth": { "callback": { "enabled": false, "policy": "" }, "changePassword": { "enabled": true, "policy": "" }, "resetPassword": { "enabled": true, "policy": "" }, "connect": { "enabled": false, "policy": "" }, "forgotPassword": { "enabled": false, "policy": "" }, "register": { "enabled": false, "policy": "" }, "emailConfirmation": { "enabled": false, "policy": "" }, "sendEmailConfirmation": { "enabled": false, "policy": "" } }, "user": { "create": { "enabled": false, "policy": "" }, "update": { "enabled": false, "policy": "" }, "find": { "enabled": false, "policy": "" }, "findOne": { "enabled": false, "policy": "" }, "count": { "enabled": false, "policy": "" }, "destroy": { "enabled": false, "policy": "" }, "me": { "enabled": true, "policy": "" } }, "role": { "createRole": { "enabled": false, "policy": "" }, "findOne": { "enabled": true, "policy": "" }, "find": { "enabled": true, "policy": "" }, "updateRole": { "enabled": false, "policy": "" }, "deleteRole": { "enabled": false, "policy": "" } }, "permissions": { "getPermissions": { "enabled": true, "policy": "" } } } } },
        users: []
      });
    },
    onSuccess: () => {
      toast({ title: "Sucesso", description: "Papel criado com sucesso" });
      navigate("/roles");
    },
    onError: () => {
      toast({ title: "Erro", description: "Erro ao criar papel", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: RoleFormSchema) => {
      if (!id) return;
      return roleService.updateRole(Number(id), { ...data, type: data.type });
    },
    onSuccess: () => {
      toast({ title: "Sucesso", description: "Papel atualizado com sucesso" });
      navigate("/roles");
    },
    onError: () => {
      toast({ title: "Erro", description: "Erro ao atualizar papel", variant: "destructive" });
    },
  });

  const onSubmit = (data: RoleFormSchema) => {
    isEditMode ? updateMutation.mutate(data) : createMutation.mutate(data);
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar Papel" : "Novo Papel"}
        isLoading={isLoading}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/roles"
      >
        <RoleFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
