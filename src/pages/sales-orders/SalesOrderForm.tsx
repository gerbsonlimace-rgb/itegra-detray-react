
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { SalesOrderFormFields } from "@/pages/sales-orders/components/SalesOrderFormFields";
import { useToast } from "@/components/ui/use-toast";
import { SalesOrder, salesOrderService } from "@/services/crud/salesOrderService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";

const salesOrderFormSchema = z.object({
  documentId: z.string().optional(),
  user_id: z.any().optional(),
  customer_id: z.any().optional(),
  vehicle_type_id: z.any().optional(),
  status_in: z.enum(["authorized", "pending", "denied", "paid", "reversed"]),
  vehicle_price: z.coerce.number().min(0, "Preço não pode ser negativo").default(0),
  billing_date: z.date({
    required_error: "Data de faturamento é obrigatória",
  }),
  original_amount: z.coerce.number().min(0, "Valor não pode ser negativo").default(0),
  current_amount: z.coerce.number().min(0, "Valor não pode ser negativo").default(0),
  is_vehicle_financed: z.boolean().default(false),
  is_vehicle_special_plate: z.boolean().default(false),
});

export type SalesOrderFormSchema = z.infer<typeof salesOrderFormSchema>;

export default function SalesOrderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEditMode = Boolean(id);

  const form = useForm<SalesOrderFormSchema>({
    resolver: zodResolver(salesOrderFormSchema),
    defaultValues: {
      status_in: "pending",
      vehicle_price: 0,
      billing_date: new Date(),
      original_amount: 0,
      current_amount: 0,
      is_vehicle_financed: false,
      is_vehicle_special_plate: false,
    },
  });

  const { data: salesOrder, isLoading } = useQuery({
    queryKey: ["salesOrder", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        return await salesOrderService.getSalesOrder(id);
      } catch (error) {
        toast({
          title: "Erro ao carregar pedido",
          description: "Não foi possível carregar os dados do pedido",
          variant: "destructive",
        });
        navigate("/sales-orders");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados do pedido forem carregados
  React.useEffect(() => {
    if (salesOrder) {
      form.reset({
        status_in: salesOrder.status_in || "pending",
        vehicle_price: Number(salesOrder.vehicle_price) || 0,
        billing_date: salesOrder.billing_date ? new Date(salesOrder.billing_date) : new Date(),
        original_amount: Number(salesOrder.original_amount) || 0,
        current_amount: Number(salesOrder.current_amount) || 0,
        is_vehicle_financed: Boolean(salesOrder.is_vehicle_financed),
        is_vehicle_special_plate: Boolean(salesOrder.is_vehicle_special_plate),
        user_id: salesOrder.user_id,
        customer_id: salesOrder.customer_id,
        vehicle_type_id: salesOrder.vehicle_type_id,
      });
    }
  }, [salesOrder, form]);

  const createMutation = useMutation({
    mutationFn: (data: SalesOrderFormSchema) =>
      salesOrderService.createSalesOrder(data),
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Pedido criado com sucesso",
      });
      navigate("/sales-orders");
    },
    onError: (error: any) => {
      console.error("Erro ao criar pedido:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o pedido",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: SalesOrderFormSchema) => {
      if (!id) throw new Error("ID não fornecido");
      return salesOrderService.updateSalesOrder(id, data);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Pedido atualizado com sucesso",
      });
      navigate("/sales-orders");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar pedido:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o pedido",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SalesOrderFormSchema) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar pedido" : "Novo pedido"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/sales-orders"
      >
        <SalesOrderFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
