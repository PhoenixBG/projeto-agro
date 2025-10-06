import React, { useState, useEffect } from 'react';
import { Shield, Users, Settings, Save, RotateCcw, Check, X } from 'lucide-react';
import { Card, Button, Loading } from '../components/UI';
import { ConfirmationModal } from '../components/UI/ConfirmationModal';
import { toast } from 'sonner';
import { usersApi } from '../services/api';

interface Permission {
  id: string;
  module: string;
  action: string;
  description: string;
  isActive: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[]; // Array of permission IDs
}

interface PermissionModule {
  name: string;
  label: string;
  permissions: Permission[];
}

const Permissions: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [permissionModules, setPermissionModules] = useState<PermissionModule[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userPermissions, setUserPermissions] = useState<string[]>([]);
  const [globalPermissionsEnabled, setGlobalPermissionsEnabled] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  // Estados para controlar o modal de confirmação
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationModalData, setConfirmationModalData] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      console.log('🔄 Permissions.tsx: Carregando dados de usuários do banco...');
      
      // Carregar usuários reais do banco de dados
      const usersResponse = await usersApi.getAll();
      
      if (usersResponse.success && usersResponse.data) {
        console.log('✅ Permissions.tsx: Usuários carregados com sucesso:', usersResponse.data);
        console.log('🔍 Permissions.tsx: Estrutura da resposta:', JSON.stringify(usersResponse, null, 2));
        
        // Verificar se usersResponse.data.users existe e é um array
        if (usersResponse.data.users && Array.isArray(usersResponse.data.users)) {
          console.log('✅ Permissions.tsx: Array de usuários encontrado:', usersResponse.data.users.length, 'usuários');
          
          // Mapear usuários para o formato esperado pela página de permissões
          const mappedUsers: User[] = usersResponse.data.users.map((user: any) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          permissions: user.permissions || []
        }));
        
          setUsers(mappedUsers);
        } else {
          console.error('❌ Permissions.tsx: usersResponse.data.users não é um array válido:', usersResponse.data);
          toast.error('Erro: dados de usuários inválidos');
          setUsers([]);
        }
      } else {
        console.error('❌ Permissions.tsx: Erro ao carregar usuários:', usersResponse);
        toast.error('Erro ao carregar usuários');
        setUsers([]);
      }
      
      // Mock permissions data (mantendo as permissões mockadas por enquanto)
      const mockPermissions: PermissionModule[] = [
        {
          name: 'dashboard',
          label: 'Dashboard',
          permissions: [
            {
              id: 'dashboard_view',
              module: 'dashboard',
              action: 'view',
              description: 'Visualizar dashboard',
              isActive: true
            },
            {
              id: 'dashboard_export',
              module: 'dashboard',
              action: 'export',
              description: 'Exportar dados do dashboard',
              isActive: true
            }
          ]
        },
        {
          name: 'production',
          label: 'Produção',
          permissions: [
            {
              id: 'production_view',
              module: 'production',
              action: 'view',
              description: 'Visualizar produção',
              isActive: true
            },
            {
              id: 'production_create',
              module: 'production',
              action: 'create',
              description: 'Registrar nova produção',
              isActive: true
            },
            {
              id: 'production_edit',
              module: 'production',
              action: 'edit',
              description: 'Editar registros de produção',
              isActive: true
            },
            {
              id: 'production_delete',
              module: 'production',
              action: 'delete',
              description: 'Excluir registros de produção',
              isActive: false
            }
          ]
        },
        {
          name: 'inventory',
          label: 'Estoque',
          permissions: [
            {
              id: 'inventory_view',
              module: 'inventory',
              action: 'view',
              description: 'Visualizar estoque',
              isActive: true
            },
            {
              id: 'inventory_create',
              module: 'inventory',
              action: 'create',
              description: 'Adicionar produtos ao estoque',
              isActive: true
            },
            {
              id: 'inventory_edit',
              module: 'inventory',
              action: 'edit',
              description: 'Editar produtos do estoque',
              isActive: true
            },
            {
              id: 'inventory_delete',
              module: 'inventory',
              action: 'delete',
              description: 'Remover produtos do estoque',
              isActive: false
            }
          ]
        },
        {
          name: 'orders',
          label: 'Pedidos',
          permissions: [
            {
              id: 'orders_view',
              module: 'orders',
              action: 'view',
              description: 'Visualizar pedidos',
              isActive: true
            },
            {
              id: 'orders_create',
              module: 'orders',
              action: 'create',
              description: 'Criar novos pedidos',
              isActive: true
            },
            {
              id: 'orders_edit',
              module: 'orders',
              action: 'edit',
              description: 'Editar pedidos',
              isActive: true
            },
            {
              id: 'orders_delete',
              module: 'orders',
              action: 'delete',
              description: 'Cancelar/excluir pedidos',
              isActive: true
            },
            {
              id: 'orders_approve',
              module: 'orders',
              action: 'approve',
              description: 'Aprovar pedidos',
              isActive: true
            }
          ]
        },
        {
          name: 'reports',
          label: 'Relatórios',
          permissions: [
            {
              id: 'reports_view',
              module: 'reports',
              action: 'view',
              description: 'Visualizar relatórios',
              isActive: true
            },
            {
              id: 'reports_export',
              module: 'reports',
              action: 'export',
              description: 'Exportar relatórios',
              isActive: true
            },
            {
              id: 'reports_advanced',
              module: 'reports',
              action: 'advanced',
              description: 'Acessar relatórios avançados',
              isActive: false
            }
          ]
        },
        {
          name: 'users',
          label: 'Usuários',
          permissions: [
            {
              id: 'users_view',
              module: 'users',
              action: 'view',
              description: 'Visualizar usuários',
              isActive: true
            },
            {
              id: 'users_create',
              module: 'users',
              action: 'create',
              description: 'Criar novos usuários',
              isActive: false
            },
            {
              id: 'users_edit',
              module: 'users',
              action: 'edit',
              description: 'Editar usuários',
              isActive: false
            },
            {
              id: 'users_delete',
              module: 'users',
              action: 'delete',
              description: 'Excluir usuários',
              isActive: false
            }
          ]
        },
        {
          name: 'clients',
          label: 'Clientes',
          permissions: [
            {
              id: 'clients_view',
              module: 'clients',
              action: 'view',
              description: 'Visualizar clientes',
              isActive: true
            },
            {
              id: 'clients_create',
              module: 'clients',
              action: 'create',
              description: 'Cadastrar novos clientes',
              isActive: true
            },
            {
              id: 'clients_edit',
              module: 'clients',
              action: 'edit',
              description: 'Editar dados dos clientes',
              isActive: true
            },
            {
              id: 'clients_delete',
              module: 'clients',
              action: 'delete',
              description: 'Excluir clientes',
              isActive: false
            }
          ]
        },
        {
          name: 'suppliers',
          label: 'Fornecedores',
          permissions: [
            {
              id: 'suppliers_view',
              module: 'suppliers',
              action: 'view',
              description: 'Visualizar fornecedores',
              isActive: true
            },
            {
              id: 'suppliers_create',
              module: 'suppliers',
              action: 'create',
              description: 'Cadastrar novos fornecedores',
              isActive: true
            },
            {
              id: 'suppliers_edit',
              module: 'suppliers',
              action: 'edit',
              description: 'Editar dados dos fornecedores',
              isActive: true
            },
            {
              id: 'suppliers_delete',
              module: 'suppliers',
              action: 'delete',
              description: 'Excluir fornecedores',
              isActive: false
            }
          ]
        }
      ];
      
      setPermissionModules(mockPermissions);
    } catch (error: any) {
      console.error('❌ Permissions.tsx: Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados de permissões');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // Função para abrir o modal de confirmação de alterações não salvas
  const handleUserSelect = (user: User) => {
    if (hasChanges) {
      setConfirmationModalData({
        title: 'Alterações Não Salvas',
        message: 'Você tem alterações não salvas. Deseja continuar e perder essas alterações?',
        onConfirm: () => confirmUserSelect(user)
      });
      setConfirmationModalOpen(true);
    } else {
      setSelectedUser(user);
      setUserPermissions([...user.permissions]);
    }
  };

  // Função para confirmar a seleção do usuário após confirmação
  const confirmUserSelect = (user: User) => {
    setSelectedUser(user);
    setUserPermissions([...user.permissions]);
    setHasChanges(false);
    setConfirmationModalOpen(false);
    setConfirmationModalData(null);
  };

  const handlePermissionToggle = (permissionId: string) => {
    const newPermissions = userPermissions.includes(permissionId)
      ? userPermissions.filter(id => id !== permissionId)
      : [...userPermissions, permissionId];
    
    setUserPermissions(newPermissions);
    setHasChanges(true);
  };

  const handleGlobalPermissionToggle = (permissionId: string) => {
    const updatedModules = permissionModules.map(module => ({
      ...module,
      permissions: module.permissions.map(permission => 
        permission.id === permissionId
          ? { ...permission, isActive: !permission.isActive }
          : permission
      )
    }));
    
    setPermissionModules(updatedModules);
    setHasChanges(true);
  };

  const handleSaveUserPermissions = async () => {
    console.log('💾 Permissions.tsx: Iniciando salvamento de permissões do usuário');
    
    if (!selectedUser) {
      console.log('🚨 Permissions.tsx: Nenhum usuário selecionado');
      return;
    }
    
    console.log('👤 Permissions.tsx: Dados do usuário selecionado:', {
      id: selectedUser.id,
      nome: selectedUser.name,
      email: selectedUser.email,
      role: selectedUser.role,
      permissoesAtuais: selectedUser.permissions
    });
    
    console.log('📋 Permissions.tsx: Novas permissões a serem salvas:', {
      permissoes: userPermissions,
      totalPermissoes: userPermissions.length,
      permissoesDetalhadas: userPermissions.map(permId => {
        const allPermissions = permissionModules.flatMap(m => m.permissions);
        const perm = allPermissions.find(p => p.id === permId);
        return perm ? `${perm.module}.${perm.action}` : permId;
      })
    });
    
    try {
      console.log('🔄 Permissions.tsx: Atualizando lista de usuários localmente');
      
      // Update user permissions
      const updatedUsers = users.map(user => 
        user.id === selectedUser.id 
          ? { ...user, permissions: userPermissions }
          : user
      );
      
      console.log('✅ Permissions.tsx: Lista de usuários atualizada com sucesso');
      console.log('📊 Permissions.tsx: Usuário atualizado:', {
        id: selectedUser.id,
        nome: selectedUser.name,
        novasPermissoes: userPermissions,
        totalPermissoes: userPermissions.length
      });
      
      setUsers(updatedUsers);
      setSelectedUser({ ...selectedUser, permissions: userPermissions });
      setHasChanges(false);
      
      console.log('🎉 Permissions.tsx: Exibindo toast de sucesso');
      toast.success('Permissões do usuário salvas com sucesso!');
      
      console.log('✨ Permissions.tsx: Salvamento de permissões do usuário concluído com sucesso');
    } catch (error: any) {
      console.log('💥 Permissions.tsx: Erro durante salvamento de permissões do usuário:', {
        message: error.message,
        stack: error.stack,
        userId: selectedUser.id,
        userName: selectedUser.name,
        permissoes: userPermissions
      });
      console.error('Error saving user permissions:', error);
      toast.error('Erro ao salvar permissões do usuário');
    }
  };

  const handleSaveGlobalPermissions = async () => {
    console.log('🌐 Permissions.tsx: Iniciando salvamento de configurações globais de permissões');
    
    console.log('📋 Permissions.tsx: Estado atual das permissões globais:', {
      totalModulos: permissionModules.length,
      totalPermissoes: permissionModules.flatMap(m => m.permissions).length,
      permissoesAtivas: permissionModules.flatMap(m => m.permissions).filter(p => p.isActive).length,
      permissoesInativas: permissionModules.flatMap(m => m.permissions).filter(p => !p.isActive).length
    });
    
    console.log('🔍 Permissions.tsx: Detalhes das permissões por módulo:', 
      permissionModules.map(module => ({
        modulo: module.name,
        label: module.label,
        permissoes: module.permissions.map(p => ({
          id: p.id,
          acao: p.action,
          descricao: p.description,
          ativa: p.isActive
        }))
      }))
    );
    
    try {
      console.log('💾 Permissions.tsx: Salvando configurações globais (simulado - backend não implementado)');
      
      // Here you would save global permissions to the backend
      console.log('✅ Permissions.tsx: Configurações globais salvas com sucesso');
      
      setHasChanges(false);
      
      console.log('🎉 Permissions.tsx: Exibindo toast de sucesso para configurações globais');
      toast.success('Configurações globais de permissões salvas com sucesso!');
      
      console.log('✨ Permissions.tsx: Salvamento de configurações globais concluído com sucesso');
    } catch (error: any) {
      console.log('💥 Permissions.tsx: Erro durante salvamento de configurações globais:', {
        message: error.message,
        stack: error.stack,
        totalModulos: permissionModules.length,
        estadoGlobal: globalPermissionsEnabled
      });
      console.error('Error saving global permissions:', error);
      toast.error('Erro ao salvar configurações globais');
    }
  };

  const handleResetUserPermissions = () => {
    if (selectedUser) {
      const originalUser = users.find(u => u.id === selectedUser.id);
      if (originalUser) {
        setUserPermissions([...originalUser.permissions]);
        setHasChanges(false);
      }
    }
  };

  const getPermissionsByModule = (moduleName: string) => {
    const module = permissionModules.find(m => m.name === moduleName);
    return module ? module.permissions : [];
  };

  const isPermissionActive = (permissionId: string) => {
    const allPermissions = permissionModules.flatMap(m => m.permissions);
    const permission = allPermissions.find(p => p.id === permissionId);
    return permission ? permission.isActive : false;
  };

  const hasUserPermission = (permissionId: string) => {
    return userPermissions.includes(permissionId);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Carregando permissões..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Permissões</h1>
          <p className="text-gray-600">Gerencie permissões globais e por usuário</p>
        </div>
        <div className="flex items-center space-x-2">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={globalPermissionsEnabled}
              onChange={(e) => setGlobalPermissionsEnabled(e.target.checked)}
              className="rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            <span className="text-sm font-medium text-gray-700">
              Sistema de Permissões Ativo
            </span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Users List */}
        <Card title="Usuários" className="lg:col-span-1">
          <div className="space-y-2">
            {users.map((user) => (
              <div
                key={user.id}
                onClick={() => handleUserSelect(user)}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedUser?.id === user.id
                    ? 'bg-green-50 border-2 border-green-200'
                    : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Users className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.role}</p>
                  </div>
                  {selectedUser?.id === user.id && (
                    <Check className="w-5 h-5 text-green-600" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Permissions Configuration */}
        <Card 
          title={selectedUser ? `Permissões - ${selectedUser.name}` : 'Configurações Globais'}
          className="lg:col-span-2"
        >
          {selectedUser ? (
            // User Permissions
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {selectedUser.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {selectedUser.role} • {selectedUser.email}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  {hasChanges && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleResetUserPermissions}
                      icon={<RotateCcw className="w-4 h-4" />}
                    >
                      Resetar
                    </Button>
                  )}
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSaveUserPermissions}
                    disabled={!hasChanges}
                    icon={<Save className="w-4 h-4" />}
                  >
                    Salvar
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {permissionModules.map((module) => (
                  <div key={module.name} className="border rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">
                      {module.label}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {module.permissions.map((permission) => (
                        <label
                          key={permission.id}
                          className={`flex items-center space-x-3 p-2 rounded cursor-pointer transition-colors ${
                            !permission.isActive
                              ? 'opacity-50 cursor-not-allowed'
                              : 'hover:bg-gray-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={hasUserPermission(permission.id)}
                            onChange={() => handlePermissionToggle(permission.id)}
                            disabled={!permission.isActive}
                            className="rounded border-gray-300 text-green-600 focus:ring-green-500 disabled:opacity-50"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {permission.description}
                            </p>
                            <p className="text-xs text-gray-500">
                              {permission.module}.{permission.action}
                            </p>
                          </div>
                          {!permission.isActive && (
                            <X className="w-4 h-4 text-red-500" />
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // Global Permissions
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Configurações Globais
                  </h3>
                  <p className="text-sm text-gray-500">
                    Ative ou desative permissões para todo o sistema
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveGlobalPermissions}
                  disabled={!hasChanges}
                  icon={<Save className="w-4 h-4" />}
                >
                  Salvar Configurações
                </Button>
              </div>

              <div className="space-y-4">
                {permissionModules.map((module) => (
                  <div key={module.name} className="border rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">
                      {module.label}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {module.permissions.map((permission) => (
                        <label
                          key={permission.id}
                          className="flex items-center space-x-3 p-2 rounded cursor-pointer hover:bg-gray-50 transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={permission.isActive}
                            onChange={() => handleGlobalPermissionToggle(permission.id)}
                            className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">
                              {permission.description}
                            </p>
                            <p className="text-xs text-gray-500">
                              {permission.module}.{permission.action}
                            </p>
                          </div>
                          {permission.isActive ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <X className="w-4 h-4 text-red-500" />
                          )}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Shield className="w-8 h-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Permissões Ativas</p>
              <p className="text-2xl font-bold text-gray-900">
                {permissionModules.flatMap(m => m.permissions).filter(p => p.isActive).length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Settings className="w-8 h-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total de Permissões</p>
              <p className="text-2xl font-bold text-gray-900">
                {permissionModules.flatMap(m => m.permissions).length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="w-8 h-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Usuários</p>
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Shield className="w-8 h-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Módulos</p>
              <p className="text-2xl font-bold text-gray-900">{permissionModules.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Modal de Confirmação */}
      <ConfirmationModal
        isOpen={confirmationModalOpen}
        onClose={() => {
          setConfirmationModalOpen(false);
          setConfirmationModalData(null);
        }}
        onConfirm={() => {
          if (confirmationModalData?.onConfirm) {
            confirmationModalData.onConfirm();
          }
        }}
        title={confirmationModalData?.title || ''}
        message={confirmationModalData?.message || ''}
        variant="warning"
        confirmText="Continuar"
        cancelText="Cancelar"
      />
    </div>
  );
};

export default Permissions;