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
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const filterSchema = z.object({
  id: z.string().optional(),
  status_in: z.string().optional(),
  billing_date: z.date().optional().nullable(),
  vehicle_price: z.string().optional(),
  original_amount: z.string().optional(),
  current_amount: z.string().optional(),
  is_vehicle_financed: z.boolean().optional(),
  is_vehicle_special_plate: z.boolean().optional(),
  orderBy: z.string().optional(),
  orderDirection: z.enum(["asc", "desc"]).optional(),
});

type FilterValues = z.infer<typeof filterSchema>;

interface SalesOrderSearchFiltersProps {
  onFilter: (values: FilterValues) => void;
  onClear: () => void;
}

export const SalesOrderSearchFilters: React.FC<SalesOrderSearchFiltersProps> = ({
  onFilter,
  onClear,
}) => {
  const isMobile = useIsMobile();
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      id: "",
      status_in: "",
      billing_date: null,
      vehicle_price: "",
      original_amount: "",
      current_amount: "",
      is_vehicle_financed: undefined,
      is_vehicle_special_plate: undefined,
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
                        <SelectItem value="authorized">Autorizado</SelectItem>
                        <SelectItem value="pending">Pendente</SelectItem>
                        <SelectItem value="denied">Negado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="billing_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Data de Faturamento</FormLabel>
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
                name="vehicle_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preço do Veículo</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Digite o preço do veículo" 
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
                name="original_amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor Original</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Digite o valor original" 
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
                name="current_amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor Atual</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Digite o valor atual" 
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
                name="is_vehicle_financed"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Veículo Financiado</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        {field.value === undefined ? "Todos" : field.value ? "Somente financiados" : "Somente não financiados"}
                      </div>
                    </div>
                    <FormControl>
                      <div className="flex gap-2 items-center">
                        <span className="text-xs text-gray-500">Todos</span>
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={field.value !== undefined}
                          onChange={() => {
                            if (field.value === undefined) {
                              form.setValue('is_vehicle_financed', true);
                            } else {
                              form.setValue('is_vehicle_financed', undefined);
                            }
                          }}
                        />
                        <Switch
                          checked={field.value === true}
                          disabled={field.value === undefined}
                          onCheckedChange={(checked) => {
                            form.setValue('is_vehicle_financed', checked);
                          }}
                        />
                      </div>
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="is_vehicle_special_plate"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Placa Especial</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        {field.value === undefined ? "Todos" : field.value ? "Somente com placa especial" : "Somente sem placa especial"}
                      </div>
                    </div>
                    <FormControl>
                      <div className="flex gap-2 items-center">
                        <span className="text-xs text-gray-500">Todos</span>
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={field.value !== undefined}
                          onChange={() => {
                            if (field.value === undefined) {
                              form.setValue('is_vehicle_special_plate', true);
                            } else {
                              form.setValue('is_vehicle_special_plate', undefined);
                            }
                          }}
                        />
                        <Switch
                          checked={field.value === true}
                          disabled={field.value === undefined}
                          onCheckedChange={(checked) => {
                            form.setValue('is_vehicle_special_plate', checked);
                          }}
                        />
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
                          <SelectItem value="status_in">Status</SelectItem>
                          <SelectItem value="billing_date">Data de Faturamento</SelectItem>
                          <SelectItem value="vehicle_price">Preço do Veículo</SelectItem>
                          <SelectItem value="original_amount">Valor Original</SelectItem>
                          <SelectItem value="current_amount">Valor Atual</SelectItem>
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
