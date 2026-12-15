import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

interface ProtectedRouteProps {
  role: 'admin' | 'customer';
  children?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ role, children }) => {
  const { isAdmin, isCustomer } = useStore();
  const location = useLocation();

  if (role === 'admin' && !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (role === 'customer' && !isCustomer) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};
