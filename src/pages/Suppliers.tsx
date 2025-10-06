import React, { useState, useEffect } from 'react';
import { Truck, Plus, Edit, Trash2, Mail, Phone, MapPin, Search, Filter, Package } from 'lucide-react';
import { Card, Button, Input, Modal, Table, Loading, Pagination, ConfirmationModal } from '../components/UI';
import { Column } from '../components/UI/Table';
import { suppliersApi } from '../services/api';
import { usePagination } from '../hooks/usePagination';
import { toast } from 'sonner';

interface Supplier {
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
  document: string; // CNPJ
  status: 'active' | 'inactive';
  category: string;
  products: string[];
  totalPurchases: number;
  totalSpent: number;
  lastPurchaseDate: string;
  createdAt: string;
  notes: string;
  rating: number; // 1-5 stars
}

interface SupplierFormData {
  name: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  document: string;
  status: 'active' | 'inactive';
  category: string;
  products: string;
  notes: string;
  rating: number;
}

const Suppliers: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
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
  } = usePagination(suppliers, {
    initialItemsPerPage: 10,
    searchFields: ['name', 'email', 'category', 'document'],
    filterFields: {
      category: (item: Supplier, value: string) => item.category === value,
      status: (item: Supplier, value: string) => item.status === value
    },
    initialSort: { field: 'name', order: 'asc' }
  });
  const [formData, setFormData] = useState<SupplierFormData>({
    name: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    document: '',
    status: 'active',
    category: '',
    products: '',
    notes: '',
    rating: 5
  });

  const categories = [
    'Sementes e Mudas',
    'Fertilizantes Orgânicos',
    'Defensivos Naturais',
    'Equipamentos',
    'Embalagens',
    'Transporte',
    'Certificação',
    'Outros'
  ];

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      
      // Try to load from API first
      const response = await suppliersApi.getAll();
      if (response.success && response.data) {
        setSuppliers(response.data);
        return;
      }
      
      // Fallback to mock data for demonstration
      const mockSuppliers: Supplier[] = [
        {
          id: '1',
          name: 'AgroSementes Orgânicas Ltda',
          email: 'vendas@agrosementes.com',
          phone: '(11) 3333-4444',
          address: {
            street: 'Rodovia SP-330, km 45',
            city: 'Campinas',
            state: 'SP',
            zipCode: '13000-000'
          },
          document: '12.345.678/0001-90',
          status: 'active',
          category: 'Sementes e Mudas',
          products: ['Sementes de Framboesa', 'Mudas Certificadas', 'Substratos'],
          totalPurchases: 15,
          totalSpent: 12500,
          lastPurchaseDate: '2024-01-10T10:30:00Z',
          createdAt: '2023-05-15T00:00:00Z',
          notes: 'Fornecedor confiável, produtos de alta qualidade',
          rating: 5
        },
        {
          id: '2',
          name: 'BioFertil Soluções Naturais',
          email: 'contato@biofertil.com',
          phone: '(19) 2222-3333',
          address: {
            street: 'Av. das Indústrias, 1200',
            city: 'Piracicaba',
            state: 'SP',
            zipCode: '13400-000'
          },
          document: '98.765.432/0001-10',
          status: 'active',
          category: 'Fertilizantes Orgânicos',
          products: ['Composto Orgânico', 'Húmus de Minhoca', 'Biofertilizantes'],
          totalPurchases: 22,
          totalSpent: 8900,
          lastPurchaseDate: '2024-01-12T15:45:00Z',
          createdAt: '2023-07-20T00:00:00Z',
          notes: 'Entrega pontual, preços competitivos',
          rating: 4
        },
        {
          id: '3',
          name: 'EcoDefesa Produtos Naturais',
          email: 'vendas@ecodefesa.com',
          phone: '(11) 4444-5555',
          address: {
            street: 'Rua dos Agricultores, 789',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '05000-000'
          },
          document: '11.222.333/0001-44',
          status: 'active',
          category: 'Defensivos Naturais',
          products: ['Óleo de Neem', 'Bacillus thuringiensis', 'Armadilhas'],
          totalPurchases: 8,
          totalSpent: 3200,
          lastPurchaseDate: '2024-01-08T09:20:00Z',
          createdAt: '2023-09-10T00:00:00Z',
          notes: 'Especialista em controle biológico',
          rating: 5
        },
        {
          id: '4',
          name: 'TecnoAgro Equipamentos',
          email: 'vendas@tecnoagro.com',
          phone: '(11) 5555-6666',
          address: {
            street: 'Distrito Industrial, Lote 15',
            city: 'Sorocaba',
            state: 'SP',
            zipCode: '18000-000'
          },
          document: '22.333.444/0001-55',
          status: 'active',
          category: 'Equipamentos',
          products: ['Sistemas de Irrigação', 'Estufas', 'Ferramentas'],
          totalPurchases: 5,
          totalSpent: 25000,
          lastPurchaseDate: '2023-12-15T11:15:00Z',
          createdAt: '2023-08-05T00:00:00Z',
          notes: 'Equipamentos de alta tecnologia, suporte técnico excelente',
          rating: 5
        },
        {
          id: '5',
          name: 'EmbalaFruta Sustentável',
          email: 'comercial@embalafruta.com',
          phone: '(11) 6666-7777',
          address: {
            street: 'Rua das Embalagens, 456',
            city: 'Osasco',
            state: 'SP',
            zipCode: '06000-000'
          },
          document: '33.444.555/0001-66',
          status: 'inactive',
          category: 'Embalagens',
          products: ['Caixas Biodegradáveis', 'Etiquetas Orgânicas', 'Sacos Papel'],
          totalPurchases: 12,
          totalSpent: 4500,
          lastPurchaseDate: '2023-11-20T16:30:00Z',
          createdAt: '2023-06-15T00:00:00Z',
          notes: 'Fornecedor suspenso temporariamente por atraso nas entregas',
          rating: 3
        }
      ];
      
      setSuppliers(mockSuppliers);
    } catch (error: any) {
      console.error('Error loading suppliers:', error);
      toast.error('Erro ao carregar fornecedores');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingSupplier) {
        console.log('✏️ Iniciando atualização de fornecedor:', editingSupplier.name);
        console.log('📋 Dados do formulário:', formData);
        
        // Update supplier
        // Verificação de segurança: garante que suppliers é um array antes de usar .map()
        if (Array.isArray(suppliers)) {
          const updatedSuppliers = suppliers.map(supplier => 
            supplier.id === editingSupplier.id 
              ? { 
                  ...supplier, 
                  ...formData,
                  products: formData.products.split(',').map(p => p.trim()).filter(p => p)
                }
              : supplier
          );
          console.log('🔄 Atualizando lista de fornecedores...');
          setSuppliers(updatedSuppliers);
          console.log('✅ Fornecedor atualizado com sucesso! ID:', editingSupplier.id);
        } else {
          console.error('❌ Suppliers is not an array:', suppliers);
          toast.error('Erro: dados de fornecedores inválidos');
          return;
        }
        toast.success('Fornecedor atualizado com sucesso!');
      } else {
        console.log('➕ Iniciando criação de novo fornecedor');
        console.log('📋 Dados do formulário:', formData);
        
        // Create new supplier
        const newSupplier: Supplier = {
          id: Date.now().toString(),
          ...formData,
          products: formData.products.split(',').map(p => p.trim()).filter(p => p),
          totalPurchases: 0,
          totalSpent: 0,
          lastPurchaseDate: '',
          createdAt: new Date().toISOString()
        };
        
        console.log('🆕 Novo fornecedor criado:', newSupplier);
        
        // Verificação de segurança: garante que suppliers é um array antes de usar spread operator
        if (Array.isArray(suppliers)) {
          setSuppliers([...suppliers, newSupplier]);
          console.log('✅ Fornecedor adicionado à lista com sucesso! ID:', newSupplier.id);
        } else {
          console.error('❌ Suppliers is not an array:', suppliers);
          setSuppliers([newSupplier]); // Inicializa com o novo fornecedor se suppliers não for array
          console.log('🔧 Lista de fornecedores inicializada com novo fornecedor');
        }
        toast.success('Fornecedor criado com sucesso!');
      }
      
      console.log('🔄 Fechando modal e resetando formulário...');
      setIsModalOpen(false);
      resetForm();
      console.log('🎉 Operação de fornecedor concluída com sucesso!');
    } catch (error: any) {
      console.error('💥 Erro ao salvar fornecedor:', error);
      console.error('🚨 Detalhes do erro:', error.message);
      toast.error('Erro ao salvar fornecedor');
    }
  };

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      document: supplier.document,
      status: supplier.status,
      category: supplier.category,
      products: supplier.products.join(', '),
      notes: supplier.notes,
      rating: supplier.rating
    });
    setIsModalOpen(true);
  };

  // Função para abrir o modal de confirmação de exclusão
  const handleDelete = (supplierId: string) => {
    const supplier = suppliers.find(s => s.id === supplierId);
    if (supplier) {
      setConfirmationModalData({
        title: 'Excluir Fornecedor',
        message: `Tem certeza que deseja excluir o fornecedor "${supplier.name}"? Esta ação não pode ser desfeita.`,
        onConfirm: () => confirmDelete(supplierId)
      });
      setConfirmationModalOpen(true);
    }
  };

  // Função para confirmar a exclusão do fornecedor
  const confirmDelete = async (supplierId: string) => {
    try {
      console.log('🗑️ Iniciando exclusão de fornecedor. ID:', supplierId);
      
      const supplierToDelete = suppliers.find(s => s.id === supplierId);
      if (supplierToDelete) {
        console.log('📦 Fornecedor encontrado para exclusão:', supplierToDelete.name);
      }
      
      // Verificação de segurança: garante que suppliers é um array antes de usar .filter()
      if (Array.isArray(suppliers)) {
        console.log('🔄 Removendo fornecedor da lista...');
        setSuppliers(suppliers.filter(supplier => supplier.id !== supplierId));
        console.log('✅ Fornecedor removido da lista com sucesso!');
        
        toast.success('Fornecedor excluído com sucesso!');
        
        console.log('🔄 Fechando modal de confirmação...');
        setConfirmationModalOpen(false);
        setConfirmationModalData(null);
        
        console.log('🎉 Exclusão de fornecedor concluída com sucesso!');
      } else {
        console.error('❌ Suppliers is not an array:', suppliers);
        toast.error('Erro: dados de fornecedores inválidos');
      }
    } catch (error: any) {
      console.error('💥 Erro ao excluir fornecedor:', error);
      console.error('🚨 Detalhes do erro:', error.message);
      toast.error('Erro ao excluir fornecedor');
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
      document: '',
      status: 'active',
      category: '',
      products: '',
      notes: '',
      rating: 5
    });
    setEditingSupplier(null);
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

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-sm ${
              star <= rating ? 'text-yellow-400' : 'text-gray-300'
            }`}
          >
            ★
          </span>
        ))}
        <span className="ml-1 text-sm text-gray-600">({rating})</span>
      </div>
    );
  };

  const columns: Column<Supplier>[] = [
    {
      key: 'name',
      title: 'Fornecedor',
      render: (supplier) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
            <Truck className="w-4 h-4 text-orange-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{supplier.name}</p>
            <p className="text-sm text-gray-500">{supplier.document}</p>
          </div>
        </div>
      )
    },
    {
      key: 'contact',
      title: 'Contato',
      render: (supplier) => (
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Mail className="w-4 h-4 text-gray-400" />
            <span className="text-sm">{supplier.email}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Phone className="w-4 h-4 text-gray-400" />
            <span className="text-sm">{supplier.phone}</span>
          </div>
        </div>
      )
    },
    {
      key: 'category',
      title: 'Categoria',
      render: (supplier) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {supplier.category}
        </span>
      )
    },
    {
      key: 'products',
      title: 'Produtos',
      render: (supplier) => (
        <div className="flex items-start space-x-2">
          <Package className="w-4 h-4 text-gray-400 mt-0.5" />
          <div className="text-sm text-gray-600">
            {supplier.products.slice(0, 2).map((product, index) => (
              <p key={index}>{product}</p>
            ))}
            {supplier.products.length > 2 && (
              <p className="text-gray-400">+{supplier.products.length - 2} mais</p>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'stats',
      title: 'Estatísticas',
      render: (supplier) => (
        <div className="text-sm">
          <p className="font-medium text-gray-900">{supplier.totalPurchases} compras</p>
          <p className="text-gray-500">
            {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL'
            }).format(supplier.totalSpent)}
          </p>
        </div>
      )
    },
    {
      key: 'rating',
      title: 'Avaliação',
      render: (supplier) => renderStars(supplier.rating)
    },
    {
      key: 'status',
      title: 'Status',
      render: (supplier) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          supplier.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {supplier.status === 'active' ? 'Ativo' : 'Inativo'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Ações',
      render: (supplier) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(supplier)}
            icon={<Edit className="w-4 h-4" />}
          >
            Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDelete(supplier.id)}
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
        <Loading size="lg" text="Carregando fornecedores..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fornecedores</h1>
          <p className="text-gray-600">Gerencie informações dos seus fornecedores</p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          icon={<Plus className="w-4 h-4" />}
        >
          Novo Fornecedor
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Truck className="w-8 h-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total de Fornecedores</p>
              <p className="text-2xl font-bold text-gray-900">{suppliers.length}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Truck className="w-8 h-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Fornecedores Ativos</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(suppliers) ? suppliers.filter(s => s.status === 'active').length : 0}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Package className="w-8 h-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Categorias</p>
              <p className="text-2xl font-bold text-gray-900">
                {Array.isArray(suppliers) ? new Set(suppliers.map(s => s.category)).size : 0}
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
              <p className="text-sm font-medium text-gray-500">Gasto Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                  maximumFractionDigits: 0
                }).format(Array.isArray(suppliers) ? suppliers.reduce((sum, s) => sum + s.totalSpent, 0) : 0)}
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
              placeholder="Buscar fornecedores..."
              value={searchTerm}
              onChange={(e) => updateSearch(e.target.value)}
              className="pl-10 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Categoria
            </label>
            <select
              value={filters.category || ''}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option key="all-categories" value="">Todas as categorias</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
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
              <option key="all-status" value="">Todos os status</option>
              <option key="active-status" value="active">Ativo</option>
              <option key="inactive-status" value="inactive">Inativo</option>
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

      {/* Suppliers Table */}
      <Card>
        <Table
          data={paginatedData}
          columns={columns}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={onSort}
          emptyText="Nenhum fornecedor encontrado"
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

      {/* Supplier Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={editingSupplier ? 'Editar Fornecedor' : 'Novo Fornecedor'}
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
              label="CNPJ"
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
                Categoria
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="select-category" value="">Selecione uma categoria</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            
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
                <option key="active-form" value="active">Ativo</option>
                <option key="inactive-form" value="inactive">Inativo</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Avaliação
              </label>
              <select
                value={formData.rating}
                onChange={(e) => handleInputChange('rating', parseInt(e.target.value))}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="rating-5" value={5}>★★★★★ (5)</option>
                <option key="rating-4" value={4}>★★★★☆ (4)</option>
                <option key="rating-3" value={3}>★★★☆☆ (3)</option>
                <option key="rating-2" value={2}>★★☆☆☆ (2)</option>
                <option key="rating-1" value={1}>★☆☆☆☆ (1)</option>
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
          
          {/* Products */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Produtos (separados por vírgula)
            </label>
            <textarea
              value={formData.products}
              onChange={(e) => handleInputChange('products', e.target.value)}
              rows={2}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Ex: Sementes de Framboesa, Mudas Certificadas, Substratos"
            />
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
              placeholder="Observações sobre o fornecedor..."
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
              {editingSupplier ? 'Atualizar' : 'Criar'} Fornecedor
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

export default Suppliers;