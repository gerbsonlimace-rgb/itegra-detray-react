import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { StateFormFields } from "@/pages/states/components/StateFormFields";
import { useToast } from "@/components/ui/use-toast";
import { State, stateService } from "@/services/crud/stateService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";

const stateFormSchema = z.object({
  id: z.number().optional(),
  documentId: z.string().optional(),
  name: z.string().min(2, "Nome é obrigatório"),
  abbreviation: z.string().length(2, "A sigla deve ter exatamente 2 caracteres"),
});

export type StateFormSchema = z.infer<typeof stateFormSchema>;

export default function StateForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEditMode = Boolean(id);

  const form = useForm<StateFormSchema>({
    resolver: zodResolver(stateFormSchema),
    defaultValues: {
      name: "",
      abbreviation: "",
    },
  });

  const { data: state, isLoading } = useQuery({
    queryKey: ["state", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        return await stateService.getState(id);
      } catch (error) {
        toast({
          title: "Erro ao carregar estado",
          description: "Não foi possível carregar os dados do estado",
          variant: "destructive",
        });
        navigate("/states");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados do estado forem carregados
  React.useEffect(() => {
    if (state) {
      form.reset({
        name: state.name || "",
        abbreviation: state.abbreviation || "",
      });
    }
  }, [state, form, id]);

  const createMutation = useMutation({
    mutationFn: (data: StateFormSchema) =>
      stateService.createState(data),
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Estado criado com sucesso",
      });
      navigate("/states");
    },
    onError: (error: any) => {
      console.error("Erro ao criar estado:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o estado",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: StateFormSchema) => {
      if (!id) throw new Error("ID não fornecido");
      return stateService.updateState(id, {
        name: data.name,
        abbreviation: data.abbreviation
      });
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Estado atualizado com sucesso",
      });
      navigate("/states");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar estado:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o estado",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: StateFormSchema) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar estado" : "Novo estado"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/states"
      >
        <StateFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
