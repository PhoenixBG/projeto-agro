import React, { useState, useEffect } from 'react';
import { Plus, Package, Edit, Trash2, Search, Filter, Download, AlertTriangle } from 'lucide-react';
import { Card, Button, Table, Modal, Input, Loading } from '../components/UI';
import { ConfirmationModal } from '../components/UI/ConfirmationModal';
import Pagination from '../components/UI/Pagination';
import { Column } from '../components/UI/Table';
import { Product } from '../types';
import { productsApi } from '../services/api';
import { usePagination } from '../hooks/usePagination';
import { toast } from 'sonner';

/**
 * Products Page Component
 * 
 * This component manages the complete CRUD operations for products in the organic raspberry farm system.
 * It provides functionality to:
 * - List all products with search and filtering capabilities
 * - Create new products with validation
 * - Edit existing products
 * - Delete products with confirmation
 * - Export product data
 * - Monitor stock levels and alerts
 * 
 * The component integrates with the backend API and provides a responsive interface
 * for managing the product catalog including organic raspberries and processed goods.
 */

interface ProductFormData {
  name: string;
  description: string;
  type: 'framboesa' | 'insumo' | 'embalagem' | 'outros';
  category: string;
  unit: string;
  price: number;
  currentStock: number;
  minStock: number;
  maxStock?: number;
  cost: number;
  location?: string;
  supplier: string;
  expirationDate?: Date;
  sku: string;
  barcode: string;
  harvestDate?: string;
  expiryDate?: string;
  organicCertified: boolean;
  qualityGrade: 'A' | 'B' | 'C';
  storageConditions: string;
  notes: string;
}

