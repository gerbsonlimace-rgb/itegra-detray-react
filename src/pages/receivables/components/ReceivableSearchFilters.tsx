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
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { paymentMethodService } from "@/services/crud/paymentMethodService";

const filterSchema = z.object({
  id: z.string().optional(),
  document_number: z.string().optional(),
  amount: z.string().optional(),
  status_in: z.string().optional(),
  payment_date: z.date().optional().nullable(),
  payment_method_id: z.string().optional(),
  card_brand: z.string().optional(),
  installments: z.string().optional(),
  orderBy: z.string().optional(),
  orderDirection: z.enum(["asc", "desc"]).optional(),
});

type FilterValues = z.infer<typeof filterSchema>;

interface ReceivableSearchFiltersProps {
  onFilter: (values: FilterValues) => void;
  onClear: () => void;
}

export const ReceivableSearchFilters: React.FC<ReceivableSearchFiltersProps> = ({
  onFilter,
  onClear,
}) => {
  const isMobile = useIsMobile();
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  // Consulta para métodos de pagamento
  const { data: paymentMethods, error: paymentMethodsError, isLoading: paymentMethodsLoading } = useQuery({
    queryKey: ["payment-methods-all"],
    queryFn: async () => {
      console.log("Filtros: Carregando métodos de pagamento...");
      try {
        const response = await paymentMethodService.getPaymentMethods({}, 1, 100);
        console.log("Filtros: Métodos de pagamento carregados:", response.data);
        return response.data || [];
      } catch (error) {
        console.error("Filtros: Erro ao carregar métodos de pagamento:", error);
        return [];
      }
    }
  });

  console.log("Filtros: Métodos de pagamento disponíveis:", paymentMethods);
  console.log("Filtros: Erro ao carregar métodos de pagamento:", paymentMethodsError);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      id: "",
      document_number: "",
      amount: "",
      status_in: "",
      payment_date: null,
      payment_method_id: "",
      card_brand: "",
      installments: "",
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
              className={`grid grid-cols-1 ${isMobile ? "" : "md:grid-cols-2 lg:grid-cols-4"} gap-4 p-4`}
            >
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
                name="document_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número do Documento</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o número do documento" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Digite o valor" 
                        type="number" 
                        step="0.01" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="payment_method_id"
                render={({ field }) => {
                  console.log("Filtros: Renderizando campo payment_method_id com valor:", field.value);
                  // Garantir que o valor seja válido para o SelectItem
                  const fieldValue = field.value || "0";
                  console.log("Filtros: fieldValue para payment_method_id:", fieldValue);
                  
                  // Certifique-se de que os paymentMethods existem
                  const paymentMethodsArray = paymentMethods || [];
                  
                  return (
                    <FormItem>
                      <FormLabel>Meio de Pagamento</FormLabel>
                      <Select onValueChange={(value) => {
                        console.log("Filtros: Alterando payment_method_id para:", value);
                        // Converter "0" de volta para "" para o filtro
                        field.onChange(value === "0" ? "" : value);
                      }} value={fieldValue === "" ? "0" : fieldValue}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um meio de pagamento" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="0">Todos</SelectItem>
                          {paymentMethodsArray.length > 0 ? (
                            paymentMethodsArray.map((method) => {
                              console.log("Filtros: Renderizando item de payment_method:", method);
                              return (
                                <SelectItem key={method.id} value={String(method.id)}>
                                  {method.name}
                                </SelectItem>
                              );
                            })
                          ) : (
                            <SelectItem value="no-data">Nenhum método disponível</SelectItem>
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
                name="status_in"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">Todos</SelectItem>
                        <SelectItem value="paid">Pago</SelectItem>
                        <SelectItem value="pending">Pendente</SelectItem>
                        <SelectItem value="reversed">Estornado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="payment_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data de Pagamento</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Selecione uma data</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value || undefined}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="card_brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bandeira do Cartão</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite a bandeira do cartão" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="installments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parcelas</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Digite o número de parcelas" 
                        type="number" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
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
                          <SelectItem value="document_number">Número do Documento</SelectItem>
                          <SelectItem value="amount">Valor</SelectItem>
                          <SelectItem value="payment_date">Data de Pagamento</SelectItem>
                          <SelectItem value="status_in">Status</SelectItem>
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
