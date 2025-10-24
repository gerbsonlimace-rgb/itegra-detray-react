import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { stateService } from "@/services/crud/stateService";

const filterSchema = z.object({
  id: z.string().optional(),
  documentId: z.string().optional(), // Adicionado filtro por documentId
  name: z.string().optional(),
  price: z.string().optional(),
  billing_type: z.enum(["", "fixed_value", "percentage"]).optional(),
  is_state_tax: z.boolean().optional().nullable(),
  is_vehicle_financed: z.boolean().optional().nullable(),
  is_special_plate: z.boolean().optional().nullable(),
  is_ipva: z.boolean().optional().nullable(),
  state_id: z.string().optional(),
  orderBy: z.string().optional(),
  orderDirection: z.enum(["asc", "desc"]).optional(),
});

type FilterValues = z.infer<typeof filterSchema>;

interface SalesItemSearchFiltersProps {
  onFilter: (values: FilterValues) => void;
  onClear: () => void;
}

export const SalesItemSearchFilters: React.FC<SalesItemSearchFiltersProps> = ({
  onFilter,
  onClear,
}) => {
  const isMobile = useIsMobile();
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  const { data: states, error: statesError, isLoading: statesLoading } = useQuery({
    queryKey: ["states-all"],
    queryFn: async () => {
      console.log("Filtros: Carregando estados...");
      try {
        const response = await stateService.getStates({}, 1, 100);
        console.log("Filtros: Estados carregados:", response.data);
        return response.data || [];
      } catch (error) {
        console.error("Filtros: Erro ao carregar estados:", error);
        return [];
      }
    }
  });

  console.log("Filtros: Estados disponíveis:", states);
  console.log("Filtros: Erro ao carregar estados:", statesError);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      id: "",
      documentId: "", // Inicializado
      name: "",
      price: "",
      billing_type: "",
      is_state_tax: null,
      is_vehicle_financed: null,
      is_special_plate: null,
      is_ipva: null,
      state_id: "",
      orderBy: "",
      orderDirection: "asc",
    },
  });

  const handleSubmit = (values: FilterValues) => {
    onFilter(values);
  };

  const handleClear = () => {
    form.reset();
    onClear();
  };

  return (
    <Card className="mb-6">
      {isMobile && (
        <div
          className="p-4 flex items-center justify-between cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <span className="font-medium">Filtros de busca</span>
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      )}

      {(!isMobile || isExpanded) && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <CardContent
              className={`grid grid-cols-1 ${isMobile ? "" : "md:grid-cols-2 lg:grid-cols-3"} gap-4 p-4`}
            >
              <FormField
                control={form.control}
                name="documentId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o Document ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o nome" {...field} />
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
                        placeholder="Digite o preço"
                        type="number"
                        step="0.01"
                        min="0"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="billing_type"
                render={({ field }) => {
                  console.log("Filtros: Renderizando campo billing_type com valor:", field.value);
                  // Garantir que o valor seja válido para o SelectItem
                  const fieldValue = field.value || "0";
                  console.log("Filtros: fieldValue para billing_type:", fieldValue);
                  
                  return (
                    <FormItem>
                      <FormLabel>Tipo de Cobrança</FormLabel>
                      <Select onValueChange={(value) => {
                        console.log("Filtros: Alterando billing_type para:", value);
                        // Converter "0" de volta para "" para o filtro
                        field.onChange(value === "0" ? "" : value);
                      }} value={fieldValue}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">Todos</SelectItem>
                          <SelectItem value="fixed_value">Valor Fixo</SelectItem>
                          <SelectItem value="percentage">Percentual</SelectItem>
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
                  console.log("Filtros: Renderizando campo state_id com valor:", field.value);
                  // Garantir que o valor seja válido para o SelectItem
                  const fieldValue = field.value || "0";
                  console.log("Filtros: fieldValue para state_id:", fieldValue);
                  
                  // Certifique-se de que os states existem
                  const statesArray = states || [];
                  
                  return (
                    <FormItem>
                      <FormLabel>Estado</FormLabel>
                      <Select onValueChange={(value) => {
                        console.log("Filtros: Alterando state_id para:", value);
                        // Converter "0" de volta para "" para o filtro
                        field.onChange(value === "0" ? "" : value);
                      }} value={fieldValue === "" ? "0" : fieldValue}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um estado" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">Todos</SelectItem>
                          {statesArray.length > 0 ? (
                            statesArray.map((state) => {
                              console.log("Filtros: Renderizando item de state:", state);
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
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />

              <FormField
                control={form.control}
                name="is_state_tax"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Taxa estadual</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        {field.value === null 
                          ? "Todos" 
                          : field.value 
                            ? "Apenas taxas estaduais" 
                            : "Excluir taxas estaduais"}
                      </div>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant={field.value === null ? "default" : "outline"}
                          size="sm"
                          onClick={() => form.setValue("is_state_tax", null)}
                        >
                          Todos
                        </Button>
                        <Button
                          type="button"
                          variant={field.value === true ? "default" : "outline"}
                          size="sm"
                          onClick={() => form.setValue("is_state_tax", true)}
                        >
                          Sim
                        </Button>
                        <Button
                          type="button"
                          variant={field.value === false ? "default" : "outline"}
                          size="sm"
                          onClick={() => form.setValue("is_state_tax", false)}
                        >
                          Não
                        </Button>
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="is_ipva"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">IPVA</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        {field.value === null 
                          ? "Todos" 
                          : field.value 
                            ? "Apenas IPVA" 
                            : "Excluir IPVA"}
                      </div>
                    </div>
                    <FormControl>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant={field.value === null ? "default" : "outline"}
                          size="sm"
                          onClick={() => form.setValue("is_ipva", null)}
                        >
                          Todos
                        </Button>
                        <Button
                          type="button"
                          variant={field.value === true ? "default" : "outline"}
                          size="sm"
                          onClick={() => form.setValue("is_ipva", true)}
                        >
                          Sim
                        </Button>
                        <Button
                          type="button"
                          variant={field.value === false ? "default" : "outline"}
                          size="sm"
                          onClick={() => form.setValue("is_ipva", false)}
                        >
                          Não
                        </Button>
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex items-center gap-4">
                <FormField
                  control={form.control}
                  name="orderBy"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Ordenar por</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um campo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="id">ID</SelectItem>
                          <SelectItem value="name">Nome</SelectItem>
                          <SelectItem value="price">Preço</SelectItem>
                          <SelectItem value="billing_type">Tipo de Cobrança</SelectItem>
                          <SelectItem value="createdAt">Data de criação</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="orderDirection"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Direção</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || "asc"}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="asc">Crescente</SelectItem>
                          <SelectItem value="desc">Decrescente</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>

            <div className="flex justify-end gap-3 p-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
                className="gap-2"
              >
                <X size={16} />
                Limpar
              </Button>
              <Button
                type="submit"
                variant="primary"
                className={`bg-blue-600 text-white hover:bg-blue-700 ${isMobile ? "flex-1" : ""}`}
              >
                Filtrar
              </Button>
            </div>
          </form>
        </Form>
      )}
    </Card>
  );
};
