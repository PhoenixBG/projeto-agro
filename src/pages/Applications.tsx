import React, { useState, useEffect } from 'react';
import { ChevronDown, Plus, Search, Edit, Trash2, Filter, Download, Upload, AlertTriangle, CheckCircle, XCircle, Calendar, Package, Beaker, Shield, Leaf, Factory, FileText, Clock, DollarSign, Truck, AlertCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { ProductFormModal } from '../components/ProductFormModal';
import CalendarWidget from '../components/CalendarWidget';
import ApplicationScheduleModal from '../components/ApplicationScheduleModal';
import RecipeCreateModal from '../components/RecipeCreateModal';

/**
 * Interface para definir a estrutura de um produto químico
 * Inclui todos os campos necessários para o gerenciamento completo de defensivos e fertilizantes
 */
interface ChemicalProduct {
  _id: string;
  name: string;
  type: 'Defensivo' | 'Fertilizante';
  activeIngredient: string;
  concentration: string;
  manufacturer: string;
  registrationNumber: string;
  toxicityClass: string;
  environmentalClass: string;
  unit: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  cost: number;
  expirationDate: string;
  batchNumber: string;
  storageConditions: string;
  safetyInstructions: string;
  applicationInstructions: string;
  carencyPeriod: number;
  supplier: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Componente principal para gerenciamento de aplicações químicas
 * Fornece interface completa para CRUD de produtos químicos com validações robustas
 */
function Applications() {
  // Estados principais para gerenciamento de dados
  const [activeTab, setActiveTab] = useState('produtos');
  const [chemicalProducts, setChemicalProducts] = useState<ChemicalProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'Defensivo' | 'Fertilizante'>('all');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ChemicalProduct | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<ChemicalProduct | null>(null);
  
  // Estados para o calendário e agendamento
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(null);
  const [calendarKey, setCalendarKey] = useState(0);
  
  // Estado para o modal de receita
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'expirationDate' | 'currentStock'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  /**
   * Carrega a lista de produtos químicos do servidor
   * Inclui tratamento de erros e estados de loading
   */
  const loadChemicalProducts = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Usar 'authToken' que é o nome correto usado pelo AuthContext
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Token de autenticação não encontrado. Faça login novamente.');
      }
      
      const response = await fetch('http://localhost:5001/api/chemical-products', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Sessão expirada. Faça login novamente.');
        }
        throw new Error('Erro ao carregar produtos químicos');
      }

      const result = await response.json();
      // A API retorna {success: true, data: [...]} - acessar o campo data
      const products = result.data || [];
      setChemicalProducts(Array.isArray(products) ? products : []);
    } catch (error: any) {
      console.error('Erro ao carregar produtos:', error);
      setError(error.message || 'Erro inesperado ao carregar produtos');
      toast.error(error.message || 'Erro ao carregar produtos químicos');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Carrega os dados iniciais quando o componente é montado
   */
  useEffect(() => {
    loadChemicalProducts();
  }, []);

  /**
   * Filtra e ordena os produtos com base nos critérios selecionados
   * Aplica busca por texto, filtro por tipo e ordenação
   */
  const filteredAndSortedProducts = React.useMemo(() => {
    // Garantir que chemicalProducts seja sempre um array antes de aplicar filter
    const productsArray = Array.isArray(chemicalProducts) ? chemicalProducts : [];
    let filtered = productsArray.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.activeIngredient.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.manufacturer.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || product.type === filterType;
      return matchesSearch && matchesType;
    });

    // Aplicar ordenação
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'expirationDate':
          aValue = new Date(a.expirationDate);
          bValue = new Date(b.expirationDate);
          break;
        case 'currentStock':
          aValue = a.currentStock;
          bValue = b.currentStock;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [chemicalProducts, searchTerm, filterType, sortBy, sortOrder]);

  /**
   * Determina o status do estoque baseado nos níveis mínimo e máximo
   * @param {ChemicalProduct} product - Produto para análise
   * @returns {Object} Status com cor e texto
   */
  const getStockStatus = (product: ChemicalProduct) => {
    if (product.currentStock <= 0) {
      return { color: 'text-red-600', bg: 'bg-red-100', text: 'Sem Estoque', icon: XCircle };
    } else if (product.currentStock <= product.minStock) {
      return { color: 'text-yellow-600', bg: 'bg-yellow-100', text: 'Estoque Baixo', icon: AlertTriangle };
    } else if (product.currentStock >= product.maxStock) {
      return { color: 'text-blue-600', bg: 'bg-blue-100', text: 'Estoque Alto', icon: Package };
    } else {
      return { color: 'text-green-600', bg: 'bg-green-100', text: 'Normal', icon: CheckCircle };
    }
  };

  /**
   * Verifica se o produto está próximo do vencimento (30 dias)
   * @param {string} expirationDate - Data de vencimento
   * @returns {boolean} True se próximo do vencimento
   */
  const isNearExpiration = (expirationDate: string): boolean => {
    const expDate = new Date(expirationDate);
    const today = new Date();
    const diffTime = expDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  };

  /**
   * Verifica se o produto está vencido
   * @param {string} expirationDate - Data de vencimento
   * @returns {boolean} True se vencido
   */
  const isExpired = (expirationDate: string): boolean => {
    const expDate = new Date(expirationDate);
    const today = new Date();
    return expDate < today;
  };

  /**
   * Abre o modal para edição de produto
   * @param {ChemicalProduct} product - Produto a ser editado
   */
  const handleEditProduct = (product: ChemicalProduct) => {
    setEditingProduct(product);
    setShowProductModal(true);
  };

  /**
   * Abre o modal para criação de novo produto
   */
  const handleNewProduct = () => {
    setEditingProduct(null);
    setShowProductModal(true);
  };

  /**
   * Confirma e executa a exclusão de um produto
   * @param {ChemicalProduct} product - Produto a ser excluído
   */
  const handleDeleteProduct = async (product: ChemicalProduct) => {
    console.log('🗑️ Applications.tsx: Iniciando exclusão de produto químico');
    console.log('📦 Applications.tsx: Dados do produto a ser excluído:', {
      id: product._id,
      nome: product.name,
      tipo: product.type,
      principioAtivo: product.activeIngredient,
      fabricante: product.manufacturer
    });
    
    try {
      // Usar 'authToken' que é o nome correto usado pelo AuthContext
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.log('🚨 Applications.tsx: Token de autenticação não encontrado');
        throw new Error('Token de autenticação não encontrado. Faça login novamente.');
      }
      
      console.log('📞 Applications.tsx: Fazendo chamada para API de exclusão');
      console.log('🔗 Applications.tsx: URL da API:', `http://localhost:5001/api/chemical-products/${product._id}`);
      
      const response = await fetch(`http://localhost:5001/api/chemical-products/${product._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('📡 Applications.tsx: Resposta da API recebida:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
        console.log('❌ Applications.tsx: Erro na resposta da API');
        throw new Error('Erro ao excluir produto');
      }

      console.log('✅ Applications.tsx: Produto excluído com sucesso na API');
      console.log('🔄 Applications.tsx: Recarregando lista de produtos químicos');
      await loadChemicalProducts();
      
      console.log('🎉 Applications.tsx: Exibindo toast de sucesso');
      toast.success('Produto excluído com sucesso!');
      
      console.log('🔒 Applications.tsx: Fechando modal de confirmação');
      setShowDeleteModal(false);
      setProductToDelete(null);
      
      console.log('✨ Applications.tsx: Exclusão de produto concluída com sucesso');
    } catch (error: any) {
      console.log('💥 Applications.tsx: Erro durante exclusão do produto:', {
        message: error.message,
        stack: error.stack,
        productId: product._id,
        productName: product.name
      });
      console.error('Erro ao excluir produto:', error);
      toast.error(error.message || 'Erro ao excluir produto');
    }
  };

  /**
   * Abre o modal de confirmação para exclusão
   * @param {ChemicalProduct} product - Produto a ser excluído
   */
  const confirmDelete = (product: ChemicalProduct) => {
    console.log('🔍 Applications.tsx: Iniciando confirmação de exclusão');
    console.log('📋 Applications.tsx: Produto selecionado para exclusão:', {
      id: product._id,
      nome: product.name,
      tipo: product.type,
      principioAtivo: product.activeIngredient,
      fabricante: product.manufacturer,
      estoque: product.currentStock,
      validade: product.expirationDate
    });
    
    console.log('🔓 Applications.tsx: Abrindo modal de confirmação de exclusão');
    setProductToDelete(product);
    setShowDeleteModal(true);
    
    console.log('✅ Applications.tsx: Modal de confirmação aberto com sucesso');
  };

  /**
   * Exporta os dados dos produtos para CSV
   */
  const exportToCSV = () => {
    const headers = [
      'Nome', 'Tipo', 'Princípio Ativo', 'Concentração', 'Fabricante',
      'Registro MAPA', 'Classe Toxicológica', 'Classe Ambiental', 'Unidade',
      'Estoque Atual', 'Estoque Mínimo', 'Estoque Máximo', 'Custo',
      'Data de Validade', 'Lote', 'Fornecedor'
    ];

    const csvContent = [
      headers.join(','),
      ...filteredAndSortedProducts.map(product => [
        `"${product.name}"`,
        `"${product.type}"`,
        `"${product.activeIngredient}"`,
        `"${product.concentration}"`,
        `"${product.manufacturer}"`,
        `"${product.registrationNumber}"`,
        `"${product.toxicityClass}"`,
        `"${product.environmentalClass}"`,
        `"${product.unit}"`,
        product.currentStock,
        product.minStock,
        product.maxStock,
        product.cost,
        `"${product.expirationDate}"`,
        `"${product.batchNumber}"`,
        `"${product.supplier}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `produtos_quimicos_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Dados exportados com sucesso!');
  };



  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Aplicações Químicas</h1>
              <p className="text-gray-600">Gerencie produtos químicos, defensivos e fertilizantes</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={exportToCSV}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>Exportar</span>
              </button>
              <button
                onClick={handleNewProduct}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Novo Produto</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('produtos')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'produtos'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Beaker className="h-4 w-4" />
                <span>Produtos</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('aplicacoes')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'aplicacoes'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>Aplicações</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('relatorios')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'relatorios'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4" />
                <span>Relatórios</span>
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'produtos' && (
          <div className="space-y-6">
            {/* Filters and Search */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <input
                      type="text"
                      placeholder="Buscar por nome, princípio ativo ou fabricante..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value as 'all' | 'Defensivo' | 'Fertilizante')}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option key="all-types" value="all">Todos os Tipos</option>
                    <option key="defensivo-type" value="Defensivo">Defensivos</option>
                    <option key="fertilizante-type" value="Fertilizante">Fertilizantes</option>
                  </select>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'name' | 'expirationDate' | 'currentStock')}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option key="sort-name" value="name">Ordenar por Nome</option>
                    <option key="sort-expiration" value="expirationDate">Ordenar por Validade</option>
                    <option key="sort-stock" value="currentStock">Ordenar por Estoque</option>
                  </select>
                  <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </button>
                </div>
              </div>
            </div>

            {/* Products List */}
            {loading ? (
              <div className="bg-white rounded-lg shadow-sm p-8">
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-gray-600">Carregando produtos...</span>
                </div>
              </div>
            ) : error ? (
              <div className="bg-white rounded-lg shadow-sm p-8">
                <div className="text-center">
                  <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Erro ao carregar produtos</h3>
                  <p className="text-gray-600 mb-4">{error}</p>
                  <button
                    onClick={loadChemicalProducts}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Tentar Novamente
                  </button>
                </div>
              </div>
            ) : filteredAndSortedProducts.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-8">
                <div className="text-center">
                  <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum produto encontrado</h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || filterType !== 'all'
                      ? 'Tente ajustar os filtros de busca'
                      : 'Comece adicionando seu primeiro produto químico'}
                  </p>
                  <button
                    onClick={handleNewProduct}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Adicionar Produto
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Produto
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tipo
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Estoque
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Validade
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ações
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredAndSortedProducts.map((product) => {
                        const stockStatus = getStockStatus(product);
                        const nearExpiration = isNearExpiration(product.expirationDate);
                        const expired = isExpired(product.expirationDate);
                        const StatusIcon = stockStatus.icon;

                        return (
                          <tr key={product._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                <div className="text-sm text-gray-500">
                                  {product.activeIngredient} - {product.concentration}
                                </div>
                                <div className="text-xs text-gray-400">{product.manufacturer}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                product.type === 'Defensivo' 
                                  ? 'bg-red-100 text-red-800' 
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {product.type === 'Defensivo' ? <Shield className="h-3 w-3 mr-1" /> : <Leaf className="h-3 w-3 mr-1" />}
                                {product.type}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {product.currentStock} {product.unit}
                              </div>
                              <div className="text-xs text-gray-500">
                                Min: {product.minStock} | Max: {product.maxStock}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className={`text-sm ${
                                expired ? 'text-red-600 font-medium' :
                                nearExpiration ? 'text-yellow-600 font-medium' :
                                'text-gray-900'
                              }`}>
                                {new Date(product.expirationDate).toLocaleDateString('pt-BR')}
                              </div>
                              {(expired || nearExpiration) && (
                                <div className="flex items-center mt-1">
                                  <AlertTriangle className="h-3 w-3 text-yellow-500 mr-1" />
                                  <span className="text-xs text-yellow-600">
                                    {expired ? 'Vencido' : 'Próximo ao vencimento'}
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.bg} ${stockStatus.color}`}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {stockStatus.text}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end space-x-2">
                                <button
                                  onClick={() => handleEditProduct(product)}
                                  className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                                  title="Editar produto"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => confirmDelete(product)}
                                  className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                                  title="Excluir produto"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'aplicacoes' && (
          <div className="space-y-6">
            {console.log('🔍 TESTE: Aba aplicações está ativa!')}
            {/* Cabeçalho da aba de aplicações */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-medium text-gray-900">Calendário de Aplicações</h3>
                  <p className="text-gray-600 mt-1">Visualize e agende aplicações de receitas agronômicas</p>
                </div>
                <button
                  onClick={() => {
                    console.log('🔥 TESTE: Botão Agendar Aplicação clicado!');
                    setSelectedCalendarDate(new Date());
                    setShowScheduleModal(true);
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  Agendar Aplicação
                </button>
                

              </div>
            </div>

            {/* Widget do Calendário */}
            <CalendarWidget 
              key={calendarKey}
              className="" 
            />
          </div>
        )}

        {activeTab === 'relatorios' && (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Relatórios</h3>
              <p className="text-gray-600">Funcionalidade em desenvolvimento</p>
            </div>
          </div>
        )}
      </div>

      {/* Product Modal */}
      <ProductFormModal 
        showProductModal={showProductModal}
        editingProduct={editingProduct}
        setShowProductModal={setShowProductModal}
        setEditingProduct={setEditingProduct}
        loadChemicalProducts={loadChemicalProducts}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteModal && productToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
              <h3 className="text-lg font-medium text-gray-900">Confirmar Exclusão</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Tem certeza que deseja excluir o produto <strong>{productToDelete.name}</strong>?
              Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setProductToDelete(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDeleteProduct(productToDelete)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Application Schedule Modal */}
      {showScheduleModal && (
        <ApplicationScheduleModal
          isOpen={showScheduleModal}
          onClose={() => {
            setShowScheduleModal(false);
            setSelectedCalendarDate(null);
          }}
          selectedDate={selectedCalendarDate}
          onSuccess={() => {
            // Atualizar o calendário após agendar uma aplicação
            setCalendarKey(prev => prev + 1);
            toast.success('Aplicação agendada com sucesso!');
          }}
        />
      )}

      {/* Recipe Create Modal */}
      {showRecipeModal && (
        <RecipeCreateModal
          isOpen={showRecipeModal}
          onClose={() => setShowRecipeModal(false)}
          onRecipeCreated={() => {
            setShowRecipeModal(false);
            toast.success('Receita criada com sucesso!');
          }}
        />
      )}
    </div>
  );
}

export default Applications;