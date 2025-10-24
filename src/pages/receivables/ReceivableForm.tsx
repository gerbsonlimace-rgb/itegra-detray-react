
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { ReceivableFormFields } from "@/pages/receivables/components/ReceivableFormFields";
import { useToast } from "@/components/ui/use-toast";
import { Receivable, receivableService } from "@/services/crud/receivableService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";

const receivableFormSchema = z.object({
  documentId: z.string().optional(),
  document_number: z.string().min(1, "Número do documento é obrigatório"),
  amount: z.coerce.number().min(0.01, "Valor deve ser maior que zero"),
  status_in: z.enum(["paid", "pending", "reversed"]),
  payment_date: z.date({
    required_error: "Data de pagamento é obrigatória",
  }),
  payment_method_id: z.object({
    id: z.number(),
    name: z.string().optional()
  }).nullable().optional(),
  card_brand: z.string().max(50, "Bandeira não pode exceder 50 caracteres").optional().nullable(),
  card_last4: z.string().max(4, "Máximo de 4 dígitos").optional().nullable(),
  installments: z.coerce.number().int().min(0, "Número de parcelas deve ser maior ou igual a zero").default(0),
  authorization_code: z.string().optional().nullable(),
});

export type ReceivableFormSchema = z.infer<typeof receivableFormSchema>;

export default function ReceivableForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEditMode = Boolean(id);

  const form = useForm<ReceivableFormSchema>({
    resolver: zodResolver(receivableFormSchema),
    defaultValues: {
      document_number: "",
      amount: 0.00,
      status_in: "pending",
      payment_date: new Date(),
      payment_method_id: null,
      card_brand: "",
      card_last4: "",
      installments: 0,
      authorization_code: "",
    },
  });

  const { data: receivable, isLoading } = useQuery({
    queryKey: ["receivable", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        const data = await receivableService.getReceivable(id);
        console.log("Dados do recebimento carregados:", data);
        return data;
      } catch (error) {
        console.error("Erro ao carregar recebimento:", error);
        toast({
          title: "Erro ao carregar recebimento",
          description: "Não foi possível carregar os dados do recebimento",
          variant: "destructive",
        });
        navigate("/receivables");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados do recebimento forem carregados
  React.useEffect(() => {
    if (receivable) {
      console.log("Atualizando formulário com dados:", receivable);
      const paymentMethod = receivable.payment_method_id 
        ? {
            id: receivable.payment_method_id.id,
            name: receivable.payment_method_id.name
          }
        : null;
      
      form.reset({
        document_number: receivable.document_number || "",
        amount: Number(receivable.amount) || 0,
        status_in: receivable.status_in,
        payment_date: receivable.payment_date ? new Date(receivable.payment_date) : new Date(),
        payment_method_id: paymentMethod,
        card_brand: receivable.card_brand || "",
        card_last4: receivable.card_last4 || "",
        installments: receivable.installments || 0,
        authorization_code: receivable.authorization_code || "",
      });
      
      // Certificando-se de que o status foi definido corretamente
      console.log("Status definido no formulário:", receivable.status_in);
      form.setValue("status_in", receivable.status_in);
    }
  }, [receivable, form]);

  const createMutation = useMutation({
    mutationFn: (data: ReceivableFormSchema) => {
      console.log("Dados para criação:", data);
      return receivableService.createReceivable(data);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Recebimento criado com sucesso",
      });
      navigate("/receivables");
    },
    onError: (error: any) => {
      console.error("Erro ao criar recebimento:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o recebimento",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: ReceivableFormSchema) => {
      if (!id) throw new Error("ID não fornecido");
      console.log("Dados para atualização:", data);
      return receivableService.updateReceivable(id, data);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Recebimento atualizado com sucesso",
      });
      navigate("/receivables");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar recebimento:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o recebimento",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ReceivableFormSchema) => {
    console.log("Enviando dados:", data);
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar recebimento" : "Novo recebimento"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/receivables"
      >
        <ReceivableFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
