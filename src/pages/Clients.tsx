import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Mail, Phone, MapPin, Search, Filter } from 'lucide-react';
import { Card, Button, Input, Modal, Table, Loading, Pagination } from '../components/UI';
import { ConfirmationModal } from '../components/UI/ConfirmationModal';
import { Column } from '../components/UI/Table';
import { toast } from 'sonner';
import { usePagination } from '../hooks/usePagination';

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  type: 'individual' | 'company';
  document: string; // CPF or CNPJ
  status: 'active' | 'inactive';
  totalOrders: number;
  totalRevenue: number;
  lastOrderDate: string;
  createdAt: string;
  notes: string;
}

interface ClientFormData {
  name: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  type: 'individual' | 'company';
  document: string;
  status: 'active' | 'inactive';
  notes: string;
}

const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  // Estados para controlar o modal de confirmação
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationModalData, setConfirmationModalData] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
  
  // Pagination and filtering using custom hook
  const {
    searchTerm,
    updateSearch,
    filters,
    updateFilter,
    resetFilters,
    hasFilters,
    sortBy,
    sortOrder,
    onSort,
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    onPageChange,
    onItemsPerPageChange,
    paginatedData
  } = usePagination({
    data: clients,
    initialPageSize: 10,
    searchFields: ['name', 'email', 'document'],
    filterFields: {
      type: (item: Client, value: string) => item.type === value,
      status: (item: Client, value: string) => item.status === value
    },
    initialSort: { field: 'name', order: 'asc' }
  });
  const [formData, setFormData] = useState<ClientFormData>({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    type: 'individual',
    document: '',
    status: 'active',
    notes: ''
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      
      // Mock data for demonstration
      const mockClients: Client[] = [
        {
          id: '1',
          name: 'Mercado Orgânico Silva',
          email: 'contato@mercadosilva.com',
          phone: '(11) 3333-4444',
          address: {
            street: 'Rua das Flores, 123',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01234-567'
          },
          type: 'company',
          document: '12.345.678/0001-90',
          status: 'active',
          totalOrders: 45,
          totalRevenue: 25600,
          lastOrderDate: '2024-01-15T10:30:00Z',
          createdAt: '2023-06-15T00:00:00Z',
          notes: 'Cliente preferencial, sempre paga em dia'
        },
        {
          id: '2',
          name: 'Restaurante Verde',
          email: 'chef@restauranteverde.com',
          phone: '(11) 2222-3333',
          address: {
            street: 'Av. Paulista, 1000',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01310-100'
          },
          type: 'company',
          document: '98.765.432/0001-10',
          status: 'active',
          totalOrders: 32,
          totalRevenue: 18900,
          lastOrderDate: '2024-01-14T15:45:00Z',
          createdAt: '2023-08-20T00:00:00Z',
          notes: 'Pedidos semanais, foco em produtos premium'
        },
        {
          id: '3',
          name: 'Maria Fernanda Costa',
          email: 'maria.costa@email.com',
          phone: '(11) 99999-8888',
          address: {
            street: 'Rua dos Jardins, 456',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '05678-901'
          },
          type: 'individual',
          document: '123.456.789-00',
          status: 'active',
          totalOrders: 12,
          totalRevenue: 3400,
          lastOrderDate: '2024-01-10T09:20:00Z',
          createdAt: '2023-11-10T00:00:00Z',
          notes: 'Cliente individual, compra para consumo próprio'
        },
        {
          id: '4',
          name: 'Cooperativa Frutas & Cia',
          email: 'vendas@frutasecia.com',
          phone: '(11) 4444-5555',
          address: {
            street: 'Estrada Rural, km 15',
            city: 'Cotia',
            state: 'SP',
            zipCode: '06700-000'
          },
          type: 'company',
          document: '11.222.333/0001-44',
          status: 'active',
          totalOrders: 28,
          totalRevenue: 15200,
          lastOrderDate: '2024-01-12T11:15:00Z',
          createdAt: '2023-09-05T00:00:00Z',
          notes: 'Cooperativa de produtores, pedidos grandes'
        },
        {
          id: '5',
          name: 'João Santos',
          email: 'joao.santos@email.com',
          phone: '(11) 88888-7777',
          address: {
            street: 'Rua das Palmeiras, 789',
            city: 'Osasco',
            state: 'SP',
            zipCode: '06000-123'
          },
          type: 'individual',
          document: '987.654.321-00',
          status: 'inactive',
          totalOrders: 5,
          totalRevenue: 890,
          lastOrderDate: '2023-12-20T16:30:00Z',
          createdAt: '2023-10-15T00:00:00Z',
          notes: 'Cliente inativo há mais de 30 dias'
        }
      ];
      
      setClients(mockClients);
    } catch (error: any) {
      console.error('Error loading clients:', error);
      toast.error('Erro ao carregar clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingClient) {
        console.log('✏️ Iniciando atualização de cliente:', editingClient.name);
        console.log('📋 Dados do formulário:', formData);
        
        // Update client
        const updatedClients = clients.map(client => 
          client.id === editingClient.id 
            ? { 
                ...client, 
                ...formData
              }
            : client
        );
        
        console.log('🔄 Atualizando lista de clientes...');
        setClients(updatedClients);
        console.log('✅ Cliente atualizado com sucesso! ID:', editingClient.id);
        toast.success('Cliente atualizado com sucesso!');
      } else {
        console.log('➕ Iniciando criação de novo cliente');
        console.log('📋 Dados do formulário:', formData);
        
        // Create new client
        const newClient: Client = {
          id: Date.now().toString(),
          ...formData,
          totalOrders: 0,
          totalRevenue: 0,
          lastOrderDate: '',
          createdAt: new Date().toISOString()
        };
        
        console.log('🆕 Novo cliente criado:', newClient);
        setClients([...clients, newClient]);
        console.log('✅ Cliente adicionado à lista com sucesso! ID:', newClient.id);
        toast.success('Cliente criado com sucesso!');
      }
      
      console.log('🔄 Fechando modal e resetando formulário...');
      setIsModalOpen(false);
      resetForm();
      console.log('🎉 Operação de cliente concluída com sucesso!');
    } catch (error: any) {
      console.error('💥 Erro ao salvar cliente:', error);
      console.error('🚨 Detalhes do erro:', error.message);
      toast.error('Erro ao salvar cliente');
    }
  };

  const handleEdit = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      phone: client.phone,
      address: client.address,
      type: client.type,
      document: client.document,
      status: client.status,
      notes: client.notes
    });
    setIsModalOpen(true);
  };

  // Função para abrir o modal de confirmação de exclusão
  const handleDelete = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setConfirmationModalData({
        title: 'Excluir Cliente',
        message: `Tem certeza que deseja excluir o cliente "${client.name}"? Esta ação não pode ser desfeita.`,
        onConfirm: () => confirmDelete(clientId)
      });
      setConfirmationModalOpen(true);
    }
  };

  // Função para confirmar a exclusão do cliente
  const confirmDelete = async (clientId: string) => {
    try {
      console.log('🗑️ Iniciando exclusão de cliente. ID:', clientId);
      
      const clientToDelete = clients.find(c => c.id === clientId);
      if (clientToDelete) {
        console.log('👤 Cliente encontrado para exclusão:', clientToDelete.name);
      }
      
      console.log('🔄 Removendo cliente da lista...');
      setClients(clients.filter(client => client.id !== clientId));
      console.log('✅ Cliente removido da lista com sucesso!');
      
      toast.success('Cliente excluído com sucesso!');
      
      console.log('🔄 Fechando modal de confirmação...');
      setConfirmationModalOpen(false);
      setConfirmationModalData(null);
      
      console.log('🎉 Exclusão de cliente concluída com sucesso!');
    } catch (error: any) {
      console.error('💥 Erro ao excluir cliente:', error);
      console.error('🚨 Detalhes do erro:', error.message);
      toast.error('Erro ao excluir cliente');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: ''
      },
      type: 'individual',
      document: '',
      status: 'active',
      notes: ''
    });
    setEditingClient(null);
  };

  const handleInputChange = (field: string, value: any) => {
    if (field.startsWith('address.')) {
      const addressField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  // Filtering and pagination is now handled by the usePagination hook

  const columns: Column<Client>[] = [
    {
      key: 'name',
      title: 'Cliente',
      render: (client) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{client?.name || 'Nome não informado'}</p>
            <p className="text-sm text-gray-500">{client?.document || 'Documento não informado'}</p>
          </div>
        </div>
      )
    },
    {
      key: 'contact',
      title: 'Contato',
      render: (client) => (
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Mail className="w-4 h-4 text-gray-400" />
            <span className="text-sm">{client?.email || 'Email não informado'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Phone className="w-4 h-4 text-gray-400" />
            <span className="text-sm">{client?.phone || 'Telefone não informado'}</span>
          </div>
        </div>
      )
    },
    {
      key: 'address',
      title: 'Endereço',
      render: (client) => (
        <div className="flex items-start space-x-2">
          <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
          <div className="text-sm text-gray-600">
            <p>{client?.address?.street || 'Rua não informada'}</p>
            <p>{client?.address?.city || 'Cidade'}, {client?.address?.state || 'Estado'}</p>
            <p>{client?.address?.zipCode || 'CEP não informado'}</p>
          </div>
        </div>
      )
    },
    {
      key: 'type',
      title: 'Tipo',
      render: (client) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          client?.type === 'company' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
        }`}>
          {client?.type === 'company' ? 'Empresa' : 'Pessoa Física'}
        </span>
      )
    },
    {
      key: 'stats',
      title: 'Estatísticas',
      render: (client) => (
        <div className="text-sm">
          <p className="font-medium text-gray-900">{client?.totalOrders || 0} pedidos</p>
          <p className="text-gray-500">
            {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL'
            }).format(client?.totalRevenue || 0)}
          </p>
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (client) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          client?.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {client?.status === 'active' ? 'Ativo' : 'Inativo'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Ações',
      render: (client) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(client)}
            icon={<Edit className="w-4 h-4" />}
          >
            Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDelete(client.id)}
            icon={<Trash2 className="w-4 h-4" />}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Excluir
          </Button>
        </div>
      )
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Carregando clientes..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-600">Gerencie informações dos seus clientes</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          icon={<Plus className="w-4 h-4" />}
        >
          Novo Cliente
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total de Clientes</p>
              <p className="text-2xl font-bold text-gray-900">{clients.length}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="w-8 h-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Clientes Ativos</p>
              <p className="text-2xl font-bold text-gray-900">
                {clients.filter(c => c.status === 'active').length}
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
              <p className="text-sm font-medium text-gray-500">Empresas</p>
              <p className="text-2xl font-bold text-gray-900">
                {clients.filter(c => c.type === 'company').length}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="w-8 h-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Receita Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                  maximumFractionDigits: 0
                }).format(Array.isArray(clients) ? clients.reduce((sum, c) => sum + c.totalRevenue, 0) : 0)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filtros e Busca */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => updateSearch(e.target.value)}
              className="pl-10 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo
            </label>
            <select
              value={filters.type || ''}
              onChange={(e) => updateFilter('type', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option key="type-all" value="">Todos os tipos</option>
                <option key="type-individual" value="individual">Pessoa Física</option>
                <option key="type-company" value="company">Empresa</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={filters.status || ''}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option key="status-all" value="">Todos os status</option>
                <option key="status-active" value="active">Ativo</option>
                <option key="status-inactive" value="inactive">Inativo</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <Button
              variant="outline"
              onClick={resetFilters}
              disabled={!hasFilters}
              className="w-full"
            >
              Limpar Filtros
            </Button>
          </div>
        </div>
      </Card>

      {/* Clients Table */}
      <Card>
        <Table
          data={paginatedData}
          columns={columns}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={onSort}
          emptyText="Nenhum cliente encontrado"
        />
        
        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={onPageChange}
            onItemsPerPageChange={onItemsPerPageChange}
            showSizeChanger={true}
            showQuickJumper={true}
            showTotal={true}
          />
        )}
      </Card>

      {/* Client Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={editingClient ? 'Editar Cliente' : 'Novo Cliente'}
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
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo
              </label>
              <select
                value={formData.type}
                onChange={(e) => handleInputChange('type', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="form-type-individual" value="individual">Pessoa Física</option>
                <option key="form-type-company" value="company">Empresa</option>
              </select>
            </div>
            
            <Input
              label={formData.type === 'company' ? 'CNPJ' : 'CPF'}
              value={formData.document}
              onChange={(e) => handleInputChange('document', e.target.value)}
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
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="form-status-active" value="active">Ativo</option>
                <option key="form-status-inactive" value="inactive">Inativo</option>
              </select>
            </div>
          </div>
          
          {/* Address */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Endereço</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Input
                  label="Rua"
                  value={formData.address.street}
                  onChange={(e) => handleInputChange('address.street', e.target.value)}
                  required
                />
              </div>
              
              <Input
                label="Cidade"
                value={formData.address.city}
                onChange={(e) => handleInputChange('address.city', e.target.value)}
                required
              />
              
              <Input
                label="Estado"
                value={formData.address.state}
                onChange={(e) => handleInputChange('address.state', e.target.value)}
                required
              />
              
              <Input
                label="CEP"
                value={formData.address.zipCode}
                onChange={(e) => handleInputChange('address.zipCode', e.target.value)}
                required
              />
            </div>
          </div>
          
          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={3}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Observações sobre o cliente..."
            />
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
              {editingClient ? 'Atualizar' : 'Criar'} Cliente
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação */}
      <ConfirmationModal
        isOpen={confirmationModalOpen}
        onClose={() => {
          setConfirmationModalOpen(false);
          setConfirmationModalData(null);
        }}
        onConfirm={confirmationModalData?.onConfirm || (() => {})}
        title={confirmationModalData?.title || ''}
        message={confirmationModalData?.message || ''}
        variant="danger"
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </div>
  );
};

export default Clients;