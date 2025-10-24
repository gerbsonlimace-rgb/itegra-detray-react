import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { stateService } from "@/services/crud/stateService";
import { vehicleTypeService } from "@/services/crud/vehicleTypeService";
import { useEffect, useState } from "react";

export function SalesItemFormFields({ form }: any) {
  // Carregar os estados para o select
  const { data: states, isLoading: statesLoading, error: statesError } = useQuery({
    queryKey: ["states-all"],
    queryFn: async () => {
      console.log("Carregando estados...");
      const response = await stateService.getStates({}, 1, 100);
      console.log("Estados carregados:", response.data);
      return response.data || [];
    }
  });

  // Consulta para tipos de veículos usando o vehicleTypeService
  const { data: vehicleTypes, isLoading: vehicleTypesLoading, error: vehicleTypesError } = useQuery({
    queryKey: ["vehicle-types-all"],
    queryFn: async () => {
      console.log("Carregando tipos de veículo...");
      try {
        const response = await vehicleTypeService.getVehicleTypes({}, 1, 100);
        console.log("Tipos de veículo carregados:", response.data);
        return response.data || [];
      } catch (error) {
        console.error("Erro ao carregar tipos de veículo:", error);
        return [];
      }
    }
  });

  // Log para debugging dos valores do formulário
  console.log("Valores do formulário:", form.getValues());
  console.log("Valor vehicle_type_id:", form.getValues().vehicle_type_id);
  console.log("Valor state_id:", form.getValues().state_id);

  // Log para debugging dos dados carregados
  console.log("Estados carregados:", states);
  console.log("Tipos de veículo carregados:", vehicleTypes);
  console.log("Erro ao carregar estados:", statesError);
  console.log("Erro ao carregar tipos de veículo:", vehicleTypesError);

  // Verificar se os dados foram carregados antes de renderizar os selects
  if (vehicleTypesLoading) {
    console.log("Carregando tipos de veículo...");
    return <div>Carregando tipos de veículo...</div>;
  }

  if (statesLoading) {
    console.log("Carregando estados...");
    return <div>Carregando estados...</div>;
  }

  // Certificar-se de que os arrays existem para evitar erros
  const vehicleTypesArray = vehicleTypes || [];
  const statesArray = states || [];

  console.log("vehicleTypesArray para renderização:", vehicleTypesArray);
  console.log("statesArray para renderização:", statesArray);

  return (
    <Form {...form}>
      <Card className="mt-10">
        <CardContent className="space-y-6 mt-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" maxLength={100} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preço</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      className="mt-1.5"
                      type="number"
                      step="0.01"
                      min={0}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        field.onChange(isNaN(value) ? 0 : value);
                      }}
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
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      className="mt-1.5"
                      maxLength={500}
                      placeholder="Descrição do item de venda"
                      rows={3}
                    />
                  </FormControl>
                  <FormDescription>
                    Máximo de 500 caracteres
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="billing_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Cobrança</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo de cobrança" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="fixed_value">Valor Fixo</SelectItem>
                      <SelectItem value="percentage">Percentual</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Define se o valor é um valor fixo ou percentual
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="vehicle_type_id"
              render={({ field }) => {
                console.log("Renderizando campo vehicle_type_id com valor:", field.value);
                // Garantir que o valor seja válido para o SelectItem
                const fieldValue = field.value?.id?.toString() || "0";
                console.log("fieldValue para vehicle_type_id:", fieldValue);

                return (
                  <FormItem>
                    <FormLabel>Tipo de Veículo</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        console.log("Selecionando vehicle_type_id:", value);
                        // Usando "0" para indicar "Nenhum"
                        const selectedValue = value === "0" ? null : value;
                        const selectedType = selectedValue
                          ? vehicleTypesArray.find(t => t.id === Number(selectedValue))
                          : null;
                        console.log("selectedType:", selectedType);
                        field.onChange(selectedType ? { id: Number(selectedValue) } : null);
                      }}
                      value={fieldValue}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um tipo de veículo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vehicleTypesArray.length > 0 ? (
                          vehicleTypesArray.map((type) => {
                            console.log("Renderizando item de vehicle_type:", type);
                            return (
                              <SelectItem key={type.id} value={String(type.id)}>
                                {type.name}
                              </SelectItem>
                            );
                          })
                        ) : (
                          <SelectItem value="no-data">Nenhum tipo disponível</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="state_id"
              render={({ field }) => {
                console.log("Renderizando campo state_id com valor:", field.value);
                // Garantir que o valor seja válido para o SelectItem
                const fieldValue = field.value?.id?.toString() || "0";
                console.log("fieldValue para state_id:", fieldValue);

                return (
                  <FormItem>
                    <FormLabel>Estado</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        console.log("Selecionando state_id:", value);
                        // Usando "0" para indicar "Nenhum"
                        const selectedValue = value === "0" ? null : value;
                        const selectedState = selectedValue
                          ? statesArray.find(s => s.id === Number(selectedValue))
                          : null;
                        console.log("selectedState:", selectedState);
                        field.onChange(selectedState ? { id: Number(selectedValue) } : null);
                      }}
                      value={fieldValue}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um estado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {statesArray.length > 0 ? (
                          statesArray.map((state) => {
                            console.log("Renderizando item de state:", state);
                            return (
                              <SelectItem key={state.id} value={String(state.id)}>
                                {state.name} ({state.abbreviation})
                              </SelectItem>
                            );
                          })
                        ) : (
                          <SelectItem value="no-data">Nenhum estado disponível</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Obrigatório quando for taxa estadual
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="is_discount_allowed"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Permite Desconto</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      {field.value ? "É permitido aplicar desconto" : "Não é permitido aplicar desconto"}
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

            <FormField
              control={form.control}
              name="is_state_tax"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Taxa Estadual</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      {field.value ? "Este item é uma taxa estadual" : "Este item não é uma taxa estadual"}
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="is_vehicle_financed"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Veículo Financiado</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      {field.value ? "Aplicável a veículos financiados" : "Não aplicável a veículos financiados"}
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

            <FormField
              control={form.control}
              name="is_special_plate"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Placa Especial</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      {field.value ? "Aplicável a placas especiais" : "Não aplicável a placas especiais"}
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="is_ipva"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">IPVA</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      {field.value ? "Este item é um IPVA" : "Este item não é um IPVA"}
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
          </div>
        </CardContent>
      </Card>
    </Form>
  );
}
