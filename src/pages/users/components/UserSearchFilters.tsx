// src/pages/users/components/UserSearchFilters.tsx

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

const filterSchema = z.object({
  id: z.string().optional(),
  username: z.string().optional(),
  email: z.string().optional(),
  name: z.string().optional(),
  blocked: z.boolean().optional(),
  orderBy: z.string().optional(),
  orderDirection: z.enum(["asc", "desc"]).optional(),
});

type FilterValues = z.infer<typeof filterSchema>;

interface UserSearchFiltersProps {
  onFilter: (values: FilterValues) => void;
  onClear: () => void;
}

export const UserSearchFilters: React.FC<UserSearchFiltersProps> = ({
  onFilter,
  onClear,
}) => {
  const isMobile = useIsMobile();
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      id: "",
      username: "",
      email: "",
      name: "",
      blocked: false,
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
                    <FormLabel>ID do Usuário</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input placeholder="Digite o username" {...field} />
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
                      <Input
                        type="email"
                        placeholder="Digite o email"
                        {...field}
                      />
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
                name="blocked"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Status</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Apenas usuários {field.value ? "bloqueados" : "ativos"}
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
                          <SelectItem value="username">Usuário</SelectItem>
                          <SelectItem value="name">Nome completo</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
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
