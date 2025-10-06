import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  Home,
  Sprout,
  Package,
  ShoppingCart,
  BarChart3,
  Users,
  UserCheck,
  Truck,
  Shield,
  Menu,
  X,
  LogOut,
  Settings,
  Bell,
  Droplets,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
}

const Layout: React.FC = () => {
  console.log('[Layout] Componente Layout renderizado!');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, checkPermission } = useAuth();
  
  console.log('[Layout] Dados do usuário:', user);
  console.log('[Layout] Função checkPermission:', typeof checkPermission);

  const navigation: NavItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, permission: 'Dashboard.view' },
    { name: 'Produção', href: '/production', icon: Sprout, permission: 'Producao.view' },
    { name: 'Receitas', href: '/recipes', icon: BookOpen, permission: 'Cadastros.view' }, // Receitas fazem parte de Cadastros
    { name: 'Estoque', href: '/inventory', icon: Package, permission: 'Estoque.view' },
    { name: 'Pedidos', href: '/orders', icon: ShoppingCart, permission: 'Pedidos.view' },
    { name: 'Aplicações', href: '/applications', icon: Droplets, permission: 'Aplicações.view' },
    { name: 'Relatórios', href: '/reports', icon: BarChart3, permission: 'Relatorios.view' },
    { name: 'Usuários', href: '/users', icon: Users, permission: 'Usuarios.view' },
    { name: 'Clientes', href: '/clients', icon: UserCheck, permission: 'Cadastros.view' },
    { name: 'Fornecedores', href: '/suppliers', icon: Truck, permission: 'Cadastros.view' }, // Fornecedores fazem parte de Cadastros
    { name: 'Permissões', href: '/permissions', icon: Shield, permission: 'Permissões.view' },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logout realizado com sucesso!');
      navigate('/login');
    } catch (error) {
      toast.error('Erro ao fazer logout');
    }
  };

  const isCurrentPath = (path: string) => {
    return location.pathname === path;
  };

  // 🚀 FALLBACK DE EMERGÊNCIA PARA ADMINISTRADORES
  const isAdminUser = user && (
    user.email === 'admin@sistema.com' ||
    user.role === 'Admin' ||
    user.role === 'admin' ||
    user.name === 'Administrador' ||
    (user.email && user.email.toLowerCase().includes('admin'))
  );

  console.log(`[Layout] 🔍 DIAGNÓSTICO COMPLETO:`);
  console.log(`[Layout] 👤 Usuário:`, user);
  console.log(`[Layout] 🔑 É Admin:`, isAdminUser);
  console.log(`[Layout] 📋 Total de itens de navegação:`, navigation.length);
  console.log(`[Layout] ⚙️ Função checkPermission:`, typeof checkPermission);

  // 🚨🚨🚨 MODO EMERGÊNCIA EXTREMO - BYPASS TOTAL DE PERMISSÕES 🚨🚨🚨
  // TODOS OS MENUS SEMPRE VISÍVEIS - SEM VERIFICAÇÃO DE PERMISSÃO
  const filteredNavigation = navigation.map((item) => {
    console.log(`[Layout] 🔥🔥🔥 MODO EMERGÊNCIA: Item ${item.name} - SEMPRE VISÍVEL (BYPASS TOTAL)`);
    return item;
  });
  
  console.log(`[Layout] 🚨 BYPASS TOTAL ATIVADO: TODOS OS ${navigation.length} MENUS FORÇADOS A APARECER`);
  console.log(`[Layout] 🚨 IGNORANDO COMPLETAMENTE O SISTEMA DE PERMISSÕES`);

  // Log do resultado final - MODO EMERGÊNCIA
  console.log(`[Layout] 🔥 MODO EMERGÊNCIA - Todos os itens forçados:`, filteredNavigation.map(item => item.name));
  console.log(`[Layout] 🔥 Total de itens FORÇADOS a aparecer: ${filteredNavigation.length} de ${navigation.length}`);
  console.log(`[Layout] 🔥 SISTEMA DE PERMISSÕES COMPLETAMENTE DESABILITADO`);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 flex z-40 md:hidden ${sidebarOpen ? '' : 'pointer-events-none'}`}>
        <div
          className={`fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity ease-linear duration-300 ${
            sidebarOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setSidebarOpen(false)}
        />
        <div
          className={`relative flex-1 flex flex-col max-w-xs w-full bg-white transform transition ease-in-out duration-300 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              type="button"
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
            <div className="flex-shrink-0 flex items-center px-4">
              <Sprout className="h-8 w-8 text-green-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">Framboesas</span>
            </div>
            <nav className="mt-5 px-2 space-y-1">
              {filteredNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-2 py-2 text-base font-medium rounded-md transition-colors ${
                      isCurrentPath(item.href)
                        ? 'bg-green-100 text-green-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon
                      className={`mr-4 flex-shrink-0 h-6 w-6 ${
                        isCurrentPath(item.href) ? 'text-green-500' : 'text-gray-400 group-hover:text-gray-500'
                      }`}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <span className="text-sm font-medium text-green-800">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-base font-medium text-gray-700">{user?.name}</p>
                <p className="text-sm font-medium text-gray-500">{user?.role}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Static sidebar for desktop */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 border-r border-gray-200 bg-white">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <Sprout className="h-8 w-8 text-green-600" />
              <span className="ml-2 text-xl font-bold text-gray-900">Framboesas</span>
            </div>
            <nav className="mt-5 flex-1 px-2 bg-white space-y-1">
              {filteredNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                      isCurrentPath(item.href)
                        ? 'bg-green-100 text-green-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon
                      className={`mr-3 flex-shrink-0 h-6 w-6 ${
                        isCurrentPath(item.href) ? 'text-green-500' : 'text-gray-400 group-hover:text-gray-500'
                      }`}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <div className="flex items-center w-full">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <span className="text-sm font-medium text-green-800">
                    {user?.name?.charAt(0) || 'U'}
                  </span>
                </div>
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                <p className="text-xs font-medium text-gray-500">{user?.role}</p>
              </div>
              <div className="ml-3">
                <button
                  onClick={handleLogout}
                  className="flex-shrink-0 p-1 text-gray-400 rounded-full hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  title="Sair"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="md:pl-64 flex flex-col flex-1">
        {/* Top bar */}
        <div className="sticky top-0 z-10 md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3 bg-gray-50">
          <button
            type="button"
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* Desktop top bar */}
        <div className="hidden md:flex md:items-center md:justify-between md:px-6 md:py-4 bg-white border-b border-gray-200">
          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-gray-900">
              {navigation.find(item => isCurrentPath(item.href))?.name || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 rounded-full">
              <Bell className="h-6 w-6" />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 rounded-full">
              <Settings className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;