import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Production from './pages/Production';
import Recipes from './pages/Recipes';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import Applications from './pages/Applications';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Clients from './pages/Clients';
import Suppliers from './pages/Suppliers';
import Permissions from './pages/Permissions';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            
            {/* Protected Routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="production" element={
                <ProtectedRoute requiredPermission="produção.view">
                  <Production />
                </ProtectedRoute>
              } />
              <Route path="recipes" element={
                <ProtectedRoute requiredPermission="receitas.view">
                  <Recipes />
                </ProtectedRoute>
              } />
              <Route path="inventory" element={
                <ProtectedRoute requiredPermission="estoque.view">
                  <Inventory />
                </ProtectedRoute>
              } />
              <Route path="orders" element={
                <ProtectedRoute requiredPermission="pedidos.view">
                  <Orders />
                </ProtectedRoute>
              } />
              <Route path="applications" element={
                <ProtectedRoute requiredPermission="aplicações.view">
                  <Applications />
                </ProtectedRoute>
              } />
              <Route path="reports" element={
                <ProtectedRoute requiredPermission="relatórios.view">
                  <Reports />
                </ProtectedRoute>
              } />
              <Route path="users" element={
                <ProtectedRoute requiredPermission="usuários.view">
                  <Users />
                </ProtectedRoute>
              } />
              <Route path="clients" element={
                <ProtectedRoute requiredPermission="cadastros.view">
                  <Clients />
                </ProtectedRoute>
              } />
              <Route path="suppliers" element={
                <ProtectedRoute requiredPermission="fornecedores.view">
                  <Suppliers />
                </ProtectedRoute>
              } />
              <Route path="permissions" element={
                <ProtectedRoute requiredPermission="permissões.view">
                  <Permissions />
                </ProtectedRoute>
              } />
            </Route>
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          
          {/* Toast Notifications */}
          <Toaster 
            position="top-right"
            richColors
            closeButton
            duration={4000}
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
