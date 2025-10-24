
import React from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { ReceivableFormSchema } from "../ReceivableForm";
import { useQuery } from "@tanstack/react-query";
import { paymentMethodService } from "@/services/crud/paymentMethodService";

interface ReceivableFormFieldsProps {
  form: UseFormReturn<ReceivableFormSchema>;
}

export function ReceivableFormFields({ form }: ReceivableFormFieldsProps) {
  // Consulta para métodos de pagamento usando o paymentMethodService
  const { data: paymentMethods, isLoading: paymentMethodsLoading } = useQuery({
    queryKey: ["payment-methods-all"],
    queryFn: async () => {
      console.log("Carregando métodos de pagamento...");
      try {
        const response = await paymentMethodService.getPaymentMethods({}, 1, 100);
        console.log("Métodos de pagamento carregados:", response.data);
        return response.data || [];
      } catch (error) {
        console.error("Erro ao carregar métodos de pagamento:", error);
        return [];
      }
    }
  });

  // Log para debugging dos valores do formulário
  console.log("Valores do formulário:", form.getValues());
  console.log("Valor payment_method_id:", form.getValues().payment_method_id);
  console.log("Valor status_in:", form.getValues().status_in);

  // Certificar-se de que os arrays existem para evitar erros
  const paymentMethodsArray = paymentMethods || [];

  return (
    <Form {...form}>
      <Card className="mt-10">
        <CardContent className="space-y-6 mt-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="document_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número do Documento</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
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
                      {...field}
                      type="number"
                      step="0.01"
                      className="mt-1.5"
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
              name="payment_method_id"
              render={({ field }) => {
                console.log("Renderizando campo payment_method_id com valor:", field.value);
                
                return (
                  <FormItem>
                    <FormLabel>Meio de Pagamento</FormLabel>
                    <Select
                      onValueChange={(value) => {
                        if (value === "0") {
                          field.onChange(null);
                        } else {
                          const selectedMethod = paymentMethodsArray.find(m => m.id === Number(value));
                          if (selectedMethod) {
                            field.onChange({ 
                              id: selectedMethod.id,
                              name: selectedMethod.name 
                            });
                          }
                        }
                      }}
                      value={field.value?.id ? String(field.value.id) : "0"}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um meio de pagamento">
                            {field.value?.name || "Selecione um meio de pagamento"}
                          </SelectValue>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="0">Nenhum</SelectItem>
                        {paymentMethodsArray.map((method) => (
                          <SelectItem key={method.id} value={String(method.id)}>
                            {method.name}
                          </SelectItem>
                        ))}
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
              render={({ field }) => {
                // Log para depuração
                console.log("Renderizando status_in com valor:", field.value);
                
                return (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o status">
                            {field.value === "paid" && "Pago"}
                            {field.value === "pending" && "Pendente"}
                            {field.value === "reversed" && "Estornado"}
                            {!field.value && "Selecione o status"}
                          </SelectValue>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="paid">Pago</SelectItem>
                        <SelectItem value="pending">Pendente</SelectItem>
                        <SelectItem value="reversed">Estornado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              name="installments"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número de Parcelas</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      className="mt-1.5"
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
              name="card_brand"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bandeira do Cartão</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="card_last4"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Últimos 4 dígitos do cartão</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      maxLength={4}
                      className="mt-1.5"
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
              name="authorization_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código de Autorização</FormLabel>
                  <FormControl>
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>
    </Form>
  );
}
