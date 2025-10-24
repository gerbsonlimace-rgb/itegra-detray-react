import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Layout } from "@/components/layout/Layout";
import { UserFormFields } from "@/pages/users/components/UserFormFields";
import { useToast } from "@/components/ui/use-toast";
import { User, userService } from "@/services/crud/userService";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CrudForm } from "@/components/crud";
import { stateService } from "@/services/crud/stateService";
import { roleService } from "@/services/crud/roleService";

const userFormSchema = z.object({
  id: z.number().optional(),
  username: z.string().min(11, "CPF/CNPJ é obrigatório"),
  email: z.string().email("Email inválido"),
  name: z.string().min(2, "Nome completo é obrigatório"),
  phone_number: z.string().optional(),
  blocked: z.boolean().default(false),
  type: z.enum(["company", "salesman", "admin"]).default("salesman"),
  role: z.any().refine((val) => {
    console.log("Validando role:", val);
    return val && val.id;
  }, "Permissão é obrigatória"),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
  address_street: z.string().optional(),
  address_number: z.string().optional(),
  address_postal_code: z.string().optional(),
  address_state_id: z.any().refine((val) => {
    return val && val.id;
  }, "Estado é obrigatório"),
  birth_date: z.string().optional(),
}).refine((data) => {
  console.log("Validação refinement - dados completos:", data);
  console.log("ID presente (modo edição):", !!data.id);

  // Validação de senha apenas para criação (quando não há ID)
  if (!data.id) {
    console.log("Modo criação - validando senha");
    console.log("Password:", data.password);
    console.log("ConfirmPassword:", data.confirmPassword);

    if (!data.password || data.password.length < 6) {
      console.log("Senha inválida ou muito curta");
      return false;
    }
    if (data.password !== data.confirmPassword) {
      console.log("Senhas não coincidem");
      return false;
    }
  } else {
    console.log("Modo edição - pulando validação de senha");
  }

  console.log("Validação passou");
  return true;
}, {
  message: "Senha deve ter pelo menos 6 caracteres e confirmação deve coincidir",
  path: ["confirmPassword"],
});

export type UserFormSchema = z.infer<typeof userFormSchema>;

