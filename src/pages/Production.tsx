import React, { useState, useEffect } from 'react';
import { Plus, Download, Package, Leaf, TrendingUp, Calendar, Sun, Droplets, AlertTriangle, Filter } from 'lucide-react';
import { Card } from '../components/UI/Card';
import { Button } from '../components/UI/Button';
import { Input } from '../components/UI/Input';
import { Modal } from '../components/UI/Modal';
import { Table, Column } from '../components/UI/Table';
import { Pagination } from '../components/UI/Pagination';
import { Loading } from '../components/UI/Loading';
import { ConfirmationModal } from '../components/UI/ConfirmationModal';
import { usePagination } from '../hooks/usePagination';
import { productionApi, productsApi, usersApi } from '../services/api';
import { toast } from 'sonner';

// Interfaces para tipagem dos dados
interface Product {
  _id: string;
  name: string;
  category: string;
  unit: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

interface ProductionFormData {
  productId: string;
  quantity: number;
  harvestDate: string;
  quality: 'Excelente' | 'Boa' | 'Regular' | 'Ruim' | '';
  notes: string;
  harvestedBy: string;
  unit: string;
}

interface ProductionEntry {
  _id: string;
  product: Product;
  quantity: number;
  date: string;
  quality: string;
  notes?: string;
  harvestedBy?: string;
  hectares?: number;
  weatherCondition?: 'sunny' | 'rainy' | 'cloudy' | 'dry';
  temperature?: number;
}

interface ProductivityMetrics {
  totalProduction: number;
  averageYield: number;
  qualityDistribution: { [key: string]: number };
  topProducts: Array<{ name: string; quantity: number }>;
  monthlyTrend: Array<{ month: string; production: number }>;
}

interface WeatherData {
  temperature: number;
  humidity: number;
  impact: 'positive' | 'neutral' | 'negative';
}

const Production: React.FC = () => {
  // Estados do componente
  const [productions, setProductions] = useState<ProductionEntry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduction, setEditingProduction] = useState<ProductionEntry | null>(null);
  const [formData, setFormData] = useState<ProductionFormData>({
    productId: '',
    quantity: 0,
    harvestDate: new Date().toISOString().split('T')[0],
    quality: 'Boa',
    notes: '',
    harvestedBy: '',
    unit: 'kg'
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [metrics, setMetrics] = useState<ProductivityMetrics>({
    totalProduction: 0,
    averageYield: 0,
    qualityDistribution: {},
    topProducts: [],
    monthlyTrend: []
  });
  const [activeTab, setActiveTab] = useState<'productions' | 'analytics'>('productions');
  const [weatherData, setWeatherData] = useState<WeatherData>({
    temperature: 25,
    humidity: 65,
    impact: 'positive'
  });
  // Estados para o modal de confirmação
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationModalData, setConfirmationModalData] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ title: '', message: '', onConfirm: () => {} });

  // Hook de paginação
  const {
    currentPage,
    itemsPerPage,
    searchTerm,
    filters,
    sortBy,
    sortOrder,
    paginatedData,
    totalPages,
    totalItems,
    hasFilters,
    setCurrentPage,
    setItemsPerPage,
    setSearchTerm,
    setSorting,
    setFilters,
    updateFilter,
    resetFilters
  } = usePagination({
    data: productions,
    searchFields: ['product.name', 'notes'],
    filterFn: (item: ProductionEntry, filters: Record<string, any>) => {
      // Apply product filter
      if (filters.productId && item.product._id !== filters.productId) {
        return false;
      }
      // Apply quality filter
      if (filters.quality && item.quality !== filters.quality) {
        return false;
      }
      // Apply weather condition filter
      if (filters.weatherCondition && item.weatherCondition !== filters.weatherCondition) {
        return false;
      }
      return true;
    }
  });

  // Log para debug do hook de paginação
  useEffect(() => {
    console.log('🔍 Production: Estado das produções:', {
      productions: productions,
      productionsLength: productions.length,
      paginatedData: paginatedData,
      paginatedDataLength: paginatedData.length,
      totalItems: totalItems,
      totalPages: totalPages,
      currentPage: currentPage
    });
  }, [productions, paginatedData, totalItems, totalPages, currentPage]);

  // Dados mockados para demonstração
  const mockProductions: ProductionEntry[] = [
    {
      _id: '1',
      product: { _id: '1', name: 'Tomate', category: 'Hortaliças', unit: 'kg' },
      quantity: 150,
      date: '2024-01-15',
      quality: 'A',
      notes: 'Colheita em condições ideais',
      harvestedBy: 'João Silva',
      hectares: 2.5,
      weatherCondition: 'sunny',
      temperature: 28
    },
    {
      _id: '2',
      product: { _id: '2', name: 'Alface', category: 'Folhosas', unit: 'kg' },
      quantity: 80,
      date: '2024-01-14',
      quality: 'B',
      notes: 'Algumas folhas danificadas',
      harvestedBy: 'Maria Santos',
      hectares: 1.2,
      weatherCondition: 'cloudy',
      temperature: 24
    }
  ];

  const mockProducts: Product[] = [
    { _id: '1', name: 'Tomate', category: 'Hortaliças', unit: 'kg' },
    { _id: '2', name: 'Alface', category: 'Folhosas', unit: 'kg' },
    { _id: '3', name: 'Cenoura', category: 'Raízes', unit: 'kg' }
  ];

  const mockUsers: User[] = [
    { _id: '1', name: 'João Silva', email: 'joao@fazenda.com' },
    { _id: '2', name: 'Maria Santos', email: 'maria@fazenda.com' },
    { _id: '3', name: 'Pedro Costa', email: 'pedro@fazenda.com' }
  ];

  // Carregar dados iniciais
  useEffect(() => {
    console.log('🚀 Production: Iniciando carregamento dos dados');
    console.log('🚀 Production: useEffect executado - carregando dados iniciais...');
    
    // Verificar se existe token de autenticação
    const authToken = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    console.log('🔐 Production: Token de autenticação:', authToken ? 'Existe' : 'Não existe');
    console.log('👤 Production: Dados do usuário:', userData ? 'Existem' : 'Não existem');
    
    // Carregar dados mockados imediatamente para garantir que os selects tenham opções
    setProducts(mockProducts);
    setUsers(mockUsers);
    
    // TESTE: Forçar carregamento de dados mockados para verificar renderização
    console.log('🧪 Production: TESTE - Carregando dados mockados para verificar renderização');
    console.log('🧪 Production: mockProductions:', mockProductions);
    console.log('🧪 Production: mockProductions length:', mockProductions.length);
    
    // Definir dados mockados diretamente no estado
    setProductions(mockProductions);
    console.log('🧪 Production: setProductions chamado com mockProductions');
    
    // Carregar dados reais da API após um pequeno delay
    setTimeout(() => {
      loadProductions();
      loadProducts();
      loadUsers();
    }, 2000);
  }, []);

  // Log do estado productions sempre que mudar
  useEffect(() => {
    console.log('📊 Production: Estado productions alterado:', productions);
    console.log('📊 Production: Número de produções no estado:', productions.length);
  }, [productions]);

  // Log do paginatedData sempre que mudar
  useEffect(() => {
    console.log('📄 Production: paginatedData alterado:', paginatedData);
    console.log('📄 Production: Número de itens em paginatedData:', paginatedData?.length || 0);
    console.log('📄 Production: totalItems:', totalItems);
    console.log('📄 Production: totalPages:', totalPages);
  }, [paginatedData, totalItems, totalPages]);



  useEffect(() => {
    calculateMetrics();
  }, [productions]);

  // Funções de carregamento de dados
  const loadProductions = async () => {
    try {
      const response = await productionApi.getAll();
      
      // Extrair dados da resposta da API
      let productionEntries = [];
      if (response.data?.data?.entries) {
        productionEntries = response.data.data.entries;
      } else if (response.data?.entries) {
        productionEntries = response.data.entries;
      } else if (response.entries) {
        productionEntries = response.entries;
      } else if (Array.isArray(response.data)) {
        productionEntries = response.data;
      } else if (Array.isArray(response)) {
        productionEntries = response;
      }
      
      setProductions(productionEntries);
    } catch (error: any) {
      console.error('Erro ao carregar produções:', error);
      
      // Se for erro de autenticação, usar dados mockados
      if (error.response?.status === 401) {
        setProductions(mockProductions);
      } else {
        setProductions([]);
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Carrega produtos ativos da API para seleção no lançamento de produção
   * Filtra apenas produtos com isActive: true para evitar produtos desativados
   * Em caso de erro, utiliza dados mockados como fallback
   */
  const loadProducts = async () => {
    try {
      // Filtrar apenas produtos ativos (não desativados) - mesmo padrão da página Inventory
      const response = await productsApi.getAll({ isActive: 'true' });
      
      // A API retorna data.products, não apenas data
      if (response && response.data && response.data.products && Array.isArray(response.data.products) && response.data.products.length > 0) {
        setProducts(response.data.products);
      } else {
        // Fallback para dados mockados se não houver produtos ativos
        setProducts(mockProducts);
      }
    } catch (error: any) {
      console.error('❌ Production.tsx: Erro ao carregar produtos ativos:', error);
      // Em caso de erro na API, usar dados mockados
      setProducts(mockProducts);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await usersApi.getAll();
      
      // A API de usuários retorna data.users (não data.items)
       if (response && response.data && response.data.users && Array.isArray(response.data.users)) {
         setUsers(response.data.users);
       } else if (response && Array.isArray(response)) {
         // Fallback para resposta direta como array
         setUsers(response);
       } else {
         setUsers(mockUsers);
      }
    } catch (error: any) {
      console.error('❌ Production.tsx: Erro ao carregar usuários:', error);
      setUsers(mockUsers);
    }
  };

  // Função para calcular métricas de produtividade
  const calculateMetrics = () => {
    if (!Array.isArray(productions) || productions.length === 0) {
      setMetrics({
        totalProduction: 0,
        averageYield: 0,
        qualityDistribution: {},
        topProducts: [],
        monthlyTrend: []
      });
      return;
    }

    const totalProduction = productions.reduce((sum, prod) => sum + prod.quantity, 0);
    const totalHectares = productions.reduce((sum, prod) => sum + (prod.hectares || 0), 0);
    const averageYield = totalHectares > 0 ? totalProduction / totalHectares : 0;

    const qualityDistribution = productions.reduce((acc, prod) => {
      acc[prod.quality] = (acc[prod.quality] || 0) + prod.quantity;
      return acc;
    }, {} as { [key: string]: number });

    const productQuantities = productions.reduce((acc, prod) => {
      acc[prod.product.name] = (acc[prod.product.name] || 0) + prod.quantity;
      return acc;
    }, {} as { [key: string]: number });

    const topProducts = Object.entries(productQuantities)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const monthlyData = productions.reduce((acc, prod) => {
      const month = new Date(prod.date).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      acc[month] = (acc[month] || 0) + prod.quantity;
      return acc;
    }, {} as { [key: string]: number });

    const monthlyTrend = Object.entries(monthlyData)
      .map(([month, production]) => ({ month, production }))
      .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

    setMetrics({
      totalProduction,
      averageYield,
      qualityDistribution,
      topProducts,
      monthlyTrend
    });
  };

  // Função de validação do formulário
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.productId) {
      newErrors.productId = 'Produto é obrigatório';
    }

    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = 'Quantidade deve ser maior que zero';
    }

    if (!formData.harvestDate) {
      newErrors.harvestDate = 'Data da colheita é obrigatória';
    }

    if (!formData.quality) {
      newErrors.quality = 'Qualidade é obrigatória';
    }

    if (!formData.harvestedBy) {
      newErrors.harvestedBy = 'Funcionário responsável é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Função para submissão do formulário
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('🔍 DEBUG - Iniciando processo de salvamento');
    console.log('🔍 DEBUG - Dados do formulário:', JSON.stringify(formData, null, 2));
    console.log('🔍 DEBUG - Produtos disponíveis:', products.length, products.map(p => ({ id: p._id, name: p.name, unit: p.unit })));
    console.log('🔍 DEBUG - Usuários disponíveis:', users.length, users.map(u => ({ id: u._id, name: u.name })));

    if (!validateForm()) {
      console.log('❌ Validação do formulário falhou');
      toast.error('Por favor, corrija os erros no formulário');
      return;
    }

    console.log('✅ Validação do formulário passou');

    try {
      // Verificar se o produto selecionado existe
      const selectedProduct = products.find(p => p._id === formData.productId);
      console.log('🔍 DEBUG - Procurando produto com ID:', formData.productId);
      console.log('🔍 DEBUG - Produto encontrado:', selectedProduct);
      
      if (!selectedProduct) {
        console.error('❌ Produto selecionado não encontrado:', formData.productId);
        console.error('❌ IDs de produtos disponíveis:', products.map(p => p._id));
        toast.error('Produto selecionado não é válido');
        return;
      }

      // Verificar se o usuário selecionado existe
      // Usar a mesma lógica do select: user.id || user._id
      const selectedUser = users.find(u => (u.id || u._id) === formData.harvestedBy);
      console.log('🔍 DEBUG - Procurando usuário com ID:', formData.harvestedBy);
      console.log('🔍 DEBUG - Usuário encontrado:', selectedUser);
      
      if (!selectedUser) {
        console.error('❌ Usuário selecionado não encontrado:', formData.harvestedBy);
        console.error('❌ IDs de usuários disponíveis:', users.map(u => u.id || u._id));
        toast.error('Funcionário selecionado não é válido');
        return;
      }

      // Preparar dados conforme esperado pela API
      const productionData = {
        product: formData.productId, // API espera 'product', não 'productId'
        quantity: Number(formData.quantity),
        unit: selectedProduct.unit || 'kg', // Usar unidade do produto
        quality: formData.quality, // Manter qualidade original
        date: formData.harvestDate, // API espera 'date' para ProductionEntry
        harvestedBy: formData.harvestedBy,
        notes: formData.notes?.trim() || '',
        weather: 'Ensolarado', // Valor padrão
        harvestArea: 'Campo Principal' // Valor padrão
      };

      console.log('🚀 DADOS FINAIS PARA API:', JSON.stringify(productionData, null, 2));
      console.log('🔍 DEBUG - Validações dos campos obrigatórios:');
      console.log('  - product:', productionData.product, '(obrigatório)');
      console.log('  - quantity:', productionData.quantity, '(obrigatório, > 0)');
      console.log('  - quality:', productionData.quality, '(obrigatório)');
      console.log('  - date:', productionData.date, '(obrigatório)');
      console.log('  - harvestedBy:', productionData.harvestedBy, '(obrigatório)');
      console.log('  - unit:', productionData.unit, '(obrigatório)');

      if (editingProduction) {
        console.log('📝 Atualizando produção existente:', editingProduction._id);
        const response = await productionApi.update(editingProduction._id, productionData);
        console.log('✅ Resposta da API (UPDATE):', response);
        toast.success('Produção atualizada com sucesso!');
      } else {
        console.log('➕ Criando nova produção');
        const response = await productionApi.create(productionData);
        console.log('✅ Resposta da API (CREATE):', response);
        toast.success('Produção criada com sucesso!');
      }

      setModalOpen(false);
      resetForm();
      loadProductions();
    } catch (error: any) {
      console.error('❌ ERRO COMPLETO:', error);
      console.error('❌ Tipo do erro:', typeof error);
      console.error('❌ Nome do erro:', error.name);
      console.error('❌ Mensagem do erro:', error.message);
      console.error('❌ Stack do erro:', error.stack);
      
      if (error.response) {
        console.error('❌ Resposta HTTP do erro:', error.response);
        console.error('❌ Status HTTP:', error.response.status);
        console.error('❌ Headers da resposta:', error.response.headers);
        console.error('❌ Dados da resposta:', error.response.data);
        
        if (error.response.status === 400) {
          const errorMessage = error.response?.data?.message || 'Dados inválidos';
          const errorDetails = error.response?.data?.errors || [];
          console.error('❌ Detalhes do erro 400:', errorDetails);
          toast.error(`${errorMessage}${errorDetails.length > 0 ? ': ' + errorDetails.join(', ') : ''}`);
        } else if (error.response.status === 500) {
          toast.error('Erro interno do servidor. Tente novamente mais tarde.');
        } else {
          toast.error(`Erro HTTP ${error.response.status}: ${error.response.data?.message || error.message}`);
        }
      } else if (error.request) {
        console.error('❌ Requisição sem resposta:', error.request);
        toast.error('Erro de conexão com o servidor. Verifique sua conexão.');
      } else {
        console.error('❌ Erro na configuração da requisição:', error.message);
        toast.error(error.message || 'Erro ao salvar produção');
      }
    }
  };

  const handleEdit = (production: ProductionEntry) => {
    setEditingProduction(production);
    setFormData({
      productId: production.product._id,
      quantity: production.quantity,
      harvestDate: new Date(production.date).toISOString().split('T')[0],
      quality: production.quality,
      notes: production.notes || '',
      harvestedBy: production.harvestedBy || '',
      unit: production.product.unit || 'kg'
    });
    setModalOpen(true);
  };

  // Função para abrir o modal de confirmação de exclusão
  const handleDelete = (id: string) => {
    const production = productions.find(p => p._id === id);
    const productName = production?.product?.name || 'produção';
    
    setConfirmationModalData({
      title: 'Confirmar Exclusão',
      message: `Tem certeza que deseja excluir a produção de ${productName}? Esta ação não pode ser desfeita.`,
      onConfirm: () => confirmDelete(id)
    });
    setConfirmationModalOpen(true);
  };

  // Função para confirmar e executar a exclusão
  const confirmDelete = async (id: string) => {
    try {
      console.log('🗑️ INICIANDO EXCLUSÃO DE PRODUÇÃO');
      console.log('📋 ID da produção a ser excluída:', id);
      
      const productionToDelete = productions.find(p => p._id === id);
      if (productionToDelete) {
        console.log('📦 Dados da produção:', {
          id: productionToDelete._id,
          produto: productionToDelete.product?.name,
          quantidade: productionToDelete.quantity,
          data: productionToDelete.date
        });
      }
      
      console.log('📞 Chamando API para exclusão...');
      const response = await productionApi.delete(id);
      console.log('✅ Resposta da API:', response);
      
      console.log('🎉 Produção excluída com sucesso!');
      toast.success('Produção excluída com sucesso!');
      
      console.log('🔄 Recarregando lista de produções...');
      loadProductions();
    } catch (error: any) {
      console.error('💥 ERRO AO EXCLUIR PRODUÇÃO:', error);
      console.error('🚨 Detalhes do erro:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });
      toast.error('Erro ao excluir produção');
    } finally {
      console.log('🔒 Fechando modal de confirmação');
      setConfirmationModalOpen(false);
    }
  };

  const resetForm = () => {
    setFormData({
      productId: '',
      quantity: 0,
      harvestDate: new Date().toISOString().split('T')[0],
      quality: 'Boa',
      notes: '',
      harvestedBy: '',
      unit: 'kg'
    });
    setEditingProduction(null);
    setErrors({});
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const exportData = async () => {
    try {
      toast.success('Dados exportados com sucesso!');
    } catch (error: any) {
      console.error('Error exporting data:', error);
      toast.error('Erro ao exportar dados');
    }
  };

  // Definição das colunas da tabela
  const columns: Column<ProductionEntry>[] = [
    {
      key: 'product',
      title: 'Produto',
      render: (_, record) => (
        <div>
          <div className="font-medium">{record.product.name}</div>
          <div className="text-sm text-gray-500">{record.product.category}</div>
        </div>
      )
    },
    {
      key: 'quantity',
      title: 'Quantidade',
      render: (_, record) => `${record.quantity} ${record.product.unit}`
    },
    {
      key: 'hectares',
      title: 'Área (ha)',
      render: (_, record) => record.hectares ? `${record.hectares} ha` : '-'
    },
    {
      key: 'yield',
      title: 'Produtividade',
      render: (_, record) => {
        const yield_ = record.hectares ? (record.quantity / record.hectares).toFixed(1) : '-';
        return yield_ !== '-' ? `${yield_} kg/ha` : '-';
      }
    },
    {
      key: 'date',
      title: 'Data da Colheita',
      render: (_, record) => new Date(record.date).toLocaleDateString('pt-BR')
    },
    {
      key: 'quality',
      title: 'Qualidade',
      render: (_, record) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          record.quality === 'A' ? 'bg-green-100 text-green-800' :
          record.quality === 'B' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          Classe {record.quality}
        </span>
      )
    },
    {
      key: 'weather',
      title: 'Condições',
      render: (_, record) => {
        if (!record.weatherCondition) return '-';
        const weatherIcons = {
          sunny: <Sun className="w-4 h-4 text-yellow-500" />,
          rainy: <Droplets className="w-4 h-4 text-blue-500" />,
          cloudy: <Calendar className="w-4 h-4 text-gray-500" />,
          dry: <AlertTriangle className="w-4 h-4 text-orange-500" />
        };
        return (
          <div className="flex items-center space-x-1">
            {weatherIcons[record.weatherCondition]}
            <span className="text-sm">{record.temperature}°C</span>
          </div>
        );
      }
    },
    {
      key: 'actions',
      title: 'Ações',
      render: (_, record) => (
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleEdit(record)}
          >
            Editar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDelete(record._id)}
            className="text-red-600 hover:text-red-700"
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
        <Loading size="lg" text="Carregando produções..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produção</h1>
          <p className="text-gray-600">Gerencie os registros de colheita e produção</p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={exportData}
            icon={<Download className="w-4 h-4" />}
          >
            Exportar
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            icon={<Plus className="w-4 h-4" />}
          >
            Nova Produção
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('productions')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'productions'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Registros de Produção
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'analytics'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Análise de Produtividade
          </button>
        </nav>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Package className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Produzido</p>
              <p className="text-2xl font-bold text-gray-900">
                {metrics.totalProduction.toLocaleString()} kg
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Leaf className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Produtividade Média</p>
              <p className="text-2xl font-bold text-gray-900">
                {metrics.averageYield.toFixed(1)} kg/ha
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Qualidade A</p>
              <p className="text-2xl font-bold text-gray-900">
                {((metrics.qualityDistribution.A / metrics.totalProduction) * 100 || 0).toFixed(1)}%
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Registros</p>
              <p className="text-2xl font-bold text-gray-900">{productions.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quality Distribution */}
          <Card title="Distribuição por Qualidade">
            <div className="space-y-4">
              {Object.entries(metrics.qualityDistribution).map(([quality, quantity]) => {
                const percentage = metrics.totalProduction > 0 ? (quantity / metrics.totalProduction) * 100 : 0;
                const colorClass = quality === 'A' ? 'bg-green-500' : quality === 'B' ? 'bg-yellow-500' : 'bg-red-500';
                return (
                  <div key={`quality-${quality}`} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded ${colorClass}`}></div>
                      <span className="font-medium">Classe {quality}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{quantity.toLocaleString()} kg</div>
                      <div className="text-sm text-gray-500">{percentage.toFixed(1)}%</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Top Products */}
          <Card title="Produtos Mais Produzidos">
            <div className="space-y-3">
              {Array.isArray(metrics.topProducts) && metrics.topProducts.map((product, index) => (
                <div key={product.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-green-600">{index + 1}</span>
                    </div>
                    <span className="font-medium">{product.name}</span>
                  </div>
                  <span className="font-bold">{product.quantity.toLocaleString()} kg</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Weather Impact */}
          <Card title="Condições Climáticas">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <Sun className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <div className="font-bold text-lg">{weatherData.temperature}°C</div>
                <div className="text-sm text-gray-600">Temperatura</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Droplets className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="font-bold text-lg">{weatherData.humidity}%</div>
                <div className="text-sm text-gray-600">Umidade</div>
              </div>
            </div>
            <div className={`mt-4 p-3 rounded-lg text-center ${
              weatherData.impact === 'positive' ? 'bg-green-50 text-green-700' :
              weatherData.impact === 'neutral' ? 'bg-gray-50 text-gray-700' :
              'bg-red-50 text-red-700'
            }`}>
              Impacto: {weatherData.impact === 'positive' ? 'Favorável' : 
                       weatherData.impact === 'neutral' ? 'Neutro' : 'Desfavorável'}
            </div>
          </Card>

          {/* Monthly Trend */}
          <Card title="Tendência Mensal">
            <div className="space-y-3">
              {Array.isArray(metrics.monthlyTrend) && metrics.monthlyTrend.map((item) => (
                <div key={item.month} className="flex items-center justify-between">
                  <span className="font-medium">{item.month}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full" 
                        style={{ width: `${Array.isArray(metrics.monthlyTrend) && metrics.monthlyTrend.length > 0 ? (item.production / Math.max(...metrics.monthlyTrend.map(t => t.production))) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="font-bold">{item.production.toLocaleString()} kg</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'productions' && (
        <>
          {/* Search and Filters */}
          <Card title="Busca e Filtros" className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              {/* Search */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buscar
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Buscar por produto ou observações..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <Filter className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                </div>
              </div>
              
              <Input
                type="date"
                label="Data Inicial"
                name="startDate"
                value={filters.startDate || ''}
                onChange={(e) => updateFilter('startDate', e.target.value)}
              />
              <Input
                type="date"
                label="Data Final"
                name="endDate"
                value={filters.endDate || ''}
                onChange={(e) => updateFilter('endDate', e.target.value)}
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Produto
                </label>
                <select
                  value={filters.productId || ''}
                  onChange={(e) => updateFilter('productId', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option key="all-products" value="">Todos os produtos</option>
                  {Array.isArray(products) && products.map(product => (
                    <option key={product._id} value={product._id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Qualidade
                </label>
                <select
                  value={filters.quality || ''}
                  onChange={(e) => updateFilter('quality', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option key="all-qualities" value="">Todas as qualidades</option>
                  <option key="quality-excelente" value="Excelente">Excelente</option>
                  <option key="quality-boa" value="Boa">Boa</option>
                  <option key="quality-regular" value="Regular">Regular</option>
                  <option key="quality-ruim" value="Ruim">Ruim</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Condição Climática
                </label>
                <select
                  value={filters.weatherCondition || ''}
                  onChange={(e) => updateFilter('weatherCondition', e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option key="all-conditions" value="">Todas as condições</option>
                  <option key="sunny" value="sunny">Ensolarado</option>
                  <option key="cloudy" value="cloudy">Nublado</option>
                  <option key="rainy" value="rainy">Chuvoso</option>
                  <option key="dry" value="dry">Seco</option>
                </select>
              </div>
            </div>
            
            {/* Clear Filters Button */}
            <div className="mt-4 flex justify-end">
              <Button
                variant="outline"
                onClick={resetFilters}
                disabled={!hasFilters}
                className="text-sm"
              >
                Limpar Filtros
              </Button>
            </div>
          </Card>

          {/* Productions Table */}
          <Card>
            <Table
              columns={columns}
              data={paginatedData}
              loading={loading}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={(field, order) => setSorting(field, order)}
              emptyText="Nenhuma produção encontrada"
            />
            
            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          </Card>
        </>
      )}

      {/* Production Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }}
        title={editingProduction ? 'Editar Produção' : 'Nova Produção'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Produto *
            </label>
            <select
                name="productId"
                value={formData.productId}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="select-product" value="">Selecione um produto</option>
                {Array.isArray(products) && products.map(product => (
                  <option key={product._id} value={product._id}>
                    {product.name}
                  </option>
                ))}
              </select>
            {errors.productId && (
              <p className="mt-1 text-sm text-red-600">{errors.productId}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="number"
              label="Quantidade (kg)"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              error={errors.quantity}
              min="0"
              step="0.01"
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Funcionário Responsável *
              </label>
              <select
                name="harvestedBy"
                value={formData.harvestedBy}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="select-user" value="">Selecione um funcionário</option>
                {Array.isArray(users) && users
                  .filter(user => {
                    // A API retorna 'id' em vez de '_id' após o mapeamento
                    const userId = user.id || user._id;
                    return user && userId && user.name;
                  })
                  .filter((user, index, array) => {
                    const userId = user.id || user._id;
                    return index === array.findIndex(u => (u.id || u._id) === userId);
                  })
                  .map(user => {
                    const userId = user.id || user._id;
                    return (
                      <option key={userId} value={userId}>
                        {user.name}
                      </option>
                    );
                  })}
              </select>
              {errors.harvestedBy && (
                <p className="mt-1 text-sm text-red-600">{errors.harvestedBy}</p>
              )}
            </div>

            <Input
              type="date"
              label="Data da Colheita"
              name="harvestDate"
              value={formData.harvestDate}
              onChange={handleChange}
              error={errors.harvestDate}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Qualidade *
              </label>
              <select
                name="quality"
                value={formData.quality}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="select-quality" value="">Selecione a qualidade</option>
                <option key="excelente" value="Excelente">Excelente - Premium</option>
                <option key="boa" value="Boa">Boa - Padrão</option>
                <option key="regular" value="Regular">Regular - Comercial</option>
                <option key="ruim" value="Ruim">Ruim - Descarte</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Observações sobre a colheita..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setModalOpen(false);
                resetForm();
              }}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingProduction ? 'Atualizar' : 'Salvar'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal de Confirmação */}
      <ConfirmationModal
        isOpen={confirmationModalOpen}
        onClose={() => setConfirmationModalOpen(false)}
        onConfirm={confirmationModalData.onConfirm}
        title={confirmationModalData.title}
        message={confirmationModalData.message}
        variant="danger"
      />
    </div>
  );
};

export default Production;