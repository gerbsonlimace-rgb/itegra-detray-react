// src/pages/roles/components/RoleFormFields.tsx

import { UseFormReturn } from "react-hook-form";
import { RoleFormSchema } from "../RoleForm";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  form: UseFormReturn<RoleFormSchema>;
}

export function RoleFormFields({ form }: Props) {
  return (
    <Form {...form}>
      <Card className="mt-10">
        <CardContent className="space-y-6 mt-5">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome</FormLabel>
                <FormControl>
                  <Input {...field} onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value);
                    form.setValue("type" as any, value.toLowerCase()); // preenchimento automático
                  }} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </CardContent>
      </Card>
    </Form>
  );
}
