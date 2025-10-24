import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { CustomerFormFields } from "@/pages/customers/components/CustomerFormFields";
import { useToast } from "@/components/ui/use-toast";
import { Customer, customerService } from "@/services/crud/customerService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";

const customerFormSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(2, "Nome é obrigatório"),
  cpf_cnpj: z.string().min(11, "CPF/CNPJ é obrigatório"),
  email: z
    .union([
      z.string().email("Email inválido").min(1, "Email inválido"),
      z.literal(null),
    ])
    .optional(),
  phone_number: z.string().optional().nullable(),
});

export type CustomerFormSchema = z.infer<typeof customerFormSchema>;

export default function CustomerForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEditMode = Boolean(id);

  const form = useForm<CustomerFormSchema>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: "",
      cpf_cnpj: "",
      phone_number: "",
    },
  });

  const { data: customer, isLoading } = useQuery({
    queryKey: ["customer", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        return await customerService.getCustomer(id);
      } catch (error) {
        toast({
          title: "Erro ao carregar cliente",
          description: "Não foi possível carregar os dados do cliente",
          variant: "destructive",
        });
        navigate("/customers");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados do cliente forem carregados
  React.useEffect(() => {
    if (customer) {
      form.reset({
        name: customer.name,
        cpf_cnpj: customer.cpf_cnpj,
        email: customer.email,
        phone_number: customer.phone_number,
      });
    }
  }, [customer, form]);

  const createMutation = useMutation({
    mutationFn: (data: CustomerFormSchema) =>
      customerService.createCustomer(data),
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Cliente criado com sucesso",
      });
      navigate("/customers");
    },
    onError: (error: any) => {
      console.error("Erro ao criar cliente:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o cliente",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CustomerFormSchema) => {
      if (!id) throw new Error("ID não fornecido");
      if (!customer) throw new Error("Cliente não encontrado");
      
      // Usamos o id real do cliente que foi carregado para atualização
      return customerService.updateCustomer(customer.documentId, data);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Cliente atualizado com sucesso",
      });
      navigate("/customers");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar cliente:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o cliente",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CustomerFormSchema) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar cliente" : "Novo cliente"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/customers"
      >
        <CustomerFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
