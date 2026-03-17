import { Navigate, Route, Routes } from "react-router-dom";
import { Suspense, lazy } from "react";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { useAuth } from "../hooks/useAuth";

const LoginPage = lazy(() => import("../pages/auth/LoginPage").then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import("../pages/auth/SignupPage").then((m) => ({ default: m.SignupPage })));
const DashboardPage = lazy(() => import("../pages/dashboard/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const ProductsPage = lazy(() => import("../pages/products/ProductsPage").then((m) => ({ default: m.ProductsPage })));
const ClientsPage = lazy(() => import("../pages/clients/ClientsPage").then((m) => ({ default: m.ClientsPage })));
const OrdersPage = lazy(() => import("../pages/orders/OrdersPage").then((m) => ({ default: m.OrdersPage })));
const DeliveriesPage = lazy(() => import("../pages/deliveries/DeliveriesPage").then((m) => ({ default: m.DeliveriesPage })));
const InvoicesPage = lazy(() => import("../pages/invoices/InvoicesPage").then((m) => ({ default: m.InvoicesPage })));
const PaymentsPage = lazy(() => import("../pages/payments/PaymentsPage").then((m) => ({ default: m.PaymentsPage })));
const ExpensesPage = lazy(() => import("../pages/expenses/ExpensesPage").then((m) => ({ default: m.ExpensesPage })));
const ReportsPage = lazy(() => import("../pages/reports/ReportsPage").then((m) => ({ default: m.ReportsPage })));
const SettingsPage = lazy(() => import("../pages/settings/SettingsPage").then((m) => ({ default: m.SettingsPage })));
const UsersPage = lazy(() => import("../pages/users/UsersPage").then((m) => ({ default: m.UsersPage })));
const SuppliersPage = lazy(() => import("../pages/suppliers/SuppliersPage").then((m) => ({ default: m.SuppliersPage })));
const SupplierInvoicesPage = lazy(() => import("../pages/suppliers/SupplierInvoicesPage").then((m) => ({ default: m.SupplierInvoicesPage })));

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { token, user, status } = useAuth();
  
  if (!token) return <Navigate to="/login" replace />;
  
  // If user is loaded and not admin, logout and redirect to login
  if (status !== "loading" && user && user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

export const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Suspense fallback={null}>
            <LoginPage />
          </Suspense>
        }
      />
      <Route
        path="/signup"
        element={
          <Suspense fallback={null}>
            <SignupPage />
          </Suspense>
        }
      />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route
          index
          element={
            <Suspense fallback={null}>
              <DashboardPage />
            </Suspense>
          }
        />
        <Route
          path="products"
          element={
            <Suspense fallback={null}>
              <ProductsPage />
            </Suspense>
          }
        />
        <Route
          path="clients"
          element={
            <Suspense fallback={null}>
              <ClientsPage />
            </Suspense>
          }
        />
        <Route
          path="orders"
          element={
            <Suspense fallback={null}>
              <OrdersPage />
            </Suspense>
          }
        />
        <Route
          path="deliveries"
          element={
            <Suspense fallback={null}>
              <DeliveriesPage />
            </Suspense>
          }
        />
        <Route
          path="invoices"
          element={
            <Suspense fallback={null}>
              <InvoicesPage />
            </Suspense>
          }
        />
        <Route
          path="payments"
          element={
            <Suspense fallback={null}>
              <PaymentsPage />
            </Suspense>
          }
        />
        <Route
          path="expenses"
          element={
            <Suspense fallback={null}>
              <ExpensesPage />
            </Suspense>
          }
        />
        <Route
          path="users"
          element={
            <Suspense fallback={null}>
              <UsersPage />
            </Suspense>
          }
        />
        <Route
          path="suppliers"
          element={
            <Suspense fallback={null}>
              <SuppliersPage />
            </Suspense>
          }
        />
        <Route
          path="supplier-invoices"
          element={
            <Suspense fallback={null}>
              <SupplierInvoicesPage />
            </Suspense>
          }
        />
        <Route
          path="settings"
          element={
            <Suspense fallback={null}>
              <SettingsPage />
            </Suspense>
          }
        />
        <Route
          path="users"
          element={
            <Suspense fallback={null}>
              <UsersPage />
            </Suspense>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

