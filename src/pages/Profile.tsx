
import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { authService } from "@/services/auth";
import { theme } from "@/config/theme";
import { CrudFormHeader } from "@/components/crud";

const Profile = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  // Profile state
  const [name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [role, setRole] = useState<string>("");
  const [roles, setRoles] = useState<Array<{ id: number; name: string; type: string }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load user data when component mounts
    if (user) {
      setFullName(user.name || "");
      setEmail(user.email || "");
      setPhoneNumber(user.phoneNumber || "");
      setBlocked(user.blocked || false);
      setRole(user.role?.type || "");
    }

    // Carregar roles disponíveis
    const loadRoles = async () => {
      try {
        const availableRoles = await authService.getRoles();
        setRoles(availableRoles);
      } catch (error) {
        console.error("Error loading roles:", error);
      }
    };

    loadRoles();
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!user) return;

    try {
      setLoading(true);

      await authService.updateUser(user.id, {
        name,
        email,
        phoneNumber,
        blocked
      });

      toast({
        title: "Perfil atualizado",
        description: "Suas informações foram atualizadas com sucesso."
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível atualizar o perfil. Tente novamente."
      });
    } finally {
      setLoading(false);
    }
  };

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Notification preferences
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [statusUpdates, setStatusUpdates] = useState(true);
  const [commissionAlerts, setCommissionAlerts] = useState(true);
  const [newsletter, setNewsletter] = useState(false);

  // Function to handle password change
  const handlePasswordChange = async () => {
    if (!user) return;

    // Validate passwords
    if (!currentPassword) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Por favor, informe sua senha atual."
      });
      return;
    }

    if (!newPassword || !confirmPassword) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Por favor, preencha todos os campos de senha."
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "As novas senhas não coincidem."
      });
      return;
    }

    try {
      setChangingPassword(true);

      await authService.changePassword(user.id, {
        currentPassword,
        password: newPassword,
        passwordConfirmation: confirmPassword
      });

      toast({
        title: "Senha alterada",
        description: "Sua senha foi alterada com sucesso."
      });

      // Clear the form
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Error changing password:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível alterar a senha. Verifique se a senha atual está correta."
      });
    } finally {
      setChangingPassword(false);
    }
  };

  // Function to handle notification preference updates
  const handleUpdatePreferences = () => {
    toast({
      title: "Preferências salvas",
      description: "Suas preferências de notificação foram atualizadas."
    });
  };

  // Function to get user initials for Avatar
  const getInitials = (name?: string) => {
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Layout>
      <CrudFormHeader
        title="Perfil do Usuário"
      />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-5">
        <div className="col-span-1">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center">
                <Avatar className="w-24 h-24">
                  <AvatarImage src="" />
                  <AvatarFallback className="text-white"
                    style={{ backgroundColor: theme.colors.primary.avatar }}>
                    {getInitials(user?.name)}
                  </AvatarFallback>
                </Avatar>
                <h2 className="mt-4 text-xl font-bold">{user?.name || ""}</h2>
                <p className="text-sm text-gray-500">{user?.role?.name || ""}</p>

                <div className="w-full mt-6 space-y-2">
                  <Button className="w-full" variant="outline">Editar Foto</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="col-span-1 md:col-span-3">
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="profile">Perfil</TabsTrigger>
              <TabsTrigger value="security">Segurança</TabsTrigger>
              <TabsTrigger value="notifications">Notificações</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>Informações do Perfil</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo</Label>
                    <Input
                      id="name"
                      placeholder="Nome Completo"
                      value={name}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">Telefone</Label>
                      <Input
                        id="phoneNumber"
                        placeholder="Telefone"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="role">Permissão</Label>
                      <select
                        id="role"
                        className="w-full p-2 border rounded"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        disabled
                      >
                        {roles.map((r) => (
                          <option key={r.id} value={r.type}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Status da Conta</Label>
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="status"
                          checked={!blocked}
                          onCheckedChange={(checked) => setBlocked(!checked)}
                        />
                        <span>{blocked ? "Inativo" : "Ativo"}</span>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleUpdateProfile}
                    variant="primary"
                    disabled={loading}
                  >
                    {loading ? "Salvando..." : "Salvar Alterações"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle>Segurança</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="current-password">Senha Atual</Label>
                    <Input
                      id="current-password"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-password">Nova Senha</Label>
                      <Input
                        id="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">Confirmar Senha</Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    onClick={handlePasswordChange}
                    disabled={changingPassword}
                  >
                    {changingPassword ? "Atualizando..." : "Atualizar Senha"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Preferências de Notificação</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Emails de Novos Clientes</p>
                        <p className="text-sm text-gray-500">Receba notificações quando novos clientes forem registrados</p>
                      </div>
                      <Switch
                        checked={emailNotifications}
                        onCheckedChange={setEmailNotifications}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Atualizações de Status</p>
                        <p className="text-sm text-gray-500">Receba notificações quando o status de um projeto mudar</p>
                      </div>
                      <Switch
                        checked={statusUpdates}
                        onCheckedChange={setStatusUpdates}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Alertas de Comissão</p>
                        <p className="text-sm text-gray-500">Receba notificações sobre pagamentos de comissão</p>
                      </div>
                      <Switch
                        checked={commissionAlerts}
                        onCheckedChange={setCommissionAlerts}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Newsletter</p>
                        <p className="text-sm text-gray-500">Receba atualizações sobre a empresa e o setor</p>
                      </div>
                      <Switch
                        checked={newsletter}
                        onCheckedChange={setNewsletter}
                      />
                    </div>

                    <Button variant="primary" onClick={handleUpdatePreferences}>Salvar Preferências</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
