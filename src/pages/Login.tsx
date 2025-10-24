import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EyeIcon, EyeOffIcon, ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/auth";
import { theme } from '@/config/theme';
import { applyDocumentMask, removeDocumentMask, validateDocumentRealTime } from "@/utils/masks";

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [maskedIdentifier, setMaskedIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [isRecovering, setIsRecovering] = useState(false);
  const [documentError, setDocumentError] = useState("");
  
  const {
    login,
    isAuthenticated,
    loading
  } = useAuth();
  const {
    toast
  } = useToast();

  // Função para lidar com a mudança no campo de identificação
  const handleIdentifierChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const masked = applyDocumentMask(value);
    const clean = removeDocumentMask(value);
    
    setMaskedIdentifier(masked);
    setIdentifier(clean);
    
    // Validação em tempo real usando a nova função
    const validation = validateDocumentRealTime(clean);
    setDocumentError(validation.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação final antes de enviar
    const validation = validateDocumentRealTime(identifier);
    if (!validation.isValid) {
      setDocumentError(validation.error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: validation.error || "Por favor, informe um CPF ou CNPJ válido."
      });
      return;
    }
    
    await login(identifier, password);
  };

  const handleForgotPassword = async () => {
    try {
      if (!recoveryEmail) {
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Por favor, informe seu email para recuperação de senha."
        });
        return;
      }
      setIsRecovering(true);
      await authService.forgotPassword(recoveryEmail);
      setForgotPasswordOpen(false);
      toast({
        title: "Email enviado",
        description: "Instruções para recuperação de senha foram enviadas para seu email."
      });
    } catch (error) {
      console.error("Erro ao recuperar senha:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível enviar o email de recuperação. Tente novamente."
      });
    } finally {
      setIsRecovering(false);
      setRecoveryEmail("");
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <div className="flex items-center justify-center min-h-screen">
      <div className="text-center mb-4">
        <img 
          src={theme.assets.logo}
          className="h-9 mx-auto mb-5 object-scale-down"
        />
        
        <div className={`w-full max-w-md p-8 space-y-6 rounded-lg shadow-lg`}>
          <div className="text-left">
            <h1 className="text-2xl font-bold text-[#151827] mb-2">
              Bem-vindo(a)
            </h1>
            <p className="text-gray-600">
              Por favor, informe seu usuário e senha para continuar
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6 text-left">
            <div className="space-y-2">
              <Label htmlFor="identifier" className="text-sm text-gray-600">CPF/CNPJ</Label>
              <Input 
                id="identifier" 
                type="text" 
                value={maskedIdentifier} 
                onChange={handleIdentifierChange} 
                placeholder="Digite seu CPF ou CNPJ" 
                required 
                className={`bg-white border-gray-200 ${documentError ? 'border-red-500' : ''}`}
              />
              {documentError && (
                <p className="text-sm text-red-500">{documentError}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm text-gray-600">Senha</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Digite sua senha" className="pr-10 bg-white border-gray-200" required />
                <button type="button" className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-500" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOffIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            <div className="flex justify-end">
              <button type="button" onClick={() => setForgotPasswordOpen(true)} className="text-sm text-gray-600 hover:text-gray-800">
                Esqueceu a senha?
              </button>
            </div>
            
            <Button 
              type="submit" 
              className={`w-full flex justify-center items-center gap-2`}
              disabled={loading || !!documentError}
            >
              {loading ? "Carregando..." : "Entrar"}
              <ArrowRight size={18} />
            </Button>
          </form>
        </div>
      </div>

      {/* Modal de Recuperação de Senha */}
      <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Recuperação de Senha</DialogTitle>
            <DialogDescription>
              Informe seu email para receber instruções de recuperação de senha.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="recovery-email" className="text-sm text-gray-600">Email</Label>
            <Input id="recovery-email" type="email" value={recoveryEmail} onChange={e => setRecoveryEmail(e.target.value)} placeholder="seu@email.com" className="mt-2" required />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setForgotPasswordOpen(false)} disabled={isRecovering}>
              Cancelar
            </Button>
            <Button 
              onClick={handleForgotPassword} 
              disabled={isRecovering}
            >
              {isRecovering ? "Enviando..." : "Enviar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>;
};

export default Login;
