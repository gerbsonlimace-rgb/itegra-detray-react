
import { UseFormReturn } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { applyDocumentMask, removeDocumentMask, validateDocumentRealTime } from "@/utils/masks";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Role } from "@/services/crud/roleService";
import { State } from "@/services/crud/stateService";

interface UserFormFieldsProps {
  form: any;
  roles?: Role[];
  states?: State[];
  isLoadingRoles?: boolean;
  isLoadingStates?: boolean;
  isEditMode?: boolean;
}

export function UserFormFields({
  form,
  roles = [],
  states = [],
  isLoadingRoles = false,
  isLoadingStates = false,
  isEditMode = false
}: UserFormFieldsProps) {
  const { user } = useAuth();
  const isAdminLogged = user?.type === 'admin';
  const [maskedUsername, setMaskedUsername] = useState("");
  const [usernameError, setUsernameError] = useState("");

  // Atualizar o valor mascarado quando o formulário for preenchido
  useEffect(() => {
    const subscription = form.watch((values) => {
      const currentValue = values.username;
      if (currentValue) {
        setMaskedUsername(applyDocumentMask(currentValue));
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: any) => {
    const value = e.target.value;
    const masked = applyDocumentMask(value);
    const clean = removeDocumentMask(value);

    setMaskedUsername(masked);
    onChange(clean);

    // Validação em tempo real usando a nova função
    const validation = validateDocumentRealTime(clean);
    setUsernameError(validation.error);
  };

  // Log para debugging - mais detalhado
  const formValues = form.getValues();
  console.log("=== FORM VALUES DEBUG ===");
  console.log("Form values completos:", formValues);
  console.log("Role value:", formValues.role);
  console.log("State value:", formValues.address_state_id);
  console.log("Username:", formValues.username);
  console.log("Password:", formValues.password);
  console.log("ConfirmPassword:", formValues.confirmPassword);
  console.log("IsEditMode:", isEditMode);
  console.log("States disponíveis:", states);
  console.log("Roles disponíveis:", roles);

  return (
    <Form {...form}>
      <Card className="mt-10">
        <CardContent className="space-y-6 mt-5">
          {/* Dados básicos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome Completo</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field: { onChange, ...restField } }) => (
                <FormItem>
                  <FormLabel>CPF/CNPJ</FormLabel>
                  <FormControl>
                    <Input
                      {...restField}
                      value={maskedUsername}
                      onChange={(e) => handleUsernameChange(e, onChange)}
                      className={`mt-1.5 ${usernameError ? 'border-red-500' : ''}`}
                      placeholder="Digite o CPF ou CNPJ"
                    />
                  </FormControl>
                  {usernameError && (
                    <p className="text-sm text-red-500">{usernameError}</p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail</FormLabel>
                  <FormControl>
                    <Input {...field} type="email" className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Telefone</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Campos de senha - apenas para criação */}
          {!isEditMode && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        className="mt-1.5"
                        placeholder="Mínimo 6 caracteres"
                        onChange={(e) => {
                          console.log("Password changed:", e.target.value);
                          field.onChange(e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmar Senha</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        className="mt-1.5"
                        placeholder="Confirme a senha"
                        onChange={(e) => {
                          console.log("ConfirmPassword changed:", e.target.value);
                          field.onChange(e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}

          {/* Endereço */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <FormField
              control={form.control}
              name="address_street"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address_postal_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CEP</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address_state_id"
              render={({ field }) => {
                console.log("Renderizando campo address_state_id com valor:", field.value);
                const fieldValue = field.value?.id?.toString() || "0";
                console.log("fieldValue para address_state_id:", fieldValue);

                return (
                  <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        console.log("Selecionando address_state_id:", value);
                        const selectedValue = value === "0" ? null : value;
                        const selectedState = selectedValue
                          ? states.find(s => s.id === Number(selectedValue))
                          : null;
                        console.log("selectedState:", selectedState);
                        field.onChange(selectedState);
                      }}
                      value={fieldValue}
                      disabled={isLoadingStates}
                    >
                      <FormControl>
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder={isLoadingStates ? "Carregando..." : "Selecione um estado"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {states.map((state) => (
                          <SelectItem key={state.id} value={String(state.id)}>
                            {state.name} - {state.abbreviation}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="birth_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data de Nascimento</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => {
                console.log("=== ROLE FIELD DEBUG ===");
                console.log("Renderizando campo role com valor:", field.value);
                console.log("Tipo do valor role:", typeof field.value);
                console.log("field.value tem id?", field.value?.id);

                const fieldValue = field.value?.id?.toString() || "0";
                console.log("fieldValue computado para role:", fieldValue);
                console.log("roles disponíveis:", roles);

                return (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1">
                      Permissão
                      <span className="text-destructive">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={(value) => {
                        console.log("=== ROLE CHANGE EVENT ===");
                        console.log("Selecionando role com value:", value);
                        const selectedValue = value === "0" ? null : value;
                        const selectedRole = selectedValue
                          ? roles.find(r => r.id === Number(selectedValue))
                          : null;
                        console.log("selectedRole encontrada:", selectedRole);
                        console.log("Valor que será definido no field:", selectedRole);
                        field.onChange(selectedRole);
                      }}
                      value={fieldValue}
                      disabled={isLoadingRoles}
                    >
                      <FormControl>
                        <SelectTrigger className="mt-1.5">
                          <SelectValue placeholder={isLoadingRoles ? "Carregando..." : "Selecione uma permissão"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem key={role.id} value={String(role.id)}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          </div>

          <FormField
            control={form.control}
            name="blocked"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Status</FormLabel>
                  <div className="text-sm text-muted-foreground">
                    {field.value ? "Usuário Bloqueado" : "Usuário Ativo"}
                  </div>
                </div>
                <FormControl>
                  <Switch
                    checked={!field.value}
                    onCheckedChange={(checked) => field.onChange(!checked)}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </Form>
  );
}
