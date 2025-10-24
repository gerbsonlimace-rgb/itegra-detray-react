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
import { applyDocumentMask, removeDocumentMask } from "@/utils/masks";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { stateService } from "@/services/crud/stateService";
import { userService } from "@/services/crud/userService";

interface CompanyFormFieldsProps {
  form: any;
}

export function CompanyFormFields({ form }: CompanyFormFieldsProps) {
  const [maskedCnpj, setMaskedCnpj] = useState("");

  // Buscar estados
  const { data: statesResponse, isLoading: isLoadingStates } = useQuery({
    queryKey: ["states"],
    queryFn: async () => {
      return await stateService.getStates({}, 1, 100);
    }
  });

  // Buscar usuários
  const { data: usersResponse, isLoading: isLoadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      return await userService.getUsers({}, 1, 100);
    }
  });

  const states = statesResponse?.data || [];
  const users = usersResponse?.data || [];

  // Atualizar o valor mascarado quando o formulário for preenchido
  useEffect(() => {
    const currentCnpj = form.getValues("cnpj");
    if (currentCnpj) {
      setMaskedCnpj(applyDocumentMask(currentCnpj));
    }
  }, [form]);

  const handleCnpjChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: any) => {
    const value = e.target.value;
    const masked = applyDocumentMask(value);
    const clean = removeDocumentMask(value);
    
    setMaskedCnpj(masked);
    onChange(clean);
  };

  return (
    <Form {...form}>
      <Card className="mt-10">
        <CardContent className="space-y-6 mt-5">
          {/* Dados básicos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="trade_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome Fantasia</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="legal_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Razão Social</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="cnpj"
              render={({ field: { onChange, ...restField } }) => (
                <FormItem>
                  <FormLabel>CNPJ</FormLabel>
                  <FormControl>
                    <Input 
                      {...restField} 
                      value={maskedCnpj}
                      onChange={(e) => handleCnpjChange(e, onChange)}
                      className="mt-1.5"
                      placeholder="Digite o CNPJ"
                    />
                  </FormControl>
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

          {/* Endereço */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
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
              name="address_city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cidade</FormLabel>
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
                    <FormLabel className="flex items-center gap-1">
                      Estado
                      <span className="text-destructive">*</span>
                    </FormLabel>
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

          <FormField
            control={form.control}
            name="is_active"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Status</FormLabel>
                  <div className="text-sm text-muted-foreground">
                    {field.value ? "Empresa Ativa" : "Empresa Inativa"}
                  </div>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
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
