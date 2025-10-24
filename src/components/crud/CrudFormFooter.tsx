
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface CrudFormFooterProps {
  isSubmitting: boolean;
  onBack?: () => void;
  backPath?: string;
  submitLabel?: string;
  cancelLabel?: string;
  onSubmitClick?: (e: React.FormEvent) => void; // Novo callback para submit
}

export function CrudFormFooter({
  isSubmitting,
  onBack,
  backPath = "",
  submitLabel = "Salvar",
  cancelLabel = "Cancelar",
  onSubmitClick,
}: CrudFormFooterProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  // Manipulador para o clique no botão de submit
  const handleSubmitClick = (e: React.MouseEvent) => {
    if (onSubmitClick) {
      onSubmitClick(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="flex justify-end items-center gap-2 w-full p-4 border-t bg-gray-50">
      <Button
        type="button"
        variant="outline"
        onClick={handleBack}
        className="flex items-center gap-2"
      >
        <XCircle size={16} />
        {cancelLabel}
      </Button>

      <Button
        // Agora pode ser type="button" quando usado fora de um form
        type={onSubmitClick ? "button" : "submit"}
        variant="primary"
        disabled={isSubmitting}
        className="flex items-center gap-2"
        onClick={onSubmitClick ? handleSubmitClick : undefined}
      >
        <Save size={16} />
        {isSubmitting ? "Salvando..." : submitLabel}
      </Button>
    </div>
  );
}
