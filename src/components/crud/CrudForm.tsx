
import React, { ReactNode } from "react";
import { CrudFormHeader } from "./CrudFormHeader";
import { CrudFormFooter } from "./CrudFormFooter";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface CrudRelation {
  key: string;
  title: string;
  content: ReactNode;
}

interface CrudFormProps {
  title: string;
  showTitle?: boolean;
  isSubmitting: boolean;
  isLoading: Boolean;
  onSubmit: (e: React.FormEvent) => void;
  onBack?: () => void;
  backPath?: string;
  submitLabel?: string;
  cancelLabel?: string;
  children: ReactNode;
  showFooter?: boolean;
  relations?: CrudRelation[];
  relationsLayout?: "tabs" | "sequential" | "tabLeft";
  labelTabLeft?: string;
  dialogContent?: ReactNode;
  isDialogOpen?: boolean;
  onDialogOpenChange?: (open: boolean) => void;
  dialogTitle?: string;
  dialogDescription?: string;
}

export function CrudForm({
  title,
  showTitle = true,
  isSubmitting,
  isLoading,
  onSubmit,
  onBack,
  backPath,
  submitLabel = "Salvar",
  cancelLabel = "Cancelar",
  children,
  showFooter = true,
  relations,
  relationsLayout = "sequential",
  labelTabLeft = "Dados Gerais",
  dialogContent,
  isDialogOpen = false,
  onDialogOpenChange,
  dialogTitle,
  dialogDescription,
}: CrudFormProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(e);
  };

  const renderSequentialLayout = () => (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-6">
          <CrudFormHeader showTitle={showTitle} title={title} />
          <div>{children}</div>
        </div>
      </form>
      {relations && relations.length > 0 && (
        <div className="space-y-6">
          {relations.map((relation) => (
            <div key={relation.key} className="space-y-4">
              <Card className="p-6">
                {relation.content}
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderTabsLayout = () => (
    <div className="space-y-6">
      <CrudFormHeader showTitle={showTitle} title={title} />
      <form onSubmit={handleSubmit}>
        <div>{children}</div>
      </form>
      {relations && relations.length > 0 && (
        <Tabs defaultValue={relations[0].key}>
          <TabsList>
            {relations.map((relation) => (
              <TabsTrigger key={relation.key} value={relation.key} className="flex-1">
                {relation.title}
              </TabsTrigger>
            ))}
          </TabsList>
          {relations.map((relation) => (
            <TabsContent key={relation.key} value={relation.key}>
              {relation.content}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );

  const renderTabLeftLayout = () => (
    <div className="space-y-6">
      <CrudFormHeader showTitle={showTitle} title={title} />
      
      <div className="flex h-full">
        <div className="flex flex-row w-full rounded-none overflow-hidden border">
          <Tabs defaultValue="general" className="w-full flex flex-row h-full rounded-none">
            <div className="w-[220px] h-full border-r bg-[#ffffff]">
              <TabsList className="w-full h-auto flex-col justify-start items-start rounded-none bg-transparent p-0">
                <TabsTrigger 
                  value="general" 
                  className="w-full py-3 px-4 rounded-none justify-start text-left border-l-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-white"
                >
                  {labelTabLeft}
                </TabsTrigger>
                {relations?.map((relation) => (
                  <TabsTrigger 
                    key={relation.key} 
                    value={relation.key}
                    className="w-full py-3 px-4 rounded-none justify-start text-left border-l-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-white"
                  >
                    {relation.title}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            
            <div className="flex-1 bg-white">
              <TabsContent value="general" className="m-0 p-6 data-[state=active]:block h-full">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>{children}</div>
                </form>
              </TabsContent>
              
              {relations?.map((relation) => (
                <TabsContent key={relation.key} value={relation.key} className="m-0 p-6 data-[state=active]:block h-full">
                  {relation.content}
                </TabsContent>
              ))}
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );

  const renderLayout = () => {
    switch (relationsLayout) {
      case "tabs":
        return renderTabsLayout();
      case "tabLeft":
        return renderTabLeftLayout();
      default:
        return renderSequentialLayout();
    }
  };

  return (
    <>
      <div className="flex flex-col min-h-[calc(100vh-12rem)]">
        <div className="flex-1">
          {renderLayout()}
        </div>
        
        {showFooter && (
          <div className="mt-6">
            <CrudFormFooter
              isSubmitting={isSubmitting}
              onBack={onBack}
              backPath={backPath}
              submitLabel={submitLabel}
              cancelLabel={cancelLabel}
              onSubmitClick={handleSubmit}
            />
          </div>
        )}
      </div>

      {dialogContent && (
        <Dialog
          open={isDialogOpen}
          onOpenChange={onDialogOpenChange}
        >
          <DialogContent
            className="max-w-3xl"
            onPointerDownOutside={(e) => {
              e.preventDefault();
            }}
            onEscapeKeyDown={(e) => {
              e.preventDefault();
            }}
          >
            {dialogTitle && (
              <DialogHeader>
                <DialogTitle>{dialogTitle}</DialogTitle>
                {dialogDescription && (
                  <DialogDescription>
                    {dialogDescription}
                  </DialogDescription>
                )}
              </DialogHeader>
            )}
            {dialogContent}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
