import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Home,
  Package,
  Users,
  UserCheck,
  Truck,
  ShoppingCart,
  BarChart3,
  Settings,
  Sprout,
  FileText,
  BookOpen
} from 'lucide-react';
import { NavItem } from '../../types';

const Sidebar: React.FC = () => {
  const { checkPermission, user } = useAuth();
  const location = useLocation();
  
  // 🚨 VERIFICAÇÃO DE ADMINISTRADOR PARA BYPASS COMPLETO 🚨
  const isAdmin = user?.email === 'admin@sistema.com' || 
                 user?.role === 'admin' || 
                 user?.role === 'administrator' ||
                 user?.role === 'Administrador';
  
  console.log(`🔥 [Sidebar] Verificação de Admin:`, {
    email: user?.email,
    role: user?.role,
    isAdmin: isAdmin
  });

  const navigationItems: NavItem[] = [
    {
      name: 'Dashboard',
      href: '/',
      icon: Home,
      permission: 'dashboard.read'
    },
    {
      name: 'Produção',
      href: '/production',
      icon: Sprout,
      permission: 'producao.view'
    },
    {
      name: 'Receitas',
      href: '/recipes',
      icon: BookOpen,
      permission: 'receitas.view'
    },
    {
      name: 'Aplicações',
      href: '/applications',
      icon: FileText,
      permission: 'applications.view'
    },
    {
      name: 'Estoque',
      href: '/products',
      icon: Package,
      permission: 'estoque.view'
    },
    {
      name: 'Pedidos',
      href: '/orders',
      icon: ShoppingCart,
      permission: 'pedidos.view'
    },
    {
      name: 'Clientes',
      href: '/clients',
      icon: Users,
      permission: 'cadastros.view'
    },
    {
      name: 'Fornecedores',
      href: '/suppliers',
      icon: Truck,
      permission: 'fornecedores.view'
    },
    {
      name: 'Relatórios',
      href: '/reports',
      icon: BarChart3,
      permission: 'relatorios.view'
    },
    {
      name: 'Usuários',
      href: '/users',
      icon: UserCheck,
      permission: 'usuarios.view'
    },
    {
      name: 'Permissões',
      href: '/permissions',
      icon: Settings,
      permission: 'permissoes.view'
    }
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  // 🚨🚨🚨 MODO DEBUG RADICAL - MOSTRAR TODOS OS MENUS SEMPRE 🚨🚨🚨
  console.log(`🔥🔥🔥 [Sidebar] MODO DEBUG ATIVADO - TODOS OS MENUS SERÃO EXIBIDOS`);
  console.log(`🔥 [Sidebar] Usuário atual:`, {
    email: user?.email,
    role: user?.role,
    name: user?.name,
    permissions: user?.permissions,
    isAdmin: isAdmin
  });
  
  // FORÇAR EXIBIÇÃO DE TODOS OS MENUS - BYPASS TOTAL
  const filteredItems = navigationItems.map(item => {
    console.log(`🔥 [Sidebar] FORÇANDO EXIBIÇÃO: ${item.name} - SEMPRE VISÍVEL`);
    return item;
  });

  // Log do resultado final
  console.debug(`[Sidebar] Itens filtrados:`, filteredItems.map(item => item.name));
  console.debug(`[Sidebar] Total de itens visíveis: ${filteredItems.length} de ${navigationItems.length}`);

  return (
    <aside className="fixed left-0 top-0 w-64 h-full bg-white shadow-lg border-r border-gray-200 z-50">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <Sprout className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">AgroFramboesa</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-6 px-4">
        <ul className="space-y-2">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            
            return (
              <li key={item.name}>
                <NavLink
                  to={item.href}
                  className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200
                    ${
                      active
                        ? 'bg-green-50 text-green-700 border-r-2 border-green-600'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 ${active ? 'text-green-600' : 'text-gray-400'}`} />
                  <span className="font-medium">{item.name}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Sistema de Gestão
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Framboesas Orgânicas
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;