import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { CompanyFormFields } from "@/pages/companies/components/CompanyFormFields";
import { useToast } from "@/components/ui/use-toast";
import { Company, companyService } from "@/services/crud/companyService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";
import { removeDocumentMask } from "@/utils/masks";

const companyFormSchema = z.object({
  documentId: z.string().optional(),
  trade_name: z.string().min(2, "Nome fantasia é obrigatório").max(150, "Nome fantasia não pode exceder 150 caracteres"),
  legal_name: z.string().max(150, "Razão social não pode exceder 150 caracteres").optional().nullable(),
  cnpj: z.string().min(2, "CNPJ é obrigatório").max(18, "CNPJ não pode exceder 18 caracteres"),
  address_street: z.string().max(150, "Endereço não pode exceder 150 caracteres").optional().nullable(),
  address_number: z.string().max(10, "Número não pode exceder 10 caracteres").optional().nullable(),
  address_postal_code: z.string().max(10, "CEP não pode exceder 10 caracteres").optional().nullable(),
  address_city: z.string().max(100, "Cidade não pode exceder 100 caracteres").optional().nullable(),
  address_state_id: z.any().refine((val) => {
    return val && val.id;
  }, "Estado é obrigatório"),
  email: z.string().email("Email inválido").max(100, "Email não pode exceder 100 caracteres").optional().nullable(),
  phone_number: z.string().max(20, "Telefone não pode exceder 20 caracteres").optional().nullable(),
  is_active: z.boolean().default(true),
  logo: z.any().optional().nullable(),
});

export type CompanyFormSchema = z.infer<typeof companyFormSchema>;

export default function CompanyForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEditMode = Boolean(id);

  const form = useForm<CompanyFormSchema>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: {
      trade_name: "",
      legal_name: "",
      cnpj: "",
      address_street: "",
      address_number: "",
      address_postal_code: "",
      address_city: "",
      address_state_id: null,
      email: "",
      phone_number: "",
      is_active: true,
    },
  });

  const { data: company, isLoading } = useQuery({
    queryKey: ["company", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        return await companyService.getCompany(id);
      } catch (error) {
        toast({
          title: "Erro ao carregar empresa",
          description: "Não foi possível carregar os dados da empresa",
          variant: "destructive",
        });
        navigate("/companies");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados da empresa forem carregados
  React.useEffect(() => {
    if (company) {
      form.reset({
        trade_name: company.trade_name || "",
        legal_name: company.legal_name || "",
        cnpj: company.cnpj || "",
        address_street: company.address_street || "",
        address_number: company.address_number || "",
        address_postal_code: company.address_postal_code || "",
        address_city: company.address_city || "",
        address_state_id: company.address_state_id || null,
        email: company.email || "",
        phone_number: company.phone_number || "",
        is_active: Boolean(company.is_active),
        logo: company.logo || null,
      });
    }
  }, [company, form]);

  const createMutation = useMutation({
    mutationFn: (data: CompanyFormSchema) => {
      const formattedData = {
        ...data,
        cnpj: removeDocumentMask(data.cnpj),
        // Relacionamento com Estado (Strapi 5 exige connect como array)
        address_state_id: data.address_state_id
          ? {
            connect: [{ id: Number(data.address_state_id.id) }],
          }
          : undefined,
      };
      return companyService.createCompany(formattedData);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Empresa criada com sucesso",
      });
      navigate("/companies");
    },
    onError: (error: any) => {
      console.error("Erro ao criar empresa:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar a empresa",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CompanyFormSchema) => {
      if (!id) throw new Error("ID não fornecido");
      const formattedData = {
        ...data,
        cnpj: removeDocumentMask(data.cnpj),
        // Relacionamento com Estado (idem)
        address_state_id: data.address_state_id
          ? {
            connect: [{ id: Number(data.address_state_id.id) }],
          }
          : undefined,
      };
      return companyService.updateCompany(id, formattedData);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Empresa atualizada com sucesso",
      });
      navigate("/companies");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar empresa:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar a empresa",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CompanyFormSchema) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar empresa" : "Nova empresa"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/companies"
      >
        <CompanyFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