export default function UserForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEditMode = Boolean(id);

  const form = useForm<UserFormSchema>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      phone_number: "",
      blocked: false,
      type: "salesman",
      role: null,
      password: "",
      confirmPassword: "",
      address_street: "",
      address_number: "",
      address_postal_code: "",
      address_state_id: null,
      birth_date: "",
    },
  });

  // Busca dados das permissões (roles)
  const { data: roles = [], isLoading: isLoadingRoles } = useQuery({
    queryKey: ["roles"],
    queryFn: async () => {
      return await roleService.getRoles();
    }
  });

  // Busca lista de estados
  const { data: statesResponse, isLoading: isLoadingStates } = useQuery({
    queryKey: ["states"],
    queryFn: async () => {
      return await stateService.getStates({}, 1, 100);
    },
  });

  const states = statesResponse?.data || [];

  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ["user", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        return await userService.getUser(Number(id));
      } catch (error) {
        toast({
          title: "Erro ao carregar usuário",
          description: "Não foi possível carregar os dados do usuário",
          variant: "destructive",
        });
        navigate("/users");
        return null;
      }
    },
    enabled: Boolean(id),
  });

  // Effect para atualizar o formulário quando os dados do usuário forem carregados
  // E quando roles e states estiverem disponíveis
  React.useEffect(() => {
    if (user && !isLoadingRoles && !isLoadingStates) {
      console.log('User data loaded:', user);
      console.log('States available:', states);
      console.log('Roles available:', roles);
      console.log('Setting form with ID:', user.id);
      
      form.reset({
        id: user.id,
        name: user.name || "",
        username: user.username || "",
        email: user.email || "",
        phone_number: user.phone_number || "",
        blocked: Boolean(user.blocked),
        type: user.type || "company",
        role: user.role || null,
        address_street: user.address_street || "",
        address_number: user.address_number || "",
        address_postal_code: user.address_postal_code || "",
        address_state_id: user.address_state_id || null,
        birth_date: user.birth_date || "",
        password: "",
        confirmPassword: "",
      });
    }
  }, [user, form, isLoadingRoles, isLoadingStates, states, roles]);

  const createMutation = useMutation({
    mutationFn: async (data: UserFormSchema) => {
      const userData = {
        ...data,
        provider: "local",
        confirmed: true,
        // Relacionamento com Role (Strapi 5 exige connect como array)
        role: data.role
          ? {
            connect: [{ id: Number(data.role.id) }],
          }
          : undefined,

        // Relacionamento com Estado (idem)
        address_state_id: data.address_state_id
          ? {
            connect: [{ id: Number(data.address_state_id.id) }],
          }
          : undefined,
        confirmPassword: undefined,
        birth_date: data.birth_date?.trim() ? data.birth_date : null,
      };

      console.log('Creating user with data:', userData);
      return userService.createUser(userData);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Usuário criado com sucesso",
      });
      navigate("/users");
    },
    onError: (error: any) => {
      console.error("Erro ao criar usuário:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível criar o usuário",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: UserFormSchema) => {
      if (!id) throw new Error("ID não fornecido");

      const userData = {
        ...data,
        // Remove campos de senha da atualização se estiverem vazios
        password: data.password && data.password.length > 0 ? data.password : undefined,
        confirmPassword: undefined,
        birth_date: data.birth_date?.trim() ? data.birth_date : null,
      };

      console.log('Updating user with data:', userData);
      return userService.updateUser(Number(id), userData);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Usuário atualizado com sucesso",
      });
      navigate("/users");
    },
    onError: (error: any) => {
      console.error("Erro ao atualizar usuário:", error);
      toast({
        title: "Erro",
        description: error.message || "Não foi possível atualizar o usuário",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: UserFormSchema) => {
    console.log('=== FORM SUBMIT ===');
    console.log('Form submitted with data:', data);
    console.log('Is Edit Mode:', isEditMode);

    // Validar manualmente para debug
    try {
      const validatedData = userFormSchema.parse(data);
      console.log('Dados validados com sucesso:', validatedData);
    } catch (error: any) {
      console.error('Erro de validação Zod:', error);
      console.error('Detalhes dos erros:', error.errors);

      // Mostrar erros na tela
      toast({
        title: "Erro de Validação",
        description: `Erro: ${error.errors?.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ')}`,
        variant: "destructive",
      });
      return;
    }

    if (isEditMode) {
      console.log('Executando update mutation');
      updateMutation.mutate(data);
    } else {
      console.log('Executando create mutation');
      createMutation.mutate(data);
    }
  };

  const isLoading = isLoadingUser || isLoadingRoles || isLoadingStates;

  // Adicionar log dos erros do formulário
  const formErrors = form.formState.errors;
  console.log('Form errors:', formErrors);
  console.log('Form is valid:', form.formState.isValid);
  console.log('Form is submitting:', form.formState.isSubmitting);

  return (
    <Layout>
      <CrudForm
        title={isEditMode ? "Editar usuário" : "Novo usuário"}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isLoading={isLoading}
        onSubmit={form.handleSubmit(onSubmit, (errors) => {
          console.error('=== FORM VALIDATION ERRORS ===');
          console.error('Erros de validação:', errors);

          // Mostrar erros na tela
          const errorMessages = Object.entries(errors).map(([field, error]) =>
            `${field}: ${(error as any)?.message || 'Erro desconhecido'}`
          ).join(', ');

          toast({
            title: "Erro de Validação",
            description: `Corrija os seguintes campos: ${errorMessages}`,
            variant: "destructive",
          });
        })}
        backPath="/users"
      >
        <UserFormFields
          form={form}
          roles={roles}
          states={states}
          isLoadingRoles={isLoadingRoles}
          isLoadingStates={isLoadingStates}
          isEditMode={isEditMode}
        />
      </CrudForm>
    </Layout>
  );
}
