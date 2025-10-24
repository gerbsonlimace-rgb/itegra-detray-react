import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { PermissionRoute } from "./components/auth/PermissionRoute";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import UserSearch from "./pages/users/UserSearch";
import UserForm from "./pages/users/UserForm";
import RolePermissions from "./pages/roles/RolePermissions";
import Profile from "./pages/Profile";
import RoleSearch from "./pages/roles/RoleSearch";
import RoleForm from "./pages/roles/RoleForm";
import Dashboard from "./pages/Dashboard";
import CustomerSearch from "./pages/customers/CustomerSearch";
import CustomerForm from "./pages/customers/CustomerForm";
import VehicleTypeSearch from "./pages/vehicle-types/VehicleTypeSearch";
import VehicleTypeForm from "./pages/vehicle-types/VehicleTypeForm";
import StateSearch from "./pages/states/StateSearch";
import StateForm from "./pages/states/StateForm";
import PaymentMethodSearch from "./pages/payment-methods/PaymentMethodSearch";
import PaymentMethodForm from "./pages/payment-methods/PaymentMethodForm";
import SalesItemSearch from "./pages/sales-items/SalesItemSearch";
import SalesItemForm from "./pages/sales-items/SalesItemForm";
import ReceivableSearch from "./pages/receivables/ReceivableSearch";
import ReceivableForm from "./pages/receivables/ReceivableForm";
import SalesOrderSearch from "./pages/sales-orders/SalesOrderSearch";
import SalesOrderForm from "./pages/sales-orders/SalesOrderForm";
import CompanySearch from "./pages/companies/CompanySearch";
import CompanyForm from "./pages/companies/CompanyForm";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "user",
                    action: "me"
                  }}
                />
              }>
                <Route path="/" element={<Dashboard />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "user",
                    action: "me"
                  }}
                />
              }>
                <Route path="/profile" element={<Profile />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "user",
                    action: "find"
                  }}
                />
              }>
                <Route path="/users" element={<UserSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "user",
                    action: "findOne"
                  }}
                />
              }>
                <Route path="/user/:id" element={<UserForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "user",
                    action: "create"
                  }}
                />
              }>
                <Route path="/user/new" element={<UserForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "role",
                    action: "createRole"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/roles" element={<RoleSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "role",
                    action: "findOne"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/role/:id" element={<RoleForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "role",
                    action: "createRole"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/role/new" element={<RoleForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "plugin::users-permissions",
                    controller: "role",
                    action: "updateRole"
                  }}
                />
              }>
                <Route path="/role/:id/permissions" element={<RolePermissions />} />
              </Route>

              {/* Customers Routes */}
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::customer",
                    controller: "customer",
                    action: "find"
                  }}
                />
              }>
                <Route path="/customers" element={<CustomerSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::customer",
                    controller: "customer",
                    action: "findOne"
                  }}
                />
              }>
                <Route path="/customer/:id" element={<CustomerForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::customer",
                    controller: "customer",
                    action: "create"
                  }}
                />
              }>
                <Route path="/customer/new" element={<CustomerForm />} />
              </Route>

              {/* Vehicle Types Routes */}
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::vehicle-type",
                    controller: "vehicle-type",
                    action: "find"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/vehicle-types" element={<VehicleTypeSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::vehicle-type",
                    controller: "vehicle-type",
                    action: "findOne"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/vehicle-type/:id" element={<VehicleTypeForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::vehicle-type",
                    controller: "vehicle-type",
                    action: "create"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/vehicle-type/new" element={<VehicleTypeForm />} />
              </Route>

              {/* States Routes */}
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::state",
                    controller: "state",
                    action: "find"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/states" element={<StateSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::state",
                    controller: "state",
                    action: "findOne"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/state/:id" element={<StateForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::state",
                    controller: "state",
                    action: "create"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/state/new" element={<StateForm />} />
              </Route>

              {/* Companies Routes */}
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::company",
                    controller: "company",
                    action: "find"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/companies" element={<CompanySearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::company",
                    controller: "company",
                    action: "findOne"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/company/:id" element={<CompanyForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::company",
                    controller: "company",
                    action: "create"
                  }}
                  //requiresAdmin={true}
                />
              }>
                <Route path="/company/new" element={<CompanyForm />} />
              </Route>

              {/* Payment Methods Routes */}
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::payment-method",
                    controller: "payment-method",
                    action: "find"
                  }}
                />
              }>
                <Route path="/payment-methods" element={<PaymentMethodSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::payment-method",
                    controller: "payment-method",
                    action: "findOne"
                  }}
                />
              }>
                <Route path="/payment-method/:id" element={<PaymentMethodForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::payment-method",
                    controller: "payment-method",
                    action: "create"
                  }}
                />
              }>
                <Route path="/payment-method/new" element={<PaymentMethodForm />} />
              </Route>

              {/* Sales Orders Routes */}
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::sales-order",
                    controller: "sales-order",
                    action: "find"
                  }}
                />
              }>
                <Route path="/sales-orders" element={<SalesOrderSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::sales-order",
                    controller: "sales-order",
                    action: "findOne"
                  }}
                />
              }>
                <Route path="/sales-order/:id" element={<SalesOrderForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::sales-order",
                    controller: "sales-order",
                    action: "create"
                  }}
                />
              }>
                <Route path="/sales-order/new" element={<SalesOrderForm />} />
              </Route>

              {/* Receivables Routes */}
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::receivable",
                    controller: "receivable",
                    action: "find"
                  }}
                />
              }>
                <Route path="/receivables" element={<ReceivableSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::receivable",
                    controller: "receivable",
                    action: "findOne"
                  }}
                />
              }>
                <Route path="/receivable/:id" element={<ReceivableForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::receivable",
                    controller: "receivable",
                    action: "create"
                  }}
                />
              }>
                <Route path="/receivable/new" element={<ReceivableForm />} />
              </Route>

              {/* Sales Items Routes */}
              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::sales-item",
                    controller: "sales-item",
                    action: "find"
                  }}
                />
              }>
                <Route path="/sales-items" element={<SalesItemSearch />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::sales-item",
                    controller: "sales-item",
                    action: "findOne"
                  }}
                />
              }>
                <Route path="/sales-item/:id" element={<SalesItemForm />} />
              </Route>

              <Route element={
                <PermissionRoute
                  permission={{
                    api: "api::sales-item",
                    controller: "sales-item",
                    action: "create"
                  }}
                />
              }>
                <Route path="/sales-item/new" element={<SalesItemForm />} />
              </Route>

              {/* Catch-all Route */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider >
);

export default App;
