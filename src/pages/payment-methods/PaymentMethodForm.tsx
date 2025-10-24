import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { PaymentMethodFormFields } from "@/pages/payment-methods/components/PaymentMethodFormFields";
import { useToast } from "@/components/ui/use-toast";
import { PaymentMethod, paymentMethodService } from "@/services/crud/paymentMethodService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";
import { useAuth } from "@/contexts/AuthContext";

const paymentMethodFormSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  name: z.string().min(2, "Nome é obrigatório").max(100, "Nome deve ter no máximo 100 caracteres"),
  is_online_payment: z.boolean().default(true),
  max_installments: z.number().min(0, "Número de parcelas não pode ser negativo"),
  interest_tax: z.number().min(0, "Taxa de juros não pode ser negativa"),
  is_active: z.boolean().default(true),
});

export type PaymentMethodFormSchema = z.infer<typeof paymentMethodFormSchema>;

export default function PaymentMethodForm() {
  const { id } = useParams(); // id aqui é o documentId na URL
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const isEditMode = Boolean(id);

  const form = useForm<PaymentMethodFormSchema>({
    resolver: zodResolver(paymentMethodFormSchema),
    defaultValues: {
      name: "",
      is_online_payment: true,
      max_installments: 0,
      interest_tax: 0,
      is_active: true,
    },
  });

  const { data: paymentMethod, isLoading } = useQuery({
    queryKey: ["payment-method", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        return await paymentMethodService.getPaymentMethod(id);
      } catch (error) {
        toast({
          title: "Erro ao carregar método de pagamento",
          description: "Não foi possível carregar os dados do método de pagamento",
          variant: "destructive",
        });
        navigate("/payment-methods");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados do método de pagamento forem carregados
  React.useEffect(() => {
    if (paymentMethod) {
      form.reset({
        name: paymentMethod.name || "",
        is_online_payment: paymentMethod.is_online_payment ?? true,
        max_installments: paymentMethod.max_installments || 0,
        interest_tax: paymentMethod.interest_tax || 0,
        is_active: paymentMethod.is_active ?? true,
      });
    }
  }, [paymentMethod, form, user]);

  const createMutation = useMutation({
    mutationFn: (data: PaymentMethodFormSchema) =>
      paymentMethodService.createPaymentMethod(data),
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Método de pagamento criado com sucesso",
      });
      navigate("/payment-methods");
    },
    onError: (error: any) => {
      console.error("Erro ao criar método de pagamento:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o método de pagamento",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: PaymentMethodFormSchema) => {
      if (!id) throw new Error("ID não fornecido");
      return paymentMethodService.updatePaymentMethod(id, data);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Método de pagamento atualizado com sucesso",
      });
      navigate("/payment-methods");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar método de pagamento:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o método de pagamento",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PaymentMethodFormSchema) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar método de pagamento" : "Novo método de pagamento"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/payment-methods"
      >
        <PaymentMethodFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
