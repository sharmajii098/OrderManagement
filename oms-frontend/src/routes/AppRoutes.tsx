import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LoginPage from "../pages/Login/LoginPage";
import DashboardPage from "../pages/Dashboard/DashboardPage";
import NotFoundPage from "../pages/NotFound/NotFoundPage";
import OrderListPage from "../pages/Orders/OrderListPage";
import CreateOrderPage from "../pages/Orders/CreateOrderPage";
import OrderDetailsPage from "../pages/Orders/OrderDetailsPage";
import InvoicePage from "../pages/Invoice/InvoicePage";
import UserListPage from "../pages/Users/UserListPage";
import RegisterUserPage from "../pages/Users/RegisterUserPage";
import ReportsPage from "../pages/Reports/ReportsPage";
import AuditPage from "../pages/Audit/AuditPage";
import ProfilePage from "../pages/Profile/ProfilePage";
import IntegrationsPage from "../pages/Integrations/IntegrationsPage";
import QueuePage from "../pages/Queue/QueuePage";
import PipelinePage from "../pages/Pipeline/PipelinePage";

import AuthLayout from "../layouts/AuthLayout";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import RoleGuard from "./RoleGuard";

const AppRoutes = () => {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/queue" element={<QueuePage />} />
          <Route path="/pipeline" element={<PipelinePage />} />

          {/* Orders */}
          <Route path="/orders" element={<OrderListPage />} />
          <Route path="/orders/create" element={<CreateOrderPage />} />
          <Route path="/orders/:id" element={<OrderDetailsPage />} />
          <Route path="/orders/:id/invoice" element={<InvoicePage />} />

          {/* Users — ADMIN only */}
          <Route
            path="/users"
            element={
              <RoleGuard roles={["ADMIN"]}>
                <UserListPage />
              </RoleGuard>
            }
          />

          <Route
            path="/users/register"
            element={
              <RoleGuard roles={["ADMIN"]}>
                <RegisterUserPage />
              </RoleGuard>
            }
          />

          {/* Reports */}
          <Route path="/reports" element={<ReportsPage />} />

          {/* Integrations */}
          <Route path="/integrations" element={<IntegrationsPage />} />

          {/* Audit — ADMIN only */}
          <Route
            path="/audit"
            element={
              <RoleGuard roles={["ADMIN"]}>
                <AuditPage />
              </RoleGuard>
            }
          />

          {/* Profile */}
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;