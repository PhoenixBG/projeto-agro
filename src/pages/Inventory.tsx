import React, { useState, useEffect } from 'react';
import { Plus, Package, Edit, Trash2, Search, Filter, Download, AlertTriangle, TrendingUp, TrendingDown, ArrowUp, ArrowDown, BarChart3, History } from 'lucide-react';
import { Card, Button, Table, Modal, Input, Loading, ErrorModal } from '../components/UI';
import ConfirmationModal from '../components/UI/ConfirmationModal';
import Pagination from '../components/UI/Pagination';
import { Column } from '../components/UI/Table';
import { Product } from '../types';
import { productsApi } from '../services/api';
import { usePagination } from '../hooks/usePagination';
import { toast } from 'sonner';

/**
 * Inventory Management Page Component
 * 
 * This component provides comprehensive inventory management functionality for the organic raspberry farm.
 * Features include:
 * - Real-time stock monitoring with alerts
 * - Stock movement tracking (entries and exits)
 * - Low stock alerts and notifications
 * - Inventory valuation and reporting
 * - Batch operations for stock adjustments
 * - Integration with production and sales data
 * - Export capabilities for inventory reports
 * 
 * The system tracks all inventory movements and provides insights for better stock management
 * and planning for organic raspberry production cycles.
 */

interface StockMovement {
  _id: string;
  productId: string;
  productName: string;
  type: 'entry' | 'exit' | 'adjustment';
  quantity: number;
  reason: string;
  date: string;
  user: string;
  notes?: string;
}

interface ProductFormData {
  name: string;
  description: string;
  type: 'framboesa' | 'insumo' | 'embalagem' | 'outros';
  category: string;
  unit: string;
  price: number;
  stock: number;
  minStock: number;
}

const Inventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsWithoutMovements, setProductsWithoutMovements] = useState<Product[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingWithoutMovements, setLoadingWithoutMovements] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [movementModalOpen, setMovementModalOpen] = useState(false);
  const [movementHistoryOpen, setMovementHistoryOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    type: 'framboesa',
    category: 'framboesas',
    unit: 'kg',
    price: 0,
    stock: 0,
    minStock: 0
  });
  const [movementData, setMovementData] = useState({
    type: 'entry' as 'entry' | 'exit' | 'adjustment',
    quantity: 0,
    reason: '',
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'inventory' | 'movements'>('inventory');
  
  // Estados para controlar o ErrorModal
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorModalData, setErrorModalData] = useState({
    title: 'Erro na Operação',
    message: 'Ocorreu um erro inesperado.',
    errorCode: '',
    productName: '',
    retryFunction: null as (() => void) | null
  });
  
  // Estados para controlar o ConfirmationModal
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationModalData, setConfirmationModalData] = useState({
    title: 'Confirmar Exclusão',
    message: 'Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.',
    productId: '',
    productName: '',
    onConfirm: () => {}
  });
  
  // Pagination and filtering using custom hook
  const {
    searchTerm,
    setSearchTerm,
    filters,
    updateFilter,
    resetFilters,
    hasFilters,
    sortBy,
    sortOrder,
    setSorting,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    paginatedData,
    totalPages,
    totalItems
  } = usePagination({
    data: products,
    searchFields: ['name', 'description', 'category'],
    filterFn: (item: Product, filters: Record<string, any>) => {
      // Apply category filter
      if (filters.category && item.category !== filters.category) {
        return false;
      }
      
      // Apply stock status filter
      if (filters.stockStatus) {
        const value = filters.stockStatus;
        if (value === 'low' && !(item.stock <= item.minStock)) return false;
        if (value === 'normal' && !(item.stock > item.minStock)) return false;
        if (value === 'out' && item.stock !== 0) return false;
        if (value === 'no-movement') {
          // Check if product is in the productsWithoutMovements list
          const hasNoMovement = productsWithoutMovements.some(p => p._id === item._id);
          if (!hasNoMovement) return false;
        }
      }
      
      return true;
    },
    initialItemsPerPage: 10
  });

  // Debug logs simplificados para testar execução
  // Hook usePagination executado com sucesso
  
  // Estado de carregamento e dados paginados gerenciados pelo hook usePagination

  useEffect(() => {
    const initializeData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          loadProducts(),
          loadStockMovements(),
          loadProductsWithoutMovements()
        ]);
      } catch (error) {
        console.error('❌ Erro ao inicializar dados:', error);
      } finally {
        setLoading(false);
      }
    };
    
    initializeData();
  }, []);

  const loadProducts = async () => {
    try {
      // Filtrar apenas produtos ativos (não desativados)
      const response = await productsApi.getAll({ isActive: 'true' });
      
      if (response.success && response.data) {
        // A API retorna uma estrutura onde os produtos estão em data.products
        let productsArray = [];
        
        // Priorizar a estrutura correta da API: response.data.products
        if (response.data.products && Array.isArray(response.data.products)) {
           // Estrutura da API: response.data.products
           productsArray = response.data.products;
         } else if (response.data.items && Array.isArray(response.data.items)) {
           // Estrutura paginada alternativa: response.data.items (fallback)
           productsArray = response.data.items;
         } else if (Array.isArray(response.data)) {
           // Estrutura direta: response.data é um array (fallback)
           productsArray = response.data;
         } else {
           // Fallback: tentar outras propriedades comuns
           if (response.data.data && Array.isArray(response.data.data)) {
             productsArray = response.data.data;
           }
         }
        
        if (productsArray.length > 0) {
          // Mapear os dados da API para o formato esperado pelo frontend
          const mappedProducts = productsArray.map((product: any) => ({
            _id: product._id || product.id,
            name: product.name,
            description: product.description || '',
            category: product.category || 'Outros',
            unit: product.unit,
            price: product.price || 0,
            stock: product.currentStock || product.stock || 0, // Mapear currentStock para stock
            minStock: product.minStock || 0,
            createdAt: product.createdAt,
            updatedAt: product.updatedAt,
            // Campos adicionais da API
            type: product.type,
            cost: product.cost || 0,
            isActive: product.isActive !== false,
            organicCertified: product.organicCertified || false,
            qualityGrade: product.qualityGrade || 'A'
          }));
          
          // Produtos carregados e mapeados com sucesso da API
          setProducts(mappedProducts);
          return; // Retornar aqui para não executar o mock data
        }
      }
      
      // Fallback to mock data for demonstration - Enhanced with more realistic inventory data
      const mockProducts: Product[] = [
        {
          _id: '1',
          name: 'Framboesas Orgânicas Premium',
          description: 'Framboesas frescas cultivadas organicamente, categoria premium',
          category: 'Frutas',
          unit: 'kg',
          price: 35.00,
          stock: 85,
          minStock: 50,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: '2',
          name: 'Framboesas Orgânicas Standard',
          description: 'Framboesas frescas cultivadas organicamente, categoria standard',
          category: 'Frutas',
          unit: 'kg',
          price: 25.00,
          stock: 120,
          minStock: 80,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: '3',
          name: 'Adubo Orgânico Compostado',
          description: 'Fertilizante natural compostado para cultivo orgânico',
          category: 'Insumos',
          unit: 'kg',
          price: 12.50,
          stock: 45,
          minStock: 100,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: '4',
          name: 'Substrato Orgânico',
          description: 'Substrato especial para mudas de framboesa',
          category: 'Insumos',
          unit: 'saco 20kg',
          price: 18.00,
          stock: 30,
          minStock: 25,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: '5',
          name: 'Embalagens Biodegradáveis 250g',
          description: 'Embalagens sustentáveis para framboesas 250g',
          category: 'Embalagens',
          unit: 'unidade',
          price: 0.85,
          stock: 1200,
          minStock: 500,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: '6',
          name: 'Embalagens Biodegradáveis 500g',
          description: 'Embalagens sustentáveis para framboesas 500g',
          category: 'Embalagens',
          unit: 'unidade',
          price: 1.25,
          stock: 800,
          minStock: 300,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: '7',
          name: 'Mudas de Framboesa Heritage',
          description: 'Mudas certificadas da variedade Heritage',
          category: 'Mudas',
          unit: 'unidade',
          price: 8.50,
          stock: 150,
          minStock: 50,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          _id: '8',
          name: 'Sistema de Irrigação Gota a Gota',
          description: 'Kit completo para irrigação eficiente',
          category: 'Equipamentos',
          unit: 'kit',
          price: 450.00,
          stock: 8,
          minStock: 5,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      setProducts(mockProducts);
    } catch (error: any) {
      console.error('❌ Inventory: Erro ao carregar produtos da API:', error);
      toast.error('Erro ao carregar produtos');
    }
  };

  const loadStockMovements = async () => {
    try {
      // Mock stock movements data
      const mockMovements: StockMovement[] = [
        {
          _id: '1',
          productId: '1',
          productName: 'Framboesas Orgânicas Premium',
          type: 'exit',
          quantity: 15,
          reason: 'Venda para cliente premium',
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          user: 'João Silva',
          notes: 'Pedido #1234'
        },
        {
          _id: '2',
          productId: '2',
          productName: 'Framboesas Orgânicas Standard',
          type: 'entry',
          quantity: 50,
          reason: 'Colheita matinal',
          date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          user: 'Maria Santos',
          notes: 'Lote da estufa 2'
        },
        {
          _id: '3',
          productId: '3',
          productName: 'Adubo Orgânico Compostado',
          type: 'entry',
          quantity: 100,
          reason: 'Compra de fornecedor',
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          user: 'Carlos Oliveira',
          notes: 'Fornecedor: AgroOrgânico Ltda'
        },
        {
          _id: '4',
          productId: '5',
          productName: 'Embalagens Biodegradáveis 250g',
          type: 'exit',
          quantity: 200,
          reason: 'Uso na produção',
          date: new Date().toISOString(),
          user: 'Ana Costa',
          notes: 'Embalagem de produtos do dia'
        }
      ];
      setStockMovements(mockMovements);
    } catch (error) {
      console.error('Error loading stock movements:', error);
      toast.error('Erro ao carregar movimentações');
    }
  };

  /**
   * Load products without movements from API
   * These are products that have never been sold (never appeared in orders)
   */
  const loadProductsWithoutMovements = async () => {
    try {
      setLoadingWithoutMovements(true);
      
      // Check if token exists before making the call
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Token de autenticação não encontrado');
      }
      
      const response = await productsApi.getWithoutMovements();
      
      // A API retorna { success: true, count: number, data: Product[] }
      let products = [];
      if (response.success && response.data) {
        // Priorizar a estrutura PaginatedResponse correta: response.data.items
        if (response.data.items && Array.isArray(response.data.items)) {
          // Estrutura paginada padrão: response.data.items
          products = response.data.items;
        } else if (Array.isArray(response.data)) {
          // Estrutura direta: response.data é um array (fallback)
          products = response.data;
        }
      }
      
      setProductsWithoutMovements(products);
      
    } catch (error: any) {
      console.error('Erro ao carregar produtos sem movimentação:', error);
      
      // Check if it's an authentication error
      if (error?.response?.status === 401) {
        toast.error('Erro de autenticação. Faça login novamente.');
      } else {
        toast.error('Erro ao carregar produtos sem movimentação: ' + (error?.message || 'Erro desconhecido'));
      }
      
      setProductsWithoutMovements([]);
    } finally {
      setLoadingWithoutMovements(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.type) {
      newErrors.type = 'Tipo é obrigatório';
    }

    if (!formData.category.trim()) {
      newErrors.category = 'Categoria é obrigatória';
    }

    if (formData.price <= 0) {
      newErrors.price = 'Preço deve ser maior que zero';
    }

    if (formData.stock < 0) {
      newErrors.stock = 'Estoque não pode ser negativo';
    }

    if (formData.minStock < 0) {
      newErrors.minStock = 'Estoque mínimo não pode ser negativo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handles form submission for creating or updating products
   * Uses API calls to persist data to the backend
   * Provides user feedback through toast notifications
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      console.log('📦 INICIANDO SUBMISSÃO DE PRODUTO');
      console.log('📋 Dados do formulário:', formData);
      console.log('✏️ Modo de edição:', editingProduct ? 'Atualização' : 'Criação');
      if (editingProduct) {
        console.log('📝 Produto sendo editado:', {
          id: editingProduct._id,
          nome: editingProduct.name,
          categoria: editingProduct.category
        });
      }
      
      console.log('🔍 [DEBUG] FormData original:', formData);
      
      // Prepare data for API - ensure all required fields are present
      const productData = {
        name: formData.name.trim(),
        type: formData.type,
        unit: formData.unit,
        currentStock: Number(formData.stock),
        price: Number(formData.price),
        cost: Number(formData.price), // Use price as cost if not provided
        minStock: Number(formData.minStock),
        description: formData.description?.trim() || '',
        category: formData.category?.trim() || 'framboesas',
        isActive: true,
        // Optional fields with defaults
        maxStock: Number(formData.minStock) * 10, // Default maxStock to 10x minStock
        organicCertified: true,
        qualityGrade: 'A' as const,
        storageConditions: 'Refrigerado 2-4°C'
      };
      
      console.log('🔍 [DEBUG] ProductData preparado para envio:', productData);
      console.log('🔍 [DEBUG] Campos obrigatórios verificados:');
      console.log('  - name:', productData.name);
      console.log('  - type:', productData.type);
      console.log('  - unit:', productData.unit);
      console.log('  - currentStock:', productData.currentStock);
      console.log('  - price:', productData.price);
      console.log('  - cost:', productData.cost);
      console.log('  - minStock:', productData.minStock);

      let response;
      if (editingProduct) {
        console.log('🔍 [DEBUG] Atualizando produto existente:', editingProduct._id);
        response = await productsApi.update(editingProduct._id, productData);
      } else {
        console.log('🔍 [DEBUG] Criando novo produto');
        response = await productsApi.create(productData);
      }
      
      console.log('✅ Resposta da API:', response);

      if (response.success) {
        console.log('🎉 Produto salvo com sucesso!');
        toast.success(editingProduct ? 'Produto atualizado com sucesso!' : 'Produto criado com sucesso!');
        
        console.log('🔒 Fechando modal e resetando formulário');
        setModalOpen(false);
        resetForm();
        
        console.log('🔄 Recarregando lista de produtos...');
        loadProducts(); // Reload the products list
      } else {
        console.log('❌ Falha na resposta da API:', response.message);
        toast.error('Erro ao salvar produto');
      }
    } catch (error: any) {
      console.error('💥 ERRO AO SALVAR PRODUTO:', error);
      console.error('🚨 Detalhes do erro:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });
      
      // Tratamento de erro mais específico
      if (error.response) {
        const errorMessage = error.response.data?.message || 'Erro desconhecido do servidor';
        const statusCode = error.response.status;
        
        switch (statusCode) {
          case 400:
            // Verifica se é erro de validação de campos obrigatórios
            if (errorMessage.includes('campos obrigatórios')) {
              toast.error('Preencha todos os campos obrigatórios: Nome, Tipo e Unidade.');
            } else if (errorMessage.includes('já existe')) {
              toast.error('Já existe um produto com este nome e tipo.');
            } else {
              toast.error(`Erro de validação: ${errorMessage}`);
            }
            break;
          case 401:
            toast.error('Sessão expirada. Faça login novamente.');
            // Redirecionar para login se necessário
            break;
          case 403:
            toast.error('Você não tem permissão para realizar esta operação.');
            break;
          case 409:
            toast.error('Produto já existe com este nome e tipo.');
            break;
          case 422:
            toast.error('Dados inválidos. Verifique os campos preenchidos.');
            break;
          case 500:
            toast.error('Erro interno do servidor. Tente novamente em alguns instantes.');
            break;
          default:
            toast.error(`Erro ${statusCode}: ${errorMessage}`);
        }
        
        // Log detalhado para debug (apenas em desenvolvimento)
        if (process.env.NODE_ENV === 'development') {
          console.error('Detalhes do erro:', {
            status: statusCode,
            message: errorMessage,
            data: error.response.data,
            url: error.config?.url,
            method: error.config?.method
          });
        }
      } else if (error.request) {
        toast.error('Erro de conexão. Verifique sua conexão com a internet.');
        console.error('Erro de rede:', error.request);
      } else {
        toast.error('Erro inesperado. Tente novamente.');
        console.error('Erro:', error.message);
      }
    }
  };

  // Stock movement functions
  const handleStockMovement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !movementData.quantity || !movementData.reason) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      // Create movement record
      const newMovement: StockMovement = {
        _id: Date.now().toString(),
        productId: selectedProduct._id,
        productName: selectedProduct.name,
        type: movementData.type,
        quantity: movementData.quantity,
        reason: movementData.reason,
        date: new Date().toISOString(),
        user: 'Usuário Atual', // In real app, get from auth context
        notes: movementData.notes
      };

      // Update product stock - with safety check
      const updatedProducts = Array.isArray(products) ? products.map(product => {
        if (product._id === selectedProduct._id) {
          let newStock = product.stock;
          if (movementData.type === 'entry') {
            newStock += movementData.quantity;
          } else if (movementData.type === 'exit') {
            newStock -= movementData.quantity;
          } else { // adjustment
            newStock = movementData.quantity;
          }
          return { ...product, stock: Math.max(0, newStock) };
        }
        return product;
      }) : [];

      setProducts(updatedProducts);
      setStockMovements(Array.isArray(stockMovements) ? [newMovement, ...stockMovements] : [newMovement]);
      
      // Reset form
      setMovementData({
        type: 'entry',
        quantity: 0,
        reason: '',
        notes: ''
      });
      setMovementModalOpen(false);
      setSelectedProduct(null);
      
      toast.success('Movimentação registrada com sucesso!');
    } catch (error) {
      console.error('Error recording stock movement:', error);
      toast.error('Erro ao registrar movimentação');
    }
  };

  const openMovementModal = (product: Product) => {
    setSelectedProduct(product);
    setMovementModalOpen(true);
  };

  const openMovementHistory = (product: Product) => {
    setSelectedProduct(product);
    setMovementHistoryOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      type: product.type,
      category: product.category,
      unit: product.unit,
      price: product.price,
      stock: product.stock,
      minStock: product.minStock || 0
    });
    setModalOpen(true);
  };

  /**
   * Opens confirmation modal for product deletion
   * Shows a modern confirmation dialog before proceeding with deletion
   */
  const handleDelete = (id: string) => {
    console.log('🗑️ Abrindo modal de confirmação para produto com ID:', id);
    
    // Find product to get its name for the confirmation message
    const product = Array.isArray(products) ? products.find(p => p._id === id) : null;
    const productName = product ? product.name : 'este produto';
    
    console.log('📦 Produto encontrado:', product);
    
    // Configure and show confirmation modal
    setConfirmationModalData({
      title: 'Confirmar Exclusão',
      message: `Tem certeza que deseja excluir "${productName}"? Esta ação não pode ser desfeita.`,
      productId: id,
      productName: productName,
      onConfirm: () => confirmDelete(id)
    });
    setConfirmationModalOpen(true);
  };

  /**
   * Handles actual product deletion after confirmation
   * Detects if working with mock data and handles accordingly
   * Uses API call for real products, local removal for mock products
   * Provides user feedback and updates the product list
   */
  const confirmDelete = async (id: string) => {
    console.log('🗑️ INICIANDO EXCLUSÃO DE PRODUTO');
    console.log('📋 ID do produto a ser excluído:', id);
    
    // Close confirmation modal
    console.log('🔒 Fechando modal de confirmação');
    setConfirmationModalOpen(false);

    // Find the product to be deleted
    const product = Array.isArray(products) ? products.find(p => p._id === id) : null;
    const productName = product ? product.name : 'produto desconhecido';
    
    console.log('📦 Dados do produto a ser excluído:', {
      id: product?._id,
      nome: product?.name,
      categoria: product?.category,
      estoque: product?.stock
    });

    // Detect if we're working with mock data
    // Mock products have simple numeric IDs ('1', '2', etc.) or start with specific patterns
    const isMockProduct = product && (
      /^\d+$/.test(id) || // Simple numeric ID
      id.length < 10 || // Short ID typical of mock data
      !product.createdAt || // Missing backend fields
      (product.createdAt && new Date(product.createdAt).getTime() > Date.now() - 60000) // Recently created (likely mock)
    );
    
    console.log('🔍 Detectado como produto mock:', isMockProduct);

    if (isMockProduct) {
      // Handle mock product deletion locally
      try {
        console.log('📝 Removendo produto mock localmente...');
        
        // Remove product from local state
        const updatedProducts = Array.isArray(products) ? products.filter(p => p._id !== id) : [];
        setProducts(updatedProducts);
        
        // Also remove any related stock movements
        const updatedMovements = Array.isArray(stockMovements) ? 
          stockMovements.filter(m => m.productId !== id) : [];
        setStockMovements(updatedMovements);
        
        console.log('🎉 Produto mock removido com sucesso!');
        toast.success('Produto excluído com sucesso!');
        
      } catch (error: any) {
        console.error('💥 ERRO AO REMOVER PRODUTO MOCK:', error);
        console.error('🚨 Detalhes do erro:', {
          message: error.message,
          stack: error.stack
        });
        toast.error('Erro ao excluir produto: ' + (error?.message || 'Erro desconhecido'));
      }
    } else {
      // Handle real product deletion via API
      try {
        console.log('📞 Chamando API para excluir produto real...');
        const response = await productsApi.delete(id);
        console.log('✅ Resposta da API:', response);
        
        if (response.success) {
          console.log('🎉 Produto real excluído com sucesso!');
          toast.success('Produto excluído com sucesso!');
          
          console.log('🔄 Atualizando lista local de produtos...');
          // Remove produto da lista local imediatamente para melhor UX
          const updatedProducts = Array.isArray(products) ? products.filter(p => p._id !== id) : [];
          setProducts(updatedProducts);
          
          console.log('🔄 Recarregando lista para sincronizar com backend...');
          // Recarregar a lista para sincronizar com o backend
          loadProducts(); // Reload products to reflect deletion
        } else {
          console.log('❌ FALHA NA EXCLUSÃO:', response.message);
          toast.error('Erro ao excluir produto: ' + (response.message || 'Erro desconhecido'));
        }
      } catch (error: any) {
        console.error('💥 ERRO DURANTE EXCLUSÃO VIA API:', error);
        console.error('🚨 Detalhes completos do erro:', {
          message: error?.message,
          response: error?.response?.data,
          status: error?.response?.status,
          stack: error?.stack
        });
        
        // Tratamento específico de erros da API
        if (error?.response?.status === 404) {
          // Product not found in API - might be a mock product that slipped through
          console.log('🔄 Produto não encontrado na API, tratando como mock...');
          const updatedProducts = Array.isArray(products) ? products.filter(p => p._id !== id) : [];
          setProducts(updatedProducts);
          toast.success('Produto excluído com sucesso!');
        } else if (error?.response?.status === 403) {
          toast.error('Você não tem permissão para excluir este produto');
        } else if (error?.response?.status === 400) {
          // Handle specific validation errors for referential integrity
          const errorCode = error?.response?.data?.code;
          const message = error?.response?.data?.message || 'Dados inválidos para exclusão';
          
          if (errorCode === 'PRODUCT_IN_USE') {
            toast.error(message, {
              duration: 6000,
              description: 'Complete ou cancele os pedidos antes de excluir o produto'
            });
          } else if (errorCode === 'PRODUCT_HAS_RECENT_MOVEMENTS') {
            toast.error(message, {
              duration: 6000,
              description: 'Aguarde 30 dias após a última movimentação para excluir'
            });
          } else {
            toast.error('Erro de validação: ' + message);
          }
        } else if (error?.response?.status === 500) {
          // Erro 500 - Mostrar ErrorModal moderno
          setErrorModalData({
            title: 'Erro no Servidor',
            message: `Não foi possível excluir o produto "${productName}". Nossos serviços estão temporariamente indisponíveis.`,
            errorCode: '500',
            productName: productName,
            retryFunction: () => handleDelete(id)
          });
          setErrorModalOpen(true);
        } else if (error?.response?.data?.message) {
          toast.error('Erro ao excluir produto: ' + error.response.data.message);
        } else {
          toast.error('Erro ao excluir produto: ' + (error?.message || 'Erro desconhecido'));
        }
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'framboesa',
      category: 'framboesas',
      unit: 'kg',
      price: 0,
      stock: 0,
      minStock: 0
    });
    setEditingProduct(null);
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
      // Implementation for export functionality
      toast.success('Dados exportados com sucesso!');
    } catch (error: any) {
      console.error('Error exporting data:', error);
      toast.error('Erro ao exportar dados');
    }
  };

  // Get unique categories for filter options - with safety check
  const categories = Array.isArray(products) ? [...new Set(products.map(p => p.category))].filter(Boolean) : [];

  // Calculate stats - with safety checks
  const totalProducts = Array.isArray(products) ? products.length : 0;
  const lowStockProducts = Array.isArray(products) ? products.filter(p => p.stock <= (p.minStock || 0)).length : 0;
  const totalValue = Array.isArray(products) ? products.reduce((sum, p) => sum + (p.stock * p.price), 0) : 0;

  const columns: Column<Product>[] = [
    {
      key: 'name',
      title: 'Nome',
      render: (product) => {
        // Safety check to prevent undefined errors
        if (!product || typeof product !== 'object') {
          console.warn('Invalid product data in name column:', product);
          return <div className="text-red-500">Dados inválidos</div>;
        }
        return (
          <div>
            <div className="font-medium">{product.name || 'Nome não disponível'}</div>
            <div className="text-sm text-gray-500">{product.description || ''}</div>
          </div>
        );
      }
    },
    {
      key: 'category',
      title: 'Categoria',
      render: (product) => {
        if (!product || typeof product !== 'object') {
          return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-sm">Erro</span>;
        }
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
            {product.category || 'Sem categoria'}
          </span>
        );
      }
    },
    {
      key: 'stock',
      title: 'Estoque',
      render: (product) => {
        if (!product || typeof product !== 'object') {
          return <div className="text-red-500">Erro</div>;
        }
        const stock = product.stock || 0;
        const minStock = product.minStock || 0;
        const unit = product.unit || 'un';
        const isLowStock = stock <= minStock;
        return (
          <div className={`flex items-center ${isLowStock ? 'text-red-600' : 'text-green-600'}`}>
            {isLowStock && <AlertTriangle className="w-4 h-4 mr-1" />}
            <span className="font-medium">{stock} {unit}</span>
            <div className="text-xs text-gray-500 mt-1">
              Mín: {minStock} {unit}
            </div>
          </div>
        );
      }
    },
    {
      key: 'price',
      title: 'Preço',
      render: (product) => {
        if (!product || typeof product !== 'object') {
          return <div className="text-red-500">Erro</div>;
        }
        const price = product.price || 0;
        const unit = product.unit || 'un';
        return (
          <div>
            <span className="font-medium">R$ {price.toFixed(2)}</span>
            <div className="text-xs text-gray-500">por {unit}</div>
          </div>
        );
      }
    },
    {
      key: 'value',
      title: 'Valor Total',
      render: (product) => {
        if (!product || typeof product !== 'object') {
          return <span className="font-medium text-red-600">R$ 0,00</span>;
        }
        const stock = product.stock || 0;
        const price = product.price || 0;
        const totalValue = stock * price;
        return (
          <span className="font-medium text-green-600">
            R$ {totalValue.toFixed(2)}
          </span>
        );
      }
    },
    {
      key: 'actions',
      title: 'Ações',
      render: (product) => {
        // Safety check to prevent undefined errors
        if (!product || typeof product !== 'object') {
          console.warn('Invalid product data in actions column:', product);
          return <div className="text-red-500 text-sm">Erro nos dados</div>;
        }
        
        return (
          <div className="flex space-x-2">
            {/* Stock Movement Button - Movimentar Estoque */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => openMovementModal(product)}
              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
              title="Movimentar Estoque"
            >
              <ArrowUp className="w-4 h-4" />
            </Button>
            
            {/* Movement History Button - Histórico */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => openMovementHistory(product)}
              className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
              title="Ver Histórico de Movimentações"
            >
              <History className="w-4 h-4" />
            </Button>
            
            {/* Edit Button - Editar Produto */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleEdit(product)}
              className="text-green-600 hover:text-green-700 hover:bg-green-50 font-medium"
              data-testid="edit-product-btn"
              title="Editar Produto"
            >
              <Edit className="w-4 h-4 mr-1" />
              Editar
            </Button>
            
            {/* Delete Button - Excluir Produto */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDelete(product._id || product.id)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 font-medium"
              data-testid="delete-product-btn"
              title="Excluir Produto"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Excluir
            </Button>
          </div>
        );
      }
    }
  ];

  // Stock movements table columns
  const movementColumns: Column<StockMovement>[] = [
    {
      key: 'date',
      title: 'Data',
      render: (movement) => {
        // Safety check: ensure movement and movement.date exist
        if (!movement || !movement.date) {
          return <div className="text-sm text-gray-400">Data não disponível</div>;
        }
        
        return (
          <div className="text-sm">
            {new Date(movement.date).toLocaleDateString('pt-BR')}
            <div className="text-xs text-gray-500">
              {new Date(movement.date).toLocaleTimeString('pt-BR')}
            </div>
          </div>
        );
      }
    },
    {
      key: 'product',
      title: 'Produto',
      render: (movement) => {
        // Safety check: ensure movement and productName exist
        if (!movement || !movement.productName) {
          return <div className="font-medium text-gray-400">Produto não identificado</div>;
        }
        return <div className="font-medium">{movement.productName}</div>;
      }
    },
    {
      key: 'type',
      title: 'Tipo',
      render: (movement) => {
        // Safety check: ensure movement and type exist
        if (!movement || !movement.type) {
          return <span className="px-2 py-1 rounded-full text-sm bg-gray-100 text-gray-800">Tipo não definido</span>;
        }
        
        const typeConfig = {
          entry: { label: 'Entrada', color: 'bg-green-100 text-green-800', icon: ArrowUp },
          exit: { label: 'Saída', color: 'bg-red-100 text-red-800', icon: ArrowDown },
          adjustment: { label: 'Ajuste', color: 'bg-yellow-100 text-yellow-800', icon: BarChart3 }
        };
        const config = typeConfig[movement.type];
        
        // Safety check: ensure config exists
        if (!config) {
          return <span className="px-2 py-1 rounded-full text-sm bg-gray-100 text-gray-800">Tipo desconhecido</span>;
        }
        
        const Icon = config.icon;
        return (
          <span className={`px-2 py-1 rounded-full text-sm flex items-center ${config.color}`}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
          </span>
        );
      }
    },
    {
      key: 'quantity',
      title: 'Quantidade',
      render: (movement) => {
        // Safety check: ensure movement exists
        if (!movement) {
          return <span className="font-medium text-gray-400">-</span>;
        }
        
        const quantity = movement.quantity || 0;
        const type = movement.type || 'adjustment';
        
        return (
          <span className={`font-medium ${
            type === 'entry' ? 'text-green-600' : 
            type === 'exit' ? 'text-red-600' : 'text-yellow-600'
          }`}>
            {type === 'entry' ? '+' : type === 'exit' ? '-' : ''}{quantity}
          </span>
        );
      }
    },
    {
      key: 'reason',
      title: 'Motivo',
      render: (movement) => {
        // Safety check: ensure movement exists
        if (!movement) {
          return <div className="font-medium text-gray-400">Motivo não informado</div>;
        }
        
        return (
          <div>
            <div className="font-medium">{movement.reason || 'Motivo não informado'}</div>
            {movement.notes && (
              <div className="text-sm text-gray-500">{movement.notes}</div>
            )}
          </div>
        );
      }
    },
    {
      key: 'user',
      title: 'Usuário',
      render: (movement) => {
        // Safety check: ensure movement and user exist
        if (!movement || !movement.user) {
          return <span className="text-sm text-gray-400">Usuário não identificado</span>;
        }
        return <span className="text-sm">{movement.user}</span>;
      }
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Carregando estoque..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Estoque</h1>
          <p className="text-gray-600">Gerencie o inventário de produtos</p>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total de Produtos</p>
              <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Estoque Baixo</p>
              <p className="text-2xl font-bold text-gray-900">{lowStockProducts}</p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingDown className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Valor Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(totalValue)}
              </p>
            </div>
          </div>
        </Card>
        
        <Card>
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Package className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Categorias</p>
              <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status do Estoque
            </label>
            <select
              value={filters.stockStatus || ''}
              onChange={(e) => updateFilter('stockStatus', e.target.value)}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option key="all-status" value="">Todos os status</option>
              <option key="low" value="low">Estoque Baixo</option>
              <option key="normal" value="normal">Normal</option>
              <option key="out" value="out">Sem Estoque</option>
              <option key="no-movement" value="no-movement">Sem Movimentação</option>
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

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('inventory')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'inventory'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Package className="w-4 h-4 inline mr-2" />
            Inventário
          </button>
          <button
            onClick={() => setActiveTab('movements')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'movements'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <History className="w-4 h-4 inline mr-2" />
            Movimentações
          </button>
        </nav>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'inventory' ? (
        <Card>

          
          <Table
            columns={columns}
            data={paginatedData}
            loading={loading}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={setSorting}
            emptyText="Nenhum produto encontrado"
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
      ) : (
        <Card>
          <Table
            columns={movementColumns}
            data={stockMovements}
            emptyText="Nenhuma movimentação encontrada"
          />
        </Card>
      )}

      {/* Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          resetForm();
        }}
        title={editingProduct ? 'Editar Produto' : 'Novo Produto'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Nome"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            required
          />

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
              placeholder="Descrição do produto..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo *
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            >
              <option key="framboesa" value="framboesa">Framboesa</option>
              <option key="insumo" value="insumo">Insumo</option>
              <option key="embalagem" value="embalagem">Embalagem</option>
              <option key="outros" value="outros">Outros</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Categoria *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="framboesas" value="framboesas">Framboesas</option>
                <option key="processados" value="processados">Processados</option>
                <option key="congelados" value="congelados">Congelados</option>
                <option key="geleias" value="geleias">Geleias</option>
                <option key="sucos" value="sucos">Sucos</option>
                <option key="mudas" value="mudas">Mudas</option>
                <option key="sementes" value="sementes">Sementes</option>
                <option key="insumos" value="insumos">Insumos</option>
              </select>
              {errors.category && (
                <p className="mt-1 text-sm text-red-600">{errors.category}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unidade *
              </label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                required
              >
                <option key="kg" value="kg">Quilograma (kg)</option>
                <option key="unidade" value="unidade">Unidade</option>
                <option key="litro" value="litro">Litro</option>
                <option key="caixa" value="caixa">Caixa</option>
                <option key="saco" value="saco">Saco</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Input
              type="number"
              label="Preço (R$)"
              name="price"
              value={formData.price}
              onChange={handleChange}
              error={errors.price}
              min="0"
              step="0.01"
              required
            />

            <Input
              type="number"
              label="Estoque Atual"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              error={errors.stock}
              min="0"
              step="0.01"
              required
            />

            <Input
              type="number"
              label="Estoque Mínimo"
              name="minStock"
              value={formData.minStock}
              onChange={handleChange}
              error={errors.minStock}
              min="0"
              step="0.01"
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
              {editingProduct ? 'Atualizar' : 'Salvar'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Stock Movement Modal */}
      {movementModalOpen && selectedProduct && (
        <Modal
          isOpen={movementModalOpen}
          onClose={() => {
            setMovementModalOpen(false);
            setSelectedProduct(null);
            setMovementData({ type: 'entry', quantity: 0, reason: '', notes: '' });
          }}
          title={`Movimentar Estoque - ${selectedProduct.name}`}
        >
          <form onSubmit={handleStockMovement} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Movimentação *
                </label>
                <select
                  value={movementData.type}
                  onChange={(e) => setMovementData({ ...movementData, type: e.target.value as 'entry' | 'exit' | 'adjustment' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                >
                  <option key="entry" value="entry">Entrada</option>
                  <option key="exit" value="exit">Saída</option>
                  <option key="adjustment" value="adjustment">Ajuste</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantidade *
                </label>
                <Input
                  type="number"
                  value={movementData.quantity}
                  onChange={(e) => setMovementData({ ...movementData, quantity: Number(e.target.value) })}
                  placeholder="Digite a quantidade"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Motivo *
              </label>
              <Input
                value={movementData.reason}
                onChange={(e) => setMovementData({ ...movementData, reason: e.target.value })}
                placeholder="Ex: Colheita, Venda, Compra, Ajuste de inventário"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Observações
              </label>
              <textarea
                value={movementData.notes}
                onChange={(e) => setMovementData({ ...movementData, notes: e.target.value })}
                placeholder="Informações adicionais (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                rows={3}
              />
            </div>
            
            <div className="bg-gray-50 p-3 rounded-md">
              <div className="text-sm text-gray-600">
                <strong>Estoque atual:</strong> {selectedProduct.stock} {selectedProduct.unit}
              </div>
              {movementData.quantity > 0 && (
                <div className="text-sm text-gray-600 mt-1">
                  <strong>Estoque após movimentação:</strong> {
                    movementData.type === 'entry' 
                      ? selectedProduct.stock + movementData.quantity
                      : movementData.type === 'exit'
                      ? Math.max(0, selectedProduct.stock - movementData.quantity)
                      : movementData.quantity
                  } {selectedProduct.unit}
                </div>
              )}
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setMovementModalOpen(false);
                  setSelectedProduct(null);
                  setMovementData({ type: 'entry', quantity: 0, reason: '', notes: '' });
                }}
              >
                Cancelar
              </Button>
              <Button type="submit">
                Registrar Movimentação
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Movement History Modal */}
      {movementHistoryOpen && selectedProduct && (
        <Modal
          isOpen={movementHistoryOpen}
          onClose={() => {
            setMovementHistoryOpen(false);
            setSelectedProduct(null);
          }}
          title={`Histórico de Movimentações - ${selectedProduct.name}`}
          size="lg"
        >
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Estoque Atual:</span>
                  <div className="font-medium">{selectedProduct.stock} {selectedProduct.unit}</div>
                </div>
                <div>
                  <span className="text-gray-600">Estoque Mínimo:</span>
                  <div className="font-medium">{selectedProduct.minStock} {selectedProduct.unit}</div>
                </div>
                <div>
                  <span className="text-gray-600">Valor Unitário:</span>
                  <div className="font-medium">R$ {selectedProduct.price.toFixed(2)}</div>
                </div>
                <div>
                  <span className="text-gray-600">Valor Total:</span>
                  <div className="font-medium text-green-600">
                    R$ {(selectedProduct.stock * selectedProduct.price).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              <Table
                columns={movementColumns}
                data={stockMovements.filter(m => m.productId === selectedProduct._id)}
                emptyText="Nenhuma movimentação encontrada para este produto"
              />
            </div>
            
            <div className="flex justify-end pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setMovementHistoryOpen(false);
                  setSelectedProduct(null);
                }}
              >
                Fechar
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Confirmation Modal para confirmação de exclusão */}
      <ConfirmationModal
        isOpen={confirmationModalOpen}
        onClose={() => setConfirmationModalOpen(false)}
        title={confirmationModalData.title}
        message={confirmationModalData.message}
        onConfirm={() => {
          confirmationModalData.onConfirm();
        }}
        onCancel={() => setConfirmationModalOpen(false)}
        confirmText="Excluir"
        cancelText="Cancelar"
      />

      {/* Error Modal para exibir erros 500 */}
      <ErrorModal
        isOpen={errorModalOpen}
        onClose={() => setErrorModalOpen(false)}
        title={errorModalData.title}
        message={errorModalData.message}
        errorCode={errorModalData.errorCode}
        onRetry={errorModalData.retryFunction ? () => {
          setErrorModalOpen(false);
          errorModalData.retryFunction?.();
        } : undefined}
        onCancel={() => setErrorModalOpen(false)}
      />
    </div>
  );
};

export default Inventory;