import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { VehicleTypeFormFields } from "@/pages/vehicle-types/components/VehicleTypeFormFields";
import { useToast } from "@/components/ui/use-toast";
import { VehicleType, vehicleTypeService } from "@/services/crud/vehicleTypeService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";

const vehicleTypeFormSchema = z.object({
  documentId: z.string().optional(),
  name: z.string().min(2, "Nome é obrigatório").max(150, "Nome não pode exceder 150 caracteres"),
  description: z.string().max(500, "Descrição não pode exceder 500 caracteres").optional().nullable(),
  is_active: z.boolean().default(true),
});

export type VehicleTypeFormSchema = z.infer<typeof vehicleTypeFormSchema>;

export default function VehicleTypeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEditMode = Boolean(id);

  const form = useForm<VehicleTypeFormSchema>({
    resolver: zodResolver(vehicleTypeFormSchema),
    defaultValues: {
      name: "",
      description: "",
      is_active: true,
    },
  });

  const { data: vehicleType, isLoading } = useQuery({
    queryKey: ["vehicleType", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        return await vehicleTypeService.getVehicleType(id);
      } catch (error) {
        toast({
          title: "Erro ao carregar tipo de veículo",
          description: "Não foi possível carregar os dados do tipo de veículo",
          variant: "destructive",
        });
        navigate("/vehicle-types");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados do tipo de veículo forem carregados
  React.useEffect(() => {
    if (vehicleType) {
      form.reset({
        name: vehicleType.name || "",
        description: vehicleType.description || "",
        is_active: Boolean(vehicleType.is_active),
      });
    }
  }, [vehicleType, form]);

  const createMutation = useMutation({
    mutationFn: (data: VehicleTypeFormSchema) =>
      vehicleTypeService.createVehicleType(data),
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Tipo de veículo criado com sucesso",
      });
      navigate("/vehicle-types");
    },
    onError: (error: any) => {
      console.error("Erro ao criar tipo de veículo:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o tipo de veículo",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: VehicleTypeFormSchema) => {
      if (!id) throw new Error("ID não fornecido");
      return vehicleTypeService.updateVehicleType(id, data);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Tipo de veículo atualizado com sucesso",
      });
      navigate("/vehicle-types");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar tipo de veículo:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o tipo de veículo",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: VehicleTypeFormSchema) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar tipo de veículo" : "Novo tipo de veículo"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit)}
        backPath="/vehicle-types"
      >
        <VehicleTypeFormFields form={form} />
      </CrudForm>
    </Layout>
  );
}
