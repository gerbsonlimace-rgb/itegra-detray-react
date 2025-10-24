interface DictionaryItem {
  [key: string]: string;
}

export const apiDictionary: DictionaryItem = {
  "plugin::users-permissions": "Usuários & Permissões",
  "plugin::upload": "Uploads",
  "plugin::email": "Email",
  "plugin::i18n": "Internacionalização",
  "plugin::content-type-builder": "Construtor de Tipos",
  "api::user": "Usuários",
  "api::auth": "Autenticação",
  "api::company": "Empresas",
  "api::company-user": "Usuários da Empresa",
  "api::customer": "Clientes",
  "api::notification": "Notificações",
  "api::payment-method": "Formas de Pagamento",
  "api::receivable": "Recebíveis",
  "api::sales-item": "Itens de Venda",
  "api::sales-order": "Pedidos de Venda",
  "api::sales-order-item": "Itens dos Pedidos",
  "api::state": "Estados",
  "api::vehicle-type": "Tipos de Veículos"
};

export const controllerDictionary: DictionaryItem = {
  "auth": "Autenticação",
  "user": "Usuário",
  "role": "Papel",
  "permissions": "Permissões",
  "email": "Email",
  "locales": "Idiomas",
  "content-api": "Upload de Arquivos",
  "components": "Componentes",
  "content-types": "Tipos de Conteúdo",
  "company": "Empresa",
  "company-user": "Usuário da Empresa",
  "customer": "Cliente",
  "notification": "Notificação",
  "payment-method": "Forma de Pagamento",
  "receivable": "Recebível",
  "sales-item": "Item de Venda",
  "sales-order": "Pedido de Venda",
  "sales-order-item": "Item do Pedido",
  "state": "Estado",
  "vehicle-type": "Tipo de Veículo"
};

export const actionDictionary: DictionaryItem = {
  "find": "Listar",
  "findOne": "Visualizar",
  "create": "Criar",
  "update": "Atualizar",
  "delete": "Excluir",
  "count": "Contar",
  "getCompanyUsers": "Listar Usuários da Empresa",
  "getCompanyNotifications": "Notificações da Empresa",
  "getCompanyNotificationsUnread": "Notificações Não Lidas",
  "updateNotificationReadStatus": "Marcar Notificação como Lida",
  "getCompanyPaymentMethods": "Listar Formas de Pagamento da Empresa",
  "getCompanySalesItemsSimulation": "Simular Itens de Venda",
  "getCompanyOrders": "Listar Pedidos da Empresa",
  "getCompanyOrder": "Visualizar Pedido da Empresa",
  "createCompanyOrder": "Criar Pedido da Empresa",
  "findByCpfCnpj": "Buscar por CPF/CNPJ",
  "getCompanyVehicleTypes": "Listar Tipos de Veículo da Empresa",
  "send": "Enviar Email",
  "upload": "Upload",
  "destroy": "Excluir Arquivo",
  "listLocales": "Listar Idiomas",
  "callback": "Callback de Autenticação",
  "changePassword": "Alterar Senha",
  "resetPassword": "Redefinir Senha",
  "connect": "Conectar",
  "forgotPassword": "Esqueci a Senha",
  "register": "Registrar",
  "emailConfirmation": "Confirmar Email",
  "sendEmailConfirmation": "Reenviar Confirmação de Email",
  "me": "Meu Perfil"
};

/**
 * Get a user-friendly name for an API, controller or action
 * @param dictionary The dictionary to use
 * @param key The key to look up
 * @returns The user-friendly name or the original key if not found
 */
export const getDictionaryValue = (dictionary: DictionaryItem, key: string): string => {
  return dictionary[key] || key;
};

// APIs que não devem ser exibidas
const hiddenApis = new Set([
  "plugin::upload",
  "plugin::email",
  "plugin::i18n",
  "plugin::content-type-builder",
]);

// Função para filtrar APIs visíveis
export const getVisiblePermissions = (permissions: Record<string, any>) => {
  return Object.fromEntries(
    Object.entries(permissions).filter(([api]) => !hiddenApis.has(api))
  );
};
