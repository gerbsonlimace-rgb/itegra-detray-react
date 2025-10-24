import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { SalesItemFormFields } from "@/pages/sales-items/components/SalesItemFormFields";
import { useToast } from "@/components/ui/use-toast";
import { SalesItem, salesItemService } from "@/services/crud/salesItemService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";
import { useAuth } from "@/contexts/AuthContext";

const salesItemFormSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(), // Adicionado documentId
  name: z.string().min(2, "Nome é obrigatório").max(100, "Nome deve ter no máximo 100 caracteres"),
  description: z.string().max(500, "Descrição deve ter no máximo 500 caracteres").optional(),
  is_discount_allowed: z.boolean().default(false),
  price: z.number().min(0, "Preço não pode ser negativo"),
  is_state_tax: z.boolean().default(false),
  is_vehicle_financed: z.boolean().default(false),
  is_special_plate: z.boolean().default(false),
  is_ipva: z.boolean().default(false),
  billing_type: z.enum(["fixed_value", "percentage"]).default("fixed_value"),

  vehicle_type_id: z.object({
    id: z.number({ required_error: "Tipo de veículo é obrigatório" }),
    name: z.string().optional()
  }).nullable().refine((val) => val !== null && !!val.id, {
    message: "Tipo de veículo é obrigatório"
  }),
  
  state_id: z.object({
    id: z.number({ required_error: "Estado é obrigatório" }),
    name: z.string().optional(),
    abbreviation: z.string().optional()
  }).nullable().refine((val) => val !== null && !!val.id, {
    message: "Estado é obrigatório",
  }),
});

export type SalesItemFormSchema = z.infer<typeof salesItemFormSchema>;

export default function SalesItemForm() {
  const { id } = useParams(); // id agora representa o documentId
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const isEditMode = Boolean(id);

  const form = useForm<SalesItemFormSchema>({
    resolver: zodResolver(salesItemFormSchema),
    defaultValues: {
      name: "",
      description: "",
      is_discount_allowed: false,
      price: 0,
      is_state_tax: false,
      is_vehicle_financed: false,
      is_special_plate: false,
      is_ipva: false,
      billing_type: "fixed_value",
      vehicle_type_id: null,
      state_id: null,
    },
  });

  const { data: salesItem, isLoading } = useQuery({
    queryKey: ["sales-item", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        return await salesItemService.getSalesItem(id); // Usando id como documentId
      } catch (error) {
        toast({
          title: "Erro ao carregar item de venda",
          description: "Não foi possível carregar os dados do item de venda",
          variant: "destructive",
        });
        navigate("/sales-items");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados do item de venda forem carregados
  React.useEffect(() => {
    if (salesItem) {
      form.reset({
        name: salesItem.name || "",
        description: salesItem.description || "",
        is_discount_allowed: salesItem.is_discount_allowed,
        price: salesItem.price || 0,
        is_state_tax: salesItem.is_state_tax,
        is_vehicle_financed: salesItem.is_vehicle_financed,
        is_special_plate: salesItem.is_special_plate,
        is_ipva: salesItem.is_ipva,
        billing_type: salesItem.billing_type,
        vehicle_type_id: salesItem.vehicle_type_id || null,
        state_id: salesItem.state_id || null,
      });
    }
  }, [salesItem, form, user]);

  const createMutation = useMutation({
    mutationFn: (data: SalesItemFormSchema) =>
      salesItemService.createSalesItem(data),
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Item de venda criado com sucesso",
      });
      navigate("/sales-items");
    },
    onError: (error: any) => {
      console.error("Erro ao criar item de venda:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o item de venda",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: SalesItemFormSchema) => {
      if (!id) throw new Error("ID não fornecido");
      return salesItemService.updateSalesItem(id, data); // Usando id como documentId
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Item de venda atualizado com sucesso",
      });
      navigate("/sales-items");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar item de venda:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o item de venda",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SalesItemFormSchema) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar item de venda" : "Novo item de venda"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/sales-items"
      >
        <SalesItemFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
