
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

interface CrudFormHeaderProps {
  title: string;
  selectedCount?: number;
  backPath?: string;
  isSubmitting?: boolean;
  showTitle?: boolean;
}

export function CrudFormHeader({
  title,
  selectedCount,
  backPath,
  isSubmitting,
  showTitle = true
}: CrudFormHeaderProps) {
  const navigate = useNavigate();
  
  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        {backPath !== undefined && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleBack}
            disabled={isSubmitting}
            className="mr-2"
          >
            <ArrowLeft size={18} />
          </Button>
        )}
        {showTitle && <h1 className="text-xl md:text-xl font-medium text-gray-800">{title}</h1>}
        {selectedCount > 0 && (
          <Badge variant="default" className="text-white">
            {selectedCount} selecionado(s)
          </Badge>
        )}
      </div>
    </div>
  );
}
