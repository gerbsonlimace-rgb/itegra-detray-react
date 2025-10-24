
import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Trash2, Eye, File } from "lucide-react";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface FileInfo {
  id: number;
  name: string;
  url: string;
  size: number;
  mime: string;
}

interface PdfUploadButtonProps {
  currentFiles?: FileInfo[] | null;
  onChange: (files: FileInfo[]) => void;
  onView?: (fileUrl: string) => void;
}

export function PdfUploadButton({ currentFiles = [], onChange, onView }: PdfUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Sempre inicializar como array vazio para evitar erros
  const [files, setFiles] = useState<FileInfo[]>([]);
  
  // Inicializar os arquivos ao montar o componente ou quando currentFiles mudar
  useEffect(() => {
    // Assegurar que files seja sempre um array
    const safeFiles = Array.isArray(currentFiles) ? currentFiles : [];
    console.log("PdfUploadButton - currentFiles:", safeFiles);
    setFiles(safeFiles);
  }, [currentFiles]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    const invalidFiles = selectedFiles.filter(file => file.type !== 'application/pdf');
    
    if (invalidFiles.length > 0) {
      toast.error('Por favor, selecione apenas arquivos PDF');
      return;
    }

    const newFiles: FileInfo[] = selectedFiles.map(file => ({
      // Usar timestamp com random para garantir IDs únicos temporários
      id: Date.now() + Math.random(),
      name: file.name,
      url: URL.createObjectURL(file),
      size: file.size,
      mime: file.type
    }));

    // Log files before updating
    console.log("Arquivos atuais:", files);
    console.log("Novos arquivos:", newFiles);
    
    // Combine existing and new files
    const updatedFiles = [...files, ...newFiles];
    console.log("Arquivos combinados:", updatedFiles);
    
    // Atualizar estado local
    setFiles(updatedFiles);
    
    // Propagar a mudança para cima
    onChange(updatedFiles);
    
    // Reset file input to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = (fileId: number) => {
    console.log("Removendo arquivo com ID:", fileId);
    const updatedFiles = files.filter(file => file.id !== fileId);
    console.log("Arquivos após remoção:", updatedFiles);
    
    // Atualizar estado local
    setFiles(updatedFiles);
    
    // Propagar a mudança para cima
    onChange(updatedFiles);
  };

  const handleView = (fileUrl: string) => {
    if (onView) {
      onView(fileUrl);
    } else {
      window.open(fileUrl, '_blank');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="application/pdf"
          className="hidden"
          multiple
        />
        
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="mr-2 h-4 w-4" />
          Adicionar PDF
        </Button>
      </div>

      {files.length > 0 && (
        <ScrollArea className="h-[200px] border rounded-md p-2">
          <div className="grid gap-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 border rounded-md bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <File className="h-8 w-8 text-red-500 flex-shrink-0" />
                  <div className="flex flex-col overflow-hidden">
                    <span className="font-medium text-sm truncate max-w-[200px]">
                      {file.name}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatFileSize(file.size)}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleView(file.url)}
                    className="h-8 w-8 p-0"
                    title="Visualizar"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemove(file.id)}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                    title="Remover"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