const Products: React.FC = () => {
  // State management for products data and UI controls
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    type: 'framboesa',
    category: 'framboesas',
    unit: 'kg',
    price: 0,
    currentStock: 0,
    minStock: 10,
    maxStock: 100,
    cost: 0,
    location: '',
    supplier: '',
    sku: '',
    barcode: '',
    harvestDate: '',
    expiryDate: '',
    organicCertified: true,
    qualityGrade: 'A',
    storageConditions: 'Refrigerado 2-4°C',
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Estados para o modal de confirmação
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationModalData, setConfirmationModalData] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ title: '', message: '', onConfirm: () => {} });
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
    updateFilter,
    resetFilters,
    hasFilters,
    isEmpty,
    isFiltered
  } = usePagination({
    data: products,
    initialItemsPerPage: 10,
    searchFields: ['name', 'description', 'sku', 'supplier'],
    filterFn: (product, filters) => {
      if (filters.category && product.category !== filters.category) return false;
      if (filters.qualityGrade && product.qualityGrade !== filters.qualityGrade) return false;
      if (filters.stockStatus) {
        if (filters.stockStatus === 'low' && (product.currentStock || product.stock || 0) > (product.minStock || 0)) return false;
    if (filters.stockStatus === 'out' && (product.currentStock || product.stock || 0) > 0) return false;
    if (filters.stockStatus === 'normal' && ((product.currentStock || product.stock || 0) <= (product.minStock || 0) || (product.currentStock || product.stock || 0) === 0)) return false;
      }
      return true;
    }
  });

  // Product categories specific to organic raspberry farming
  const categories = [
    'framboesas',
    'processados',
    'congelados',
    'geleias',
    'sucos',
    'mudas',
    'sementes',
    'insumos'
  ];

  // Quality grades for organic products
  const qualityGrades = [
    { value: 'A', label: 'Premium - Exportação' },
    { value: 'B', label: 'Standard - Mercado Nacional' },
    { value: 'C', label: 'Industrial - Processamento' }
  ];

  // Load products data on component mount
  useEffect(() => {
    loadProducts();
  }, []);

  /**
   * Loads products from the API
   * Handles loading state and error management
   */
  const loadProducts = async () => {
    try {
      setLoading(true);
      
      const response = await productsApi.getAll();
      
      if (response.success && response.data) {
        if (response.data.items) {
          // Paginated response
          setProducts(response.data.items);
        } else {
          // Direct array response (fallback)
          setProducts(response.data);
        }
      } else {
        throw new Error('Failed to load products');
      }
    } catch (error: any) {
      console.error('Error loading products:', error);
      toast.error('Erro ao carregar produtos');
      // Fallback to mock data for demonstration
      const mockProducts = getMockProducts();
      setProducts(mockProducts);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Mock data for demonstration purposes
   * Represents typical organic raspberry farm products
   */
  const getMockProducts = (): Product[] => [
    {
      _id: '1',
      name: 'Framboesas Orgânicas Premium',
      description: 'Framboesas frescas orgânicas certificadas, qualidade premium para exportação',
      category: 'framboesas',
      unit: 'kg',
      price: 45.00,
      currentStock: 125,
      minStock: 50,
      sku: 'FRAM-PREM-001',
      barcode: '7891234567890',
      supplier: 'Produção Própria',
      harvestDate: '2024-01-15',
      expiryDate: '2024-01-22',
      organicCertified: true,
      qualityGrade: 'A',
      storageConditions: 'Refrigerado 2-4°C',
      notes: 'Colheita matinal, embalagem imediata'
    },
    {
      _id: '2',
      name: 'Framboesas Orgânicas Standard',
      description: 'Framboesas frescas orgânicas para mercado nacional',
      category: 'framboesas',
      unit: 'kg',
      price: 32.00,
      currentStock: 89,
      minStock: 40,
      sku: 'FRAM-STD-001',
      barcode: '7891234567891',
      supplier: 'Produção Própria',
      harvestDate: '2024-01-15',
      expiryDate: '2024-01-20',
      organicCertified: true,
      qualityGrade: 'B',
      storageConditions: 'Refrigerado 2-4°C',
      notes: 'Ideal para consumo direto'
    },
    {
      _id: '3',
      name: 'Geleia de Framboesa Orgânica',
      description: 'Geleia artesanal de framboesa orgânica, sem conservantes',
      category: 'processados',
      unit: 'pote 300g',
      price: 18.50,
      currentStock: 45,
      minStock: 20,
      sku: 'GEL-FRAM-300',
      barcode: '7891234567892',
      supplier: 'Processamento Próprio',
      expiryDate: '2024-12-15',
      organicCertified: true,
      qualityGrade: 'A',
      storageConditions: 'Ambiente seco, até 25°C',
      notes: 'Receita tradicional familiar'
    },
    {
      _id: '4',
      name: 'Framboesas Congeladas IQF',
      description: 'Framboesas congeladas individualmente (IQF) para indústria',
      category: 'congelados',
      unit: 'kg',
      price: 28.00,
      currentStock: 15,
      minStock: 25,
      sku: 'FRAM-IQF-001',
      barcode: '7891234567893',
      supplier: 'Produção Própria',
      harvestDate: '2024-01-10',
      expiryDate: '2025-01-10',
      organicCertified: true,
      qualityGrade: 'B',
      storageConditions: 'Congelado -18°C',
      notes: 'Processamento IQF certificado'
    },
    {
      _id: '5',
      name: 'Mudas de Framboesa Heritage',
      description: 'Mudas certificadas da variedade Heritage, produção contínua',
      category: 'mudas',
      unit: 'unidade',
      price: 12.00,
      currentStock: 8,
      minStock: 15,
      sku: 'MUD-HER-001',
      barcode: '7891234567894',
      supplier: 'Viveiro Parceiro',
      organicCertified: true,
      qualityGrade: 'A',
      storageConditions: 'Sombreado, irrigação constante',
      notes: 'Variedade resistente, alta produtividade'
    }
  ];

  /**
   * Validates form data before submission
   * Checks required fields and business rules
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required field validations
    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }
    if (!formData.category) {
      newErrors.category = 'Categoria é obrigatória';
    }
    if (!formData.unit.trim()) {
      newErrors.unit = 'Unidade é obrigatória';
    }
    if (!formData.sku.trim()) {
      newErrors.sku = 'SKU é obrigatório';
    }

    // Numeric validations
    if (formData.price < 0) {
      newErrors.price = 'Preço deve ser maior ou igual a zero';
    }
    if (formData.cost < 0) {
      newErrors.cost = 'Custo deve ser maior ou igual a zero';
    }
    if (formData.currentStock < 0) {
      newErrors.currentStock = 'Estoque deve ser maior ou igual a zero';
    }
    if (formData.minStock < 0) {
      newErrors.minStock = 'Estoque mínimo deve ser maior ou igual a zero';
    }
    if (formData.maxStock && formData.maxStock < formData.minStock) {
      newErrors.maxStock = 'Estoque máximo deve ser maior que o mínimo';
    }

    // Date validations for perishable products
    if (formData.harvestDate && formData.expiryDate) {
      const harvestDate = new Date(formData.harvestDate);
      const expiryDate = new Date(formData.expiryDate);
      if (expiryDate <= harvestDate) {
        newErrors.expiryDate = 'Data de validade deve ser posterior à colheita';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handles form submission for creating or updating products
   * Validates data and calls appropriate API endpoint
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🚀 Products.tsx: Iniciando handleSubmit');
    console.log('📦 Products.tsx: editingProduct atual:', editingProduct);
    console.log('📋 Products.tsx: formData atual:', formData);
    
    if (!validateForm()) {
      console.log('❌ Products.tsx: Validação do formulário falhou');
      return;
    }

    console.log('✅ Products.tsx: Validação do formulário passou');

    try {
      // Mapear dados do formulário para o formato esperado pelo backend
      const productData = {
        ...formData,
        // Converter datas se necessário
        expirationDate: formData.expiryDate ? new Date(formData.expiryDate) : undefined,
        harvestDate: formData.harvestDate || undefined,
        expiryDate: formData.expiryDate || undefined
      };
      
      console.log('📞 Products.tsx: Enviando dados do produto:', productData);
      
      let response;
      if (editingProduct) {
        console.log('✏️ Products.tsx: Atualizando produto existente - ID:', editingProduct._id);
        response = await productsApi.update(editingProduct._id, productData);
        console.log('📡 Products.tsx: Resposta da API (update):', response);
        if (response.success) {
          console.log('🎉 Products.tsx: Produto atualizado com sucesso!');
          toast.success('Produto atualizado com sucesso!');
        } else {
          console.log('💥 Products.tsx: Erro na resposta da API:', response.message);
          throw new Error(response.message || 'Erro ao atualizar produto');
        }
      } else {
        console.log('➕ Products.tsx: Criando novo produto');
        response = await productsApi.create(productData);
        console.log('📡 Products.tsx: Resposta da API (create):', response);
        if (response.success) {
          console.log('🎉 Products.tsx: Produto criado com sucesso!');
          toast.success('Produto criado com sucesso!');
        } else {
          console.log('💥 Products.tsx: Erro na resposta da API:', response.message);
          throw new Error(response.message || 'Erro ao criar produto');
        }
      }
      
      console.log('🔄 Products.tsx: Fechando modal e recarregando lista de produtos');
      setModalOpen(false);
      resetForm();
      loadProducts();
    } catch (error: any) {
      console.error('🚨 Products.tsx: Erro ao salvar produto:', error);
      toast.error(error.message || 'Erro ao salvar produto');
    }
  };

  /**
   * Prepares form for editing an existing product
   * Populates form fields with current product data
   */
  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      type: product.type,
      category: product.category || '',
      unit: product.unit,
      price: product.price,
      currentStock: product.currentStock || product.stock || 0, // Compatibilidade com ambos os campos
      minStock: product.minStock || 0,
      maxStock: product.maxStock || undefined,
      cost: product.cost || 0,
      location: product.location || '',
      supplier: product.supplier || '',
      sku: product.sku || '',
      barcode: product.barcode || '',
      harvestDate: product.harvestDate ? new Date(product.harvestDate).toISOString().split('T')[0] : '',
      expiryDate: product.expiryDate ? new Date(product.expiryDate).toISOString().split('T')[0] : '',
      organicCertified: product.organicCertified || false,
      qualityGrade: product.qualityGrade || 'A',
      storageConditions: product.storageConditions || '',
      notes: product.notes || ''
    });
    setModalOpen(true);
  };

  /**
   * Função para abrir o modal de confirmação de exclusão
   * Configura os dados do modal e o abre
   */
  const handleDelete = (id: string) => {
    const product = products.find(p => p._id === id);
    const productName = product?.name || 'produto';
    
    setConfirmationModalData({
      title: 'Confirmar Exclusão',
      message: `Tem certeza que deseja excluir o produto "${productName}"? Esta ação não pode ser desfeita.`,
      onConfirm: () => confirmDelete(id)
    });
    setConfirmationModalOpen(true);
  };

  /**
   * Função para confirmar e executar a exclusão do produto
   * Remove produto do banco de dados e atualiza a UI
   */
  const confirmDelete = async (id: string) => {
    console.log('🗑️ Products.tsx: Iniciando confirmDelete');
    console.log('📦 Products.tsx: ID do produto a ser excluído:', id);
    
    const product = products.find(p => p._id === id);
    console.log('📋 Products.tsx: Dados do produto encontrado:', product);
    
    try {
      console.log('📞 Products.tsx: Chamando API para excluir produto');
      const response = await productsApi.delete(id);
      console.log('📡 Products.tsx: Resposta da API (delete):', response);
      
      if (response.success) {
        console.log('🎉 Products.tsx: Produto excluído com sucesso!');
        toast.success('Produto excluído com sucesso!');
        console.log('🔄 Products.tsx: Recarregando lista de produtos');
        loadProducts();
      } else {
        console.log('💥 Products.tsx: Erro na resposta da API:', response.message);
        throw new Error(response.message || 'Erro ao excluir produto');
      }
    } catch (error: any) {
      console.error('🚨 Products.tsx: Erro ao excluir produto:', error);
      toast.error(error.message || 'Erro ao excluir produto');
    } finally {
      console.log('🔄 Products.tsx: Fechando modal de confirmação');
      setConfirmationModalOpen(false);
    }
  };

  /**
   * Resets form to initial state
   * Clears all form fields and error messages
   */
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'framboesa',
      category: 'framboesas',
      unit: 'kg',
      price: 0,
      currentStock: 0,
      minStock: 10,
      maxStock: 100,
      cost: 0,
      location: '',
      supplier: '',
      sku: '',
      barcode: '',
      harvestDate: '',
      expiryDate: '',
      organicCertified: true,
      qualityGrade: 'A',
      storageConditions: 'Refrigerado 2-4°C',
      notes: ''
    });
    setEditingProduct(null);
    setErrors({});
  };

  /**
   * Handles form field changes
   * Updates form data and clears related errors
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
              type === 'number' ? parseFloat(value) || 0 : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  /**
   * Product management functions
   */

  /**
   * Exports product data to CSV format
   * Generates downloadable file with current product list
   */
  const exportData = async () => {
    try {
      const csvContent = generateCSV(filteredProducts);
      downloadCSV(csvContent, 'produtos.csv');
      toast.success('Dados exportados com sucesso!');
    } catch (error: any) {
      console.error('Error exporting data:', error);
      toast.error('Erro ao exportar dados');
    }
  };

  /**
   * Generates CSV content from products array
   */
  const generateCSV = (products: Product[]): string => {
    const headers = ['Nome', 'Categoria', 'SKU', 'Preço', 'Estoque', 'Estoque Mín.', 'Qualidade', 'Certificado'];
    
    if (!Array.isArray(products) || products.length === 0) {
      return headers.join(',');
    }
    
    const rows = products.map(product => [
      product.name,
      product.category,
      product.sku || '',
      product.price.toFixed(2),
      (product.currentStock || product.stock || 0).toString(),
      (product.minStock || 0).toString(),
      product.qualityGrade || '',
      product.organicCertified ? 'Sim' : 'Não'
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  /**
   * Downloads CSV content as file
   */
  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate statistics for current page
  const lowStockProducts = Array.isArray(products) ? products.filter(p => (p.currentStock || p.stock || 0) <= (p.minStock || 0)).length : 0;
  const outOfStockProducts = Array.isArray(products) ? products.filter(p => (p.currentStock || p.stock || 0) === 0).length : 0;
  const totalValue = Array.isArray(products) ? products.reduce((sum, p) => sum + ((p.currentStock || p.stock || 0) * p.price), 0) : 0;

  // Calculate total pages (handled by usePagination hook)

  // Table columns configuration
  const columns: Column<Product>[] = [
    {
      key: 'name',
      title: 'Produto',
      dataIndex: 'name',
      sortable: true,
      render: (_, record) => (
        <div>
          <div className="font-medium text-gray-900">{record.name}</div>
          <div className="text-sm text-gray-500">{record.sku}</div>
        </div>
      )
    },
    {
      key: 'category',
      title: 'Categoria',
      dataIndex: 'category',
      render: (_, record) => (
        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
          {record.category}
        </span>
      )
    },
    {
      key: 'price',
      title: 'Preço',
      dataIndex: 'price',
      sortable: true,
      render: (_, record) => `R$ ${record.price.toFixed(2)}`
    },
    {
      key: 'currentStock',
      title: 'Estoque',
      dataIndex: 'currentStock',
      sortable: true,
      render: (_, record) => {
        const currentStock = record.currentStock || record.stock || 0;
        const isLow = currentStock <= (record.minStock || 0);
        const isOut = currentStock === 0;
        return (
          <div className="flex items-center space-x-2">
            <span className={`font-medium ${
              isOut ? 'text-red-600' : isLow ? 'text-yellow-600' : 'text-green-600'
            }`}>
              {currentStock} {record.unit}
            </span>
            {isLow && (
              <AlertTriangle className="w-4 h-4 text-yellow-500" title="Estoque baixo" />
            )}
          </div>
        );
      }
    },
    {
      key: 'quality',
      title: 'Qualidade',
      dataIndex: 'qualityGrade',
      render: (_, record) => {
        const qualityColors = {
          A: 'bg-green-100 text-green-800',
          B: 'bg-yellow-100 text-yellow-800',
          C: 'bg-orange-100 text-orange-800'
        };
        return (
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
            qualityColors[record.qualityGrade as keyof typeof qualityColors] || 'bg-gray-100 text-gray-800'
          }`}>
            Classe {record.qualityGrade}
          </span>
        );
      }
    },
    {
      key: 'certified',
      title: 'Orgânico',
      dataIndex: 'organicCertified',
      render: (_, record) => (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
          record.organicCertified 
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {record.organicCertified ? 'Certificado' : 'Convencional'}
        </span>
      )
    },
    {
      key: 'actions',
      title: 'Ações',
      render: (_, record) => (
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(record)}
            icon={<Edit className="w-4 h-4" />}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(record._id)}
            icon={<Trash2 className="w-4 h-4" />}
            className="text-red-600 hover:text-red-700"
          />
        </div>
      )
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Carregando produtos..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-600">Gerencie o catálogo de produtos orgânicos</p>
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
            Novo Produto
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}*/
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Package className="w-8 h-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total de Produtos</p>
              <p className="text-2xl font-bold text-gray-900">{totalItems}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="w-8 h-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Estoque Baixo</p>
              <p className="text-2xl font-bold text-yellow-600">{lowStockProducts}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Sem Estoque</p>
              <p className="text-2xl font-bold text-red-600">{outOfStockProducts}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Package className="w-8 h-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Valor Total</p>
              <p className="text-2xl font-bold text-green-600">R$ {totalValue.toFixed(2)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar produtos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
          
          <select
            value={filters.category || ''}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option key="all-categories" value="">Todas as categorias</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>

          <div className="text-sm text-gray-500">
            Filtros adicionais podem ser adicionados aqui
          </div>

          <select
            value={filters.stockStatus || ''}
            onChange={(e) => updateFilter('stockStatus', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option key="all-stock" value="">Todos os estoques</option>
            <option key="normal-stock" value="normal">Estoque normal</option>
            <option key="low-stock" value="low">Estoque baixo</option>
            <option key="out-stock" value="out">Sem estoque</option>
          </select>
        </div>
        
        <div className="flex justify-between items-center mt-4">
          <Button
            variant="outline"
            onClick={resetFilters}
            className="text-sm"
            disabled={!hasFilters}
          >
            Limpar Filtros
          </Button>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e) => setSorting(e.target.value, sortOrder)}
              className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option key="sort-name" value="name">Nome</option>
              <option key="sort-price" value="price">Preço</option>
              <option key="sort-stock" value="currentStock">Estoque</option>
              <option key="sort-created" value="createdAt">Data de Criação</option>
            </select>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSorting(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-1"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Products Table */}
      <Card>
        <Table
          columns={columns}
          data={paginatedData}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={setSorting}
        />
        
        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            showSizeChanger={true}
            showQuickJumper={true}
            showTotal={true}
          />
        )}
      </Card>

      {/* Product Form Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }}
        title={editingProduct ? 'Editar Produto' : 'Novo Produto'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome do Produto *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`block w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ex: Framboesas Orgânicas Premium"
              />
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                SKU *
              </label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                className={`block w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.sku ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ex: FRAM-PREM-001"
              />
              {errors.sku && <p className="mt-1 text-sm text-red-600">{errors.sku}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Descrição detalhada do produto..."
            />
          </div>

          {/* Category and Classification */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Categoria *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`block w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.category ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </option>
                ))}
              </select>
              {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unidade *
              </label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className={`block w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.unit ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option key="unit-kg" value="kg">Quilograma (kg)</option>
                <option key="unit-unidade" value="unidade">Unidade</option>
                <option key="unit-litro" value="litro">Litro</option>
                <option key="unit-caixa" value="caixa">Caixa</option>
                <option key="unit-saco" value="saco">Saco</option>
              </select>
              {errors.unit && <p className="mt-1 text-sm text-red-600">{errors.unit}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Qualidade
              </label>
              <select
                name="qualityGrade"
                value={formData.qualityGrade}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {qualityGrades.map(grade => (
                  <option key={grade.value} value={grade.value}>
                    {grade.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing and Stock */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preço (R$) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                className={`block w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.price ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estoque Atual *
              </label>
              <input
                type="number"
                name="currentStock"
                value={formData.currentStock}
                onChange={handleChange}
                min="0"
                className={`block w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.currentStock ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0"
              />
              {errors.currentStock && <p className="mt-1 text-sm text-red-600">{errors.currentStock}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estoque Mínimo *
              </label>
              <input
                type="number"
                name="minStock"
                value={formData.minStock}
                onChange={handleChange}
                min="0"
                className={`block w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.minStock ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0"
              />
              {errors.minStock && <p className="mt-1 text-sm text-red-600">{errors.minStock}</p>}
            </div>
          </div>

          {/* Additional Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código de Barras
              </label>
              <input
                type="text"
                name="barcode"
                value={formData.barcode}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Ex: 7891234567890"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fornecedor
              </label>
              <input
                type="text"
                name="supplier"
                value={formData.supplier}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Ex: Produção Própria"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data da Colheita
              </label>
              <input
                type="date"
                name="harvestDate"
                value={formData.harvestDate}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data de Validade
              </label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
                className={`block w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.expiryDate ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.expiryDate && <p className="mt-1 text-sm text-red-600">{errors.expiryDate}</p>}
            </div>
          </div>

          {/* Storage and Certification */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Condições de Armazenamento
            </label>
            <input
              type="text"
              name="storageConditions"
              value={formData.storageConditions}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Ex: Refrigerado 2-4°C"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="organicCertified"
              checked={formData.organicCertified}
              onChange={handleChange}
              className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
            />
            <label className="ml-2 block text-sm text-gray-900">
              Produto Orgânico Certificado
            </label>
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
              placeholder="Observações adicionais sobre o produto..."
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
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
              {editingProduct ? 'Atualizar' : 'Criar'} Produto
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

export default Products;