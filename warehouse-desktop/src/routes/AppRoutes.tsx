import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/redux';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { InventoryPage } from '../pages/inventory/InventoryPage';
import { StockMovementsPage } from '../pages/movements/StockMovementsPage';
import { OrdersPreparationPage } from '../pages/orders/OrdersPreparationPage';
import { DeliveriesPage } from '../pages/deliveries/DeliveriesPage';
import { SuppliersPage } from '../pages/suppliers/SuppliersPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token } = useAppSelector((state) => state.auth);
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      <Route element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="/" element={<Navigate to="/inventory" replace />} />
        <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/movements" element={<StockMovementsPage />} />
          <Route path="/orders" element={<OrdersPreparationPage />} />
          <Route path="/deliveries" element={<DeliveriesPage />} />
          <Route path="/suppliers" element={<SuppliersPage />} />
        </Route>
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
