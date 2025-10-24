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
import { applyDocumentMask, removeDocumentMask } from "@/utils/masks";

const filterSchema = z.object({
  id: z.string().optional(),
  trade_name: z.string().optional(),
  legal_name: z.string().optional(),
  cnpj: z.string().optional(),
  email: z.string().optional(),
  phone_number: z.string().optional(),
  address_city: z.string().optional(),
  is_active: z.boolean().optional(),
  orderBy: z.string().optional(),
  orderDirection: z.enum(["asc", "desc"]).optional(),
});

type FilterValues = z.infer<typeof filterSchema>;

interface CompanySearchFiltersProps {
  onFilter: (values: FilterValues) => void;
  onClear: () => void;
}

export const CompanySearchFilters: React.FC<CompanySearchFiltersProps> = ({
  onFilter,
  onClear,
}) => {
  const isMobile = useIsMobile();
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      id: "",
      trade_name: "",
      legal_name: "",
      cnpj: "",
      email: "",
      phone_number: "",
      address_city: "",
      is_active: true,
      orderBy: "",
      orderDirection: "asc",
    },
  });

  const handleSubmit = (values: FilterValues) => {
    // Se existe um CNPJ, remove a máscara antes de enviar para o backend
    if (values.cnpj) {
      values.cnpj = removeDocumentMask(values.cnpj);
    }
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
                name="trade_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Fantasia</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o nome fantasia" {...field} />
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
                      <Input placeholder="Digite a razão social" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cnpj"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CNPJ</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Digite o CNPJ" 
                        {...field}
                        value={field.value ? applyDocumentMask(field.value) : ''}
                        onChange={(e) => {
                          // Permite apenas números no input
                          const value = e.target.value;
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o email" {...field} />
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
                      <Input placeholder="Digite o telefone" {...field} />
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
                      <Input placeholder="Digite a cidade" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Status</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Apenas empresas {field.value ? "ativas" : "inativas"}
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
                          <SelectItem value="trade_name">Nome Fantasia</SelectItem>
                          <SelectItem value="legal_name">Razão Social</SelectItem>
                          <SelectItem value="cnpj">CNPJ</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="address_city">Cidade</SelectItem>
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
