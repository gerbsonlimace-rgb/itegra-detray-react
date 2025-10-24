
import { useState, useEffect } from "react";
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
import { applyDocumentMask, removeDocumentMask, validateDocumentRealTime } from "@/utils/masks";

export function CustomerFormFields({ form }: any) {
  const [maskedCpfCnpj, setMaskedCpfCnpj] = useState("");
  const [documentError, setDocumentError] = useState("");

  // Função para lidar com a mudança no campo CPF/CNPJ
  const handleCpfCnpjChange = (e: React.ChangeEvent<HTMLInputElement>, onChange: any) => {
    const value = e.target.value;
    const masked = applyDocumentMask(value);
    const clean = removeDocumentMask(value);

    setMaskedCpfCnpj(masked);
    onChange(clean);

    // Validação em tempo real usando a nova função
    const validation = validateDocumentRealTime(clean);
    setDocumentError(validation.error);
  };

  // Atualizar o valor mascarado quando o formulário for preenchido
  useEffect(() => {
    const subscription = form.watch((values) => {
      const currentValue = values.cpf_cnpj;
      if (currentValue) {
        setMaskedCpfCnpj(applyDocumentMask(currentValue));
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);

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
                    <Input {...field} className="mt-1.5" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="cpf_cnpj"
              render={({ field: { onChange, ...restField } }) => (
                <FormItem>
                  <FormLabel>CPF/CNPJ</FormLabel>
                  <FormControl>
                    <Input
                      {...restField}
                      value={maskedCpfCnpj}
                      onChange={(e) => handleCpfCnpjChange(e, onChange)}
                      className={`mt-1.5 ${documentError ? 'border-red-500' : ''}`}
                      placeholder="Digite o CPF ou CNPJ"
                    />
                  </FormControl>
                  {documentError && (
                    <p className="text-sm text-red-500">{documentError}</p>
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
        </CardContent>
      </Card>
    </Form>
  );
}
