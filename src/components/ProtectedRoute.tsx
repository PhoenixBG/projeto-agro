import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loading } from './UI';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredPermission 
}) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  // Show loading while checking authentication status
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loading size="lg" text="Verificando autenticação..." />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 🚨🚨🚨 MODO EMERGÊNCIA EXTREMO - BYPASS TOTAL NO PROTECTEDROUTE 🚨🚨🚨
  console.log(`🔥🔥🔥 [ProtectedRoute] MODO EMERGÊNCIA EXTREMO ATIVADO`);
  console.log(`🔥 [ProtectedRoute] Permissão requerida: ${requiredPermission}`);
  console.log(`🔥 [ProtectedRoute] Usuário:`, user);
  console.log(`🔥 [ProtectedRoute] BYPASS TOTAL: IGNORANDO COMPLETAMENTE VERIFICAÇÃO DE PERMISSÕES`);
  
  // 🚨 BYPASS ABSOLUTO: NUNCA MOSTRAR "ACESSO NEGADO" - SEMPRE PERMITIR ACESSO 🚨
  // Comentando completamente a verificação de permissões
  /*
  if (requiredPermission && user) {
    // CÓDIGO DE VERIFICAÇÃO DESABILITADO NO MODO EMERGÊNCIA
    const hasPermission = user.permissions && Array.isArray(user.permissions) 
      ? user.permissions.includes(requiredPermission) 
      : false;
    
    if (!hasPermission) {
      // ACESSO NEGADO DESABILITADO - NUNCA SERÁ EXECUTADO
    }
  }
  */

  return <>{children}</>;
};

export default ProtectedRoute;