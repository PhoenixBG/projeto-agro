import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Interface para os dados do produto químico
 */
interface ChemicalProduct {
  _id?: string;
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
}

/**
 * Props do componente ProductFormModal
 */
interface ProductFormModalProps {
  showProductModal: boolean;
  editingProduct: ChemicalProduct | null;
  setShowProductModal: (show: boolean) => void;
  setEditingProduct: (product: ChemicalProduct | null) => void;
  loadChemicalProducts: () => Promise<void>;
}

/**
 * Componente do Modal de Produto
 * Gerencia criação e edição de produtos químicos com validação completa
 */
export function ProductFormModal({
  showProductModal,
  editingProduct,
  setShowProductModal,
  setEditingProduct,
  loadChemicalProducts
}: ProductFormModalProps) {
  // Estados do formulário
  const [formData, setFormData] = useState({
    name: '',
    type: 'defensivo' as 'defensivo' | 'fertilizante' | 'herbicida' | 'fungicida' | 'inseticida' | 'acaricida',
    activeIngredient: '',
    concentration: '',
    manufacturer: '',
    registrationNumber: '',
    toxicityClass: '',
    environmentalClass: '',
    unit: 'litro',
    currentStock: '',
    minStock: '',
    maxStock: '',
    cost: '',
    expirationDate: '',
    batchNumber: '',
    storageConditions: '',
    safetyInstructions: '',
    applicationInstructions: '',
    carencyPeriod: '',
    supplier: '',
    notes: ''
  });

  // Estados para validação e controle de erro
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>('');

  /**
   * Inicializa o formulário com dados do produto em edição
   */
  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name || '',
        type: editingProduct.type || 'defensivo',
        activeIngredient: editingProduct.activeIngredient || '',
        concentration: editingProduct.concentration || '',
        manufacturer: editingProduct.manufacturer || '',
        registrationNumber: editingProduct.registrationNumber || '',
        toxicityClass: editingProduct.toxicityClass || '',
        environmentalClass: editingProduct.environmentalClass || '',
        unit: editingProduct.unit || 'litro',
        currentStock: editingProduct.currentStock?.toString() || '',
        minStock: editingProduct.minStock?.toString() || '',
        maxStock: editingProduct.maxStock?.toString() || '',
        cost: editingProduct.cost?.toString() || '',
        expirationDate: editingProduct.expirationDate ? new Date(editingProduct.expirationDate).toISOString().split('T')[0] : '',
        batchNumber: editingProduct.batchNumber || '',
        storageConditions: editingProduct.storageConditions || '',
        safetyInstructions: editingProduct.safetyInstructions || '',
        applicationInstructions: editingProduct.applicationInstructions || '',
        carencyPeriod: editingProduct.carencyPeriod?.toString() || '',
        supplier: editingProduct.supplier || '',
        notes: editingProduct.notes || ''
      });
    } else {
      // Reset para novo produto
      setFormData({
        name: '',
        type: 'defensivo',
        activeIngredient: '',
        concentration: '',
        manufacturer: '',
        registrationNumber: '',
        toxicityClass: '',
        environmentalClass: '',
        unit: 'litro',
        currentStock: '',
        minStock: '',
        maxStock: '',
        cost: '',
        expirationDate: '',
        batchNumber: '',
        storageConditions: '',
        safetyInstructions: '',
        applicationInstructions: '',
        carencyPeriod: '',
        supplier: '',
        notes: ''
      });
    }
  }, [editingProduct]);

  /**
   * Valida os dados do formulário
   * @returns {boolean} True se válido
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validações obrigatórias
    if (!formData.name.trim()) {
      newErrors.name = 'Nome do produto é obrigatório';
    } else if (formData.name.length < 3) {
      newErrors.name = 'Nome deve ter pelo menos 3 caracteres';
    }

    if (!formData.activeIngredient.trim()) {
      newErrors.activeIngredient = 'Princípio ativo é obrigatório';
    }

    if (!formData.concentration.trim()) {
      newErrors.concentration = 'Concentração é obrigatória';
    }

    if (!formData.manufacturer.trim()) {
      newErrors.manufacturer = 'Fabricante é obrigatório';
    }

    if (!formData.registrationNumber.trim()) {
      newErrors.registrationNumber = 'Número de registro é obrigatório';
    }

    if (!formData.toxicityClass) {
      newErrors.toxicityClass = 'Classe toxicológica é obrigatória';
    }

    if (!formData.environmentalClass) {
      newErrors.environmentalClass = 'Classe ambiental é obrigatória';
    }

    if (!formData.unit) {
      newErrors.unit = 'Unidade de medida é obrigatória';
    }

    if (!formData.expirationDate) {
      newErrors.expirationDate = 'Data de validade é obrigatória';
    } else {
      const expDate = new Date(formData.expirationDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (expDate <= today) {
        newErrors.expirationDate = 'Data de validade deve ser futura';
      }
    }

    // Validações numéricas
    if (formData.currentStock && isNaN(parseFloat(formData.currentStock))) {
      newErrors.currentStock = 'Estoque atual deve ser um número válido';
    }

    if (formData.minStock && isNaN(parseFloat(formData.minStock))) {
      newErrors.minStock = 'Estoque mínimo deve ser um número válido';
    }

    if (formData.maxStock && isNaN(parseFloat(formData.maxStock))) {
      newErrors.maxStock = 'Estoque máximo deve ser um número válido';
    }

    if (formData.cost && isNaN(parseFloat(formData.cost))) {
      newErrors.cost = 'Custo deve ser um número válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Submete o formulário
   * @param {React.FormEvent} e - Evento do formulário
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setErrors({});
    setSubmitError('');
    
    console.log('🔍 Debug ProductFormModal - Dados do formulário antes da validação:', formData);
    
    if (!validateForm()) {
      console.log('❌ Debug ProductFormModal - Validação falhou');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Usar 'authToken' que é o nome correto usado pelo AuthContext
      const token = localStorage.getItem('authToken');
      console.log('🔍 Debug ProductFormModal - Token encontrado:', token ? 'Sim' : 'Não');
      
      if (!token) {
        throw new Error('Token de autenticação não encontrado. Faça login novamente.');
      }
      
      const productData = {
        ...formData,
        currentStock: formData.currentStock ? parseFloat(formData.currentStock) : 0,
        minStock: formData.minStock ? parseFloat(formData.minStock) : 0,
        maxStock: formData.maxStock ? parseFloat(formData.maxStock) : 0,
        cost: formData.cost ? parseFloat(formData.cost) : 0,
        // Converter carencyPeriod para número (extrair apenas os dígitos)
        carencyPeriod: parseInt(formData.carencyPeriod.toString().replace(/\D/g, '')) || 0,
        // Converter supplier para null se for string vazia ou não fornecido
        supplier: formData.supplier && formData.supplier.trim() ? formData.supplier : null,
        // Converter valores dos selects para os valores esperados pelo backend
        toxicityClass: formData.toxicityClass,
        environmentalClass: formData.environmentalClass,
        type: formData.type
      };

      console.log('📤 Debug ProductFormModal - Dados que serão enviados:', productData);
      console.log('📋 Debug ProductFormModal - Campos obrigatórios:');
      console.log('  - name:', productData.name);
      console.log('  - type:', productData.type);
      console.log('  - activeIngredient:', productData.activeIngredient);
      console.log('  - manufacturer:', productData.manufacturer);
      console.log('  - registrationNumber:', productData.registrationNumber);
      console.log('  - toxicityClass:', productData.toxicityClass);
      console.log('  - environmentalClass:', productData.environmentalClass);
      console.log('  - unit:', productData.unit);
      console.log('  - expirationDate:', productData.expirationDate);

      const url = editingProduct 
        ? `http://localhost:5001/api/chemical-products/${editingProduct._id}`
        : 'http://localhost:5001/api/chemical-products';
      
      const method = editingProduct ? 'PUT' : 'POST';
      
      console.log('🌐 Debug ProductFormModal - URL:', url);
      console.log('🔧 Debug ProductFormModal - Método:', method);
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      console.log('📡 Debug ProductFormModal - Status da resposta:', response.status);
      console.log('📡 Debug ProductFormModal - Response OK:', response.ok);

      if (!response.ok) {
        const errorData = await response.json();
        console.log('❌ Debug ProductFormModal - Erro da API:', errorData);
        throw new Error(errorData.message || 'Erro ao salvar produto');
      }
      
      const responseData = await response.json();
      console.log('✅ Debug ProductFormModal - Produto salvo com sucesso:', responseData);
      
      await loadChemicalProducts();
      setShowProductModal(false);
      setEditingProduct(null);
      
      toast.success(editingProduct ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!');
      
    } catch (error: any) {
      console.error('❌ Debug ProductFormModal - Erro ao salvar produto:', error);
      console.error('❌ Debug ProductFormModal - Stack trace:', error.stack);
      setSubmitError(error.message || 'Erro interno do servidor');
      toast.error('Erro ao salvar produto: ' + (error.message || 'Erro interno'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Se o modal não deve ser exibido, retorna null
  if (!showProductModal) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho do Modal */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            {editingProduct ? 'Editar Produto' : 'Novo Produto Químico'}
          </h2>
          <button
            onClick={() => {
              setShowProductModal(false);
              setEditingProduct(null);
              setErrors({});
              setSubmitError('');
            }}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Mensagem de Erro Geral */}
          {submitError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-sm">{submitError}</p>
            </div>
          )}

          {/* Informações Básicas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Produto *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ex: Roundup Original"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as 'defensivo' | 'fertilizante' | 'herbicida' | 'fungicida' | 'inseticida' | 'acaricida' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option key="defensivo" value="defensivo">Defensivo</option>
                <option key="fertilizante" value="fertilizante">Fertilizante</option>
                <option key="herbicida" value="herbicida">Herbicida</option>
                <option key="fungicida" value="fungicida">Fungicida</option>
                <option key="inseticida" value="inseticida">Inseticida</option>
                <option key="acaricida" value="acaricida">Acaricida</option>
              </select>
              {errors.unit && <p className="text-red-500 text-xs mt-1">{errors.unit}</p>}
            </div>
          </div>

          {/* Princípio Ativo e Concentração */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Princípio Ativo *
              </label>
              <input
                type="text"
                value={formData.activeIngredient}
                onChange={(e) => setFormData({ ...formData, activeIngredient: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.activeIngredient ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ex: Glifosato"
              />
              {errors.activeIngredient && <p className="text-red-500 text-xs mt-1">{errors.activeIngredient}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Concentração *
              </label>
              <input
                type="text"
                value={formData.concentration}
                onChange={(e) => setFormData({ ...formData, concentration: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.concentration ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ex: 480 g/L"
              />
              {errors.concentration && <p className="text-red-500 text-xs mt-1">{errors.concentration}</p>}
            </div>
          </div>

          {/* Fabricante e Registro MAPA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fabricante *
              </label>
              <input
                type="text"
                value={formData.manufacturer}
                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.manufacturer ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ex: Monsanto"
              />
              {errors.manufacturer && <p className="text-red-500 text-xs mt-1">{errors.manufacturer}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de Registro *
              </label>
              <input
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.registrationNumber ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Ex: 12345678901"
              />
              {errors.registrationNumber && <p className="text-red-500 text-xs mt-1">{errors.registrationNumber}</p>}
            </div>
          </div>

          {/* Classificações */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Classificação Toxicológica *
              </label>
              <select
                value={formData.toxicityClass}
                onChange={(e) => setFormData({ ...formData, toxicityClass: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.toxicityClass ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option key="select-toxicity" value="">Selecione...</option>
                <option key="toxicity-I" value="I">I - Extremamente Tóxico</option>
                <option key="toxicity-II" value="II">II - Altamente Tóxico</option>
                <option key="toxicity-III" value="III">III - Medianamente Tóxico</option>
                <option key="toxicity-IV" value="IV">IV - Pouco Tóxico</option>
              </select>
              {errors.toxicityClass && <p className="text-red-500 text-xs mt-1">{errors.toxicityClass}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Classificação Ambiental *
              </label>
              <select
                value={formData.environmentalClass}
                onChange={(e) => setFormData({ ...formData, environmentalClass: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.environmentalClass ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option key="select-environmental" value="">Selecione...</option>
                <option key="environmental-I" value="I">I - Produto Altamente Perigoso</option>
                <option key="environmental-II" value="II">II - Produto Muito Perigoso</option>
                <option key="environmental-III" value="III">III - Produto Perigoso</option>
                <option key="environmental-IV" value="IV">IV - Produto Pouco Perigoso</option>
              </select>
              {errors.environmentalClass && <p className="text-red-500 text-xs mt-1">{errors.environmentalClass}</p>}
            </div>
          </div>

          {/* Informações de Estoque */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unidade *
              </label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.unit ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option key="unit-litro" value="litro">Litros (L)</option>
                <option key="unit-kg" value="kg">Quilogramas (kg)</option>
                <option key="unit-g" value="g">Gramas (g)</option>
                <option key="unit-ml" value="ml">Mililitros (ml)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estoque Atual
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.currentStock}
                onChange={(e) => setFormData({ ...formData, currentStock: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.currentStock ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              {errors.currentStock && <p className="text-red-500 text-xs mt-1">{errors.currentStock}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estoque Mínimo
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.minStock ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              {errors.minStock && <p className="text-red-500 text-xs mt-1">{errors.minStock}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estoque Máximo
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.maxStock}
                onChange={(e) => setFormData({ ...formData, maxStock: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.maxStock ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              {errors.maxStock && <p className="text-red-500 text-xs mt-1">{errors.maxStock}</p>}
            </div>
          </div>

          {/* Custo e Data de Validade */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custo (R$)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.cost ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              {errors.cost && <p className="text-red-500 text-xs mt-1">{errors.cost}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data de Validade *
              </label>
              <input
                type="date"
                value={formData.expirationDate}
                onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.expirationDate ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.expirationDate && <p className="text-red-500 text-xs mt-1">{errors.expirationDate}</p>}
            </div>
          </div>

          {/* Lote e Período de Carência */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lote
              </label>
              <input
                type="text"
                value={formData.batchNumber}
                onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: L2024001"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Período de Carência (dias)
              </label>
              <input
                type="number"
                min="0"
                value={formData.carencyPeriod}
                onChange={(e) => setFormData({ ...formData, carencyPeriod: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: 7"
              />
            </div>
          </div>

          {/* Fornecedor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fornecedor (Opcional)
            </label>
            <input
              type="text"
              value={formData.supplier}
              onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Nome do fornecedor (opcional)"
            />
          </div>

          {/* Condições de Armazenamento */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Condições de Armazenamento
            </label>
            <textarea
              value={formData.storageConditions}
              onChange={(e) => setFormData({ ...formData, storageConditions: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Descreva as condições ideais de armazenamento..."
            />
          </div>

          {/* Instruções de Segurança */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Instruções de Segurança
            </label>
            <textarea
              value={formData.safetyInstructions}
              onChange={(e) => setFormData({ ...formData, safetyInstructions: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Instruções de segurança para manuseio..."
            />
          </div>

          {/* Instruções de Aplicação */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Instruções de Aplicação
            </label>
            <textarea
              value={formData.applicationInstructions}
              onChange={(e) => setFormData({ ...formData, applicationInstructions: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Como aplicar o produto..."
            />
          </div>

          {/* Observações */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Observações
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Observações adicionais..."
            />
          </div>

          {/* Botões de Ação */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={() => {
                setShowProductModal(false);
                setEditingProduct(null);
                setErrors({});
                setSubmitError('');
              }}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Salvando...</span>
                </>
              ) : (
                <span>{editingProduct ? 'Atualizar' : 'Salvar'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}