import React, { ReactNode } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from './Sidebar';
import Header from './Header';
import { Navigate } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
  requireAuth?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, requireAuth = true }) => {
  const { isAuthenticated, isLoading } = useAuth();

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  // Redirect to login if authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If authentication is not required or user is authenticated, show the layout
  if (!requireAuth || isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        {isAuthenticated && (
          <>
            <Sidebar />
            <Header />
          </>
        )}
        <main className={isAuthenticated ? 'ml-64 pt-16' : ''}>
          <div className={isAuthenticated ? 'p-6' : ''}>
            {children}
          </div>
        </main>
      </div>
    );
  }

  return null;
};

export default Layout;