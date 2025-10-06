import React, { useState, useEffect } from 'react';
import { Users as UsersIcon, Plus, Edit, Trash2, Shield, Mail, Phone, Search, Filter, X } from 'lucide-react';
import { Card, Button, Input, Modal, Table, Loading } from '../components/UI';
import ConfirmationModal from '../components/UI/ConfirmationModal';
import Pagination from '../components/UI/Pagination';
import { Column } from '../components/UI/Table';
import { usersApi } from '../services/api';
import { UpdateUserData } from '../types';
import { usePagination } from '../hooks/usePagination';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'manager' | 'operator';
  status: 'active' | 'inactive';
  lastLogin: string;
  createdAt: string;
  permissions: string[];
}

interface UserFormData {
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'manager' | 'operator';
  status: 'active' | 'inactive';
  password?: string;
  permissions: string[];
}

const Users: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    name: '',
    email: '',
    phone: '',
    role: 'operator',
    status: 'active',
    password: '',
    permissions: []
  });

  // Estados para controlar o ConfirmationModal
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationModalData, setConfirmationModalData] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
    variant?: 'danger' | 'warning' | 'info';
  } | null>(null);

  // Pagination and filtering using custom hook
  const {
    paginatedData,
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    searchTerm,
    sortBy,
    sortOrder,
    filters,
    setCurrentPage,
    setItemsPerPage,
    setSearchTerm,
    setSorting,
    setFilters,
    updateFilter,
    removeFilter,
    resetFilters,
    hasFilters,
    isEmpty,
    isFiltered
  } = usePagination({
    data: users,
    initialItemsPerPage: 10,
    searchFields: ['name', 'email', 'phone'],
    filterFn: (item: User, filters: Record<string, any>) => {
      if (filters.role && item.role !== filters.role) return false;
      if (filters.status && item.status !== filters.status) return false;
      return true;
    }
  });

  const availablePermissions = [
    { id: 'dashboard.view', name: 'Visualizar Dashboard' },
    { id: 'production.view', name: 'Visualizar Produção' },
    { id: 'production.create', name: 'Criar Produção' },
    { id: 'production.edit', name: 'Editar Produção' },
    { id: 'production.delete', name: 'Excluir Produção' },
    { id: 'inventory.view', name: 'Visualizar Estoque' },
    { id: 'inventory.create', name: 'Criar Produto' },
    { id: 'inventory.edit', name: 'Editar Produto' },
    { id: 'inventory.delete', name: 'Excluir Produto' },
    { id: 'orders.view', name: 'Visualizar Pedidos' },
    { id: 'orders.create', name: 'Criar Pedidos' },
    { id: 'orders.edit', name: 'Editar Pedidos' },
    { id: 'orders.delete', name: 'Excluir Pedidos' },
    { id: 'reports.view', name: 'Visualizar Relatórios' },
    { id: 'users.view', name: 'Visualizar Usuários' },
    { id: 'users.create', name: 'Criar Usuários' },
    { id: 'users.edit', name: 'Editar Usuários' },
    { id: 'users.delete', name: 'Excluir Usuários' },
    { id: 'permissions.manage', name: 'Gerenciar Permissões' }
  ];

  const rolePermissions = {
    admin: availablePermissions.map(p => p.id),
    manager: [
      'dashboard.view', 'production.view', 'production.create', 'production.edit',
      'inventory.view', 'inventory.create', 'inventory.edit',
      'orders.view', 'orders.create', 'orders.edit',
      'reports.view', 'users.view'
    ],
    operator: [
      'dashboard.view', 'production.view', 'production.create',
      'inventory.view', 'orders.view', 'orders.create'
    ]
  };

  useEffect(() => {
    console.log('🚀 Users.tsx: useEffect executado, chamando loadUsers...');
    loadUsers();
  }, []);

  // Mock data for fallback
  const mockUsers: User[] = [
    {
      id: '1',
      name: 'Admin Sistema',
      email: 'admin@framboesas.com',
      phone: '(11) 99999-9999',
      role: 'admin',
      status: 'active',
      lastLogin: '2024-01-15T10:30:00Z',
      createdAt: '2024-01-01T00:00:00Z',
      permissions: rolePermissions.admin
    },
    {
      id: '2',
      name: 'João Silva',
      email: 'joao@framboesas.com',
      phone: '(11) 98888-8888',
      role: 'manager',
      status: 'active',
      lastLogin: '2024-01-14T15:45:00Z',
      createdAt: '2024-01-02T00:00:00Z',
      permissions: rolePermissions.manager
    },
    {
      id: '3',
      name: 'Maria Santos',
      email: 'maria@framboesas.com',
      phone: '(11) 97777-7777',
      role: 'operator',
      status: 'active',
      lastLogin: '2024-01-13T09:15:00Z',
      createdAt: '2024-01-03T00:00:00Z',
      permissions: rolePermissions.operator
    }
  ];

  const loadUsers = async () => {
    try {
      console.log('🔄 Users.tsx: Iniciando carregamento de usuários...');
      
      // Verificar se há token no localStorage
      const token = localStorage.getItem('authToken');
      console.log('🔑 Users.tsx: Token no localStorage:', token ? 'Presente' : 'Ausente');
      if (token) {
        console.log('🔑 Users.tsx: Primeiros caracteres do token:', token.substring(0, 20) + '...');
      }
      
      setLoading(true);
      
      // Fazer requisição direta para debug
      console.log('🌐 Users.tsx: Fazendo requisição direta para /api/users...');
      const directResponse = await fetch('http://localhost:5001/api/users', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('📡 Users.tsx: Status da requisição direta:', directResponse.status);
      const directData = await directResponse.json();
      console.log('📡 Users.tsx: Dados da requisição direta:', directData);
      
      // Usar usersApi também para comparar
      console.log('🔧 Users.tsx: Usando usersApi.getAll()...');
      const response = await usersApi.getAll();
      
      console.log('📡 Users.tsx: Resposta da API usersApi.getAll():', response);
      console.log('📡 Users.tsx: Tipo da resposta:', typeof response);
      console.log('📡 Users.tsx: response.success:', response.success);
      console.log('📡 Users.tsx: response.data:', response.data);
      
      if (response.success && response.data?.users) {
        console.log('✅ Users.tsx: Dados de usuários recebidos:', response.data.users);
        console.log('✅ Users.tsx: Quantidade de usuários:', response.data.users.length);
        
        // Log simplificado de cada usuário para debug
        response.data.users.forEach((user, index) => {
          console.log(`👤 Usuário ${index + 1}: ID=${user.id}, Nome=${user.name}`);
          if (!user.id) {
            console.error(`❌ PROBLEMA: Usuário ${index + 1} sem ID!`, user);
          }
        });
        
        setUsers(response.data.users);
      } else {
        console.log('⚠️ Users.tsx: API não retornou dados válidos');
        console.log('⚠️ Users.tsx: Usando dados da requisição direta se disponível...');
        if (directData.success && directData.data?.users) {
          console.log('✅ Users.tsx: Usando dados da requisição direta:', directData.data.users);
          // Verificar se os usuários têm IDs válidos
          const usersWithIds = directData.data.users.map((user, index) => {
            if (!user.id) {
              console.warn(`⚠️ Usuário ${index + 1} sem ID, gerando ID temporário:`, user);
              return { ...user, id: `temp_${Date.now()}_${index}` };
            }
            return user;
          });
          setUsers(usersWithIds);
        } else {
          console.log('⚠️ Users.tsx: Usando mockUsers como fallback');
          setUsers(mockUsers);
        }
      }
    } catch (error) {
      console.error('❌ Users.tsx: Erro ao carregar usuários:', error);
      console.error('❌ Users.tsx: Stack trace:', error.stack);
      setUsers(mockUsers);
    } finally {
      setLoading(false);
      console.log('🏁 Users.tsx: Carregamento finalizado');
      console.log('🏁 Users.tsx: Estado final dos usuários:', users.length, 'usuários');
    }
  };

  // Função para mapear formData para o formato esperado pela API
  const mapFormDataToUpdateUserData = (formData: UserFormData): UpdateUserData => {
    console.log('🔧 mapFormDataToUpdateUserData: Dados de entrada:', formData);
    
    const mappedData: UpdateUserData = {
      name: formData.name,
      email: formData.email,
      role: formData.role,
      isActive: formData.status === 'active', // Converte 'active'/'inactive' para true/false
      profile: {
        phone: formData.phone || undefined // Mapeia phone para profile.phone
      }
    };
    
    console.log('🔧 mapFormDataToUpdateUserData: Dados mapeados:', mappedData);
    return mappedData;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🚀 Users.tsx: Iniciando handleSubmit');
    console.log('👤 Users.tsx: editingUser atual:', editingUser);
    console.log('📋 Users.tsx: formData atual:', formData);
    
    try {
      if (editingUser) {
        // Verificar se editingUser e seu ID são válidos
        if (!editingUser) {
          console.error('❌ Users.tsx: editingUser é null/undefined');
          toast.error('Erro: Nenhum usuário selecionado para edição');
          return;
        }
        
        if (!editingUser.id) {
          console.error('❌ Users.tsx: editingUser.id é inválido:', editingUser.id);
          console.error('❌ Users.tsx: editingUser completo:', editingUser);
          toast.error('Erro: ID do usuário inválido');
          return;
        }
        
        console.log('📤 Users.tsx: Enviando dados do usuário:', {
          id: editingUser.id,
          idType: typeof editingUser.id,
          formData
        });
        
        // Mapear formData para o formato correto da API
        const updateData = mapFormDataToUpdateUserData(formData);
        console.log('🔄 Users.tsx: Dados mapeados para API:', updateData);
        console.log('🎯 Users.tsx: Chamando usersApi.update com ID:', editingUser.id);
        
        const response = await usersApi.update(editingUser.id, updateData);
        
        if (response.success) {
          console.log('✅ Users.tsx: Usuário atualizado com sucesso:', response.data);
          
          // Recarregar a lista de usuários para garantir dados atualizados
          await loadUsers();
          
          toast.success('Usuário atualizado com sucesso!');
        } else {
          console.error('❌ Users.tsx: Erro na resposta da API:', response);
          toast.error(response.message || 'Erro ao atualizar usuário');
          return;
        }
      } else {
        // Create new user using API
        console.log('🔧 Users.tsx: Criando novo usuário via API:', formData);
        
        const response = await usersApi.create(formData);
        
        if (response.success) {
          console.log('✅ Users.tsx: Usuário criado com sucesso:', response.data);
          
          // Recarregar a lista de usuários para garantir dados atualizados
          await loadUsers();
          
          toast.success('Usuário criado com sucesso!');
        } else {
          console.error('❌ Users.tsx: Erro na resposta da API:', response);
          toast.error(response.message || 'Erro ao criar usuário');
          return;
        }
      }
      
      setIsModalOpen(false);
      resetForm();
    } catch (error: any) {
      console.error('❌ Users.tsx: Erro ao salvar usuário:', error);
      toast.error(error.message || 'Erro ao salvar usuário');
    }
  };

  const handleEdit = (user: User) => {
    console.log('✏️ Users.tsx: Editando usuário:', user);
    console.log('🔍 Users.tsx: ID do usuário:', user.id);
    console.log('🔍 Users.tsx: Tipo do ID:', typeof user.id);
    
    // Verificar se o usuário tem ID válido
    if (!user.id) {
      console.error('❌ Users.tsx: Usuário sem ID válido:', user);
      toast.error('Erro: Usuário sem ID válido');
      return;
    }
    
    setEditingUser(user);
    console.log('📝 Users.tsx: editingUser definido como:', user);
    
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      status: user.status,
      permissions: user.permissions || []
    });
    setIsModalOpen(true);
  };

  // Função para abrir o modal de confirmação de exclusão permanente
  const handleDelete = (userId: string) => {
    // Encontrar o usuário para mostrar o nome no modal
    const userToDelete = users.find(u => u.id === userId);
    const userName = userToDelete?.name || 'usuário';
    
    // Configurar os dados do modal de confirmação para exclusão permanente
    setConfirmationModalData({
      title: 'Confirmar Exclusão Permanente',
      message: `⚠️ ATENÇÃO: Tem certeza que deseja excluir PERMANENTEMENTE o usuário "${userName}"?\n\nEsta ação irá:\n• Remover completamente o cadastro do usuário\n• Não poderá ser desfeita\n• Dados relacionados serão atualizados para "usuário excluído"\n\nDeseja continuar?`,
      variant: 'danger',
      onConfirm: () => confirmDelete(userId)
    });
    
    // Abrir o modal de confirmação
    setConfirmationModalOpen(true);
  };

  // Função para executar a exclusão permanente após confirmação
  const confirmDelete = async (userId: string) => {
    if (!userId) {
      console.error('❌ confirmDelete: userId é null ou undefined');
      return;
    }

    console.log('🗑️ Iniciando exclusão do usuário:', {
      id: userId,
      type: typeof userId
    });

    try {
      console.log('📞 Chamando usersApi.delete com ID:', userId);
      
      // Fechar o modal de confirmação
      setConfirmationModalOpen(false);
      setConfirmationModalData(null);
      
      const response = await usersApi.delete(userId);
      
      console.log('✅ Resposta da API recebida:', {
        success: response.success,
        message: response.message,
        data: response.data
      });
      
      if (response.success) {
        console.log('🎉 Exclusão bem-sucedida, exibindo toast de sucesso');
        toast.success('Usuário excluído com sucesso!');
        
        console.log('📋 Recarregando lista de usuários');
        await loadUsers();
        
        console.log('✅ Processo de exclusão concluído com sucesso');
      } else {
        console.error('❌ API retornou success: false');
        toast.error(response.message || 'Erro ao excluir usuário');
      }
      
    } catch (error: any) {
      console.error('💥 Erro durante exclusão:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        stack: error.stack
      });
      
      const errorMessage = error.response?.data?.message || 'Erro ao excluir usuário';
      console.error('🚨 Exibindo toast de erro:', errorMessage);
      toast.error(errorMessage);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'operator',
      status: 'active',
      password: '',
      permissions: []
    });
    setEditingUser(null);
  };

  const handleInputChange = (field: keyof UserFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      permissions: checked 
        ? [...(Array.isArray(prev.permissions) ? prev.permissions : []), permissionId]
        : (Array.isArray(prev.permissions) ? prev.permissions.filter(p => p !== permissionId) : [])
    }));
  };

  // Pagination and filtering is now handled by the usePagination hook
  
  // Paginação é gerenciada pelo hook usePagination

  const columns: Column<User>[] = [
    {
      key: 'name',
      title: 'Nome',
      render: (value, user) => {
        // Verificação de segurança para evitar erro quando user é undefined
        if (!user || typeof user !== 'object') {
          return <span className="text-gray-400">Dados não disponíveis</span>;
        }
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <UsersIcon className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">{user.name || 'Nome não informado'}</p>
              <p className="text-sm text-gray-500">{user.email || 'Email não informado'}</p>
            </div>
          </div>
        );
      }
    },
    {
      key: 'phone',
      title: 'Telefone',
      render: (value, user) => {
        if (!user || typeof user !== 'object') {
          return <span className="text-gray-400">-</span>;
        }
        return (
          <div className="flex items-center space-x-2">
            <Phone className="w-4 h-4 text-gray-400" />
            <span>{user.phone || 'Não informado'}</span>
          </div>
        );
      }
    },
    {
      key: 'role',
      title: 'Função',
      render: (value, user) => {
        if (!user || typeof user !== 'object' || !user.role) {
          return <span className="text-gray-400">-</span>;
        }
        const roleColors = {
          admin: 'bg-purple-100 text-purple-800',
          manager: 'bg-blue-100 text-blue-800',
          operator: 'bg-green-100 text-green-800'
        };
        const roleLabels = {
          admin: 'Administrador',
          manager: 'Gerente',
          operator: 'Operador'
        };
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColors[user.role] || 'bg-gray-100 text-gray-800'}`}>
            <Shield className="w-3 h-3 mr-1" />
            {roleLabels[user.role] || user.role}
          </span>
        );
      }
    },
    {
      key: 'status',
      title: 'Status',
      render: (value, user) => {
        if (!user || typeof user !== 'object') {
          return <span className="text-gray-400">-</span>;
        }
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {user.status === 'active' ? 'Ativo' : 'Inativo'}
          </span>
        );
      }
    },
    {
      key: 'lastLogin',
      title: 'Último Login',
      render: (value, user) => {
        if (!user || typeof user !== 'object') {
          return <span className="text-gray-400">-</span>;
        }
        return (
          <span className="text-sm text-gray-500">
            {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('pt-BR') : 'Nunca'}
          </span>
        );
      }
    },
    {
      key: 'actions',
      title: 'Ações',
      render: (value, user) => {
        if (!user || typeof user !== 'object') {
          return <span className="text-gray-400">-</span>;
        }
        return (
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEdit(user)}
              icon={<Edit className="w-4 h-4" />}
            >
              Editar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDelete(user.id)}
              icon={<Trash2 className="w-4 h-4" />}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Excluir
            </Button>
          </div>
        );
      }
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Carregando usuários..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usuários</h1>
          <p className="text-gray-600">Gerencie usuários e suas permissões</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          icon={<Plus className="w-4 h-4" />}
        >
          Novo Usuário
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <UsersIcon className="w-8 h-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total de Usuários</p>
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Shield className="w-8 h-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Usuários Ativos</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(users) ? users.filter(u => u.status === 'active').length : 0}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Mail className="w-8 h-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Administradores</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(users) ? users.filter(u => u.role === 'admin').length : 0}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <UsersIcon className="w-8 h-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Operadores</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(users) ? users.filter(u => u.role === 'operator').length : 0}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar usuários..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          
          <select
            value={filters.role || ''}
            onChange={(e) => updateFilter('role', e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option key="all-roles" value="">Todas as funções</option>
            <option key="admin-role" value="admin">Administrador</option>
            <option key="manager-role" value="manager">Gerente</option>
            <option key="operator-role" value="operator">Operador</option>
          </select>
          
          <select
            value={filters.status || ''}
            onChange={(e) => updateFilter('status', e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option key="all-status" value="">Todos os status</option>
            <option key="active-status" value="active">Ativo</option>
            <option key="inactive-status" value="inactive">Inativo</option>
          </select>
          
          {hasFilters && (
            <Button
              variant="outline"
              onClick={resetFilters}
              icon={<X className="w-4 h-4" />}
            >
              Limpar Filtros
            </Button>
          )}
        </div>
      </Card>

      {/* Users Table */}
      <Card>
        <Table
          data={paginatedData}
          columns={columns}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={(field, order) => setSorting(field, order)}
        />
        
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </Card>

      {/* User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={editingUser ? 'Editar Usuário' : 'Novo Usuário'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Nome"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              required
            />
            
            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              required
            />
            
            <Input
              label="Telefone"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              required
            />
            
            {!editingUser && (
              <Input
                label="Senha"
                type="password"
                value={formData.password || ''}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required
              />
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Função
              </label>
              <select
                value={formData.role}
                onChange={(e) => handleInputChange('role', e.target.value as any)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="operator-form" value="operator">Operador</option>
                <option key="manager-form" value="manager">Gerente</option>
                <option key="admin-form" value="admin">Administrador</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value as any)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="active-form" value="active">Ativo</option>
                <option key="inactive-form" value="inactive">Inativo</option>
              </select>
            </div>
          </div>
          
          {/* Permissions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Permissões Personalizadas
            </label>
            <p className="text-sm text-gray-500 mb-4">
              As permissões padrão são definidas pela função. Você pode personalizar as permissões abaixo.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-4">
              {availablePermissions.map(permission => (
                <label key={permission.id} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={Array.isArray(formData.permissions) && formData.permissions.includes(permission.id)}
                    onChange={(e) => handlePermissionChange(permission.id, e.target.checked)}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-700">{permission.name}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingUser ? 'Atualizar' : 'Criar'} Usuário
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação para Exclusão */}
      <ConfirmationModal
        isOpen={confirmationModalOpen}
        onClose={() => {
          setConfirmationModalOpen(false);
          setConfirmationModalData(null);
        }}
        title={confirmationModalData?.title || ''}
        message={confirmationModalData?.message || ''}
        onConfirm={confirmationModalData?.onConfirm || (() => {})}
        variant={confirmationModalData?.variant || 'danger'}
      />
    </div>
  );
};

export default Users;