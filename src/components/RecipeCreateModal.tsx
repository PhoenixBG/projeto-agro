import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { ChemicalProduct } from '../types';

/**
 * Interface para os produtos selecionados na receita
 */
interface RecipeProduct {
  productId: string;
  productName: string;
  dosage: number;
  unit: string;
}

/**
 * Interface para os dados do formulário de receita
 */
interface RecipeFormData {
  name: string;
  description: string;
  objective: string;
  products: RecipeProduct[];
  applicationInstructions: string;
  waitingPeriod: number;
  observations: string;
}

/**
 * Props do componente RecipeCreateModal
 */
interface RecipeCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecipeCreated: () => void;
}

/**
 * Modal para cadastro de receitas agronômicas
 * Permite criar receitas utilizando produtos químicos existentes
 */
const RecipeCreateModal: React.FC<RecipeCreateModalProps> = ({
  isOpen,
  onClose,
  onRecipeCreated
}) => {
  // Estados do componente
  const [loading, setLoading] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [chemicalProducts, setChemicalProducts] = useState<ChemicalProduct[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Dados do formulário
  const [formData, setFormData] = useState<RecipeFormData>({
    name: '',
    description: '',
    objective: '',
    products: [],
    applicationInstructions: '',
    waitingPeriod: 0,
    observations: ''
  });

  /**
   * Carrega a lista de produtos químicos disponíveis
   */
  const loadChemicalProducts = async () => {
    try {
      console.log('🔄 RecipeCreateModal: Iniciando carregamento de produtos químicos');
      setLoadingProducts(true);
      const token = localStorage.getItem('authToken');
      console.log('🔑 RecipeCreateModal: Token para carregar produtos:', token ? 'Presente' : 'Ausente');
      
      const response = await fetch('http://localhost:5001/api/chemical-products', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('📡 RecipeCreateModal: Resposta da API de produtos:', response.status, response.statusText);

      if (!response.ok) {
        throw new Error('Erro ao carregar produtos químicos');
      }

      const data = await response.json();
      console.log('📦 RecipeCreateModal: Produtos carregados:', data.data?.length || 0, 'produtos');
      console.log('📋 RecipeCreateModal: Lista de produtos:', data.data);
      setChemicalProducts(data.data || []);
    } catch (error) {
      console.error('❌ RecipeCreateModal: Erro ao carregar produtos químicos:', error);
      toast.error('Erro ao carregar produtos químicos');
    } finally {
      setLoadingProducts(false);
      console.log('✅ RecipeCreateModal: Carregamento de produtos finalizado');
    }
  };

  /**
   * Adiciona um novo produto à receita
   */
  const addProduct = () => {
    setFormData(prev => ({
      ...prev,
      products: [...prev.products, {
        productId: '',
        productName: '',
        dosage: 0,
        unit: 'l/ha' // Usar 'l/ha' minúsculo conforme enum do backend
      }]
    }));
  };

  /**
   * Remove um produto da receita
   */
  const removeProduct = (index: number) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.filter((_, i) => i !== index)
    }));
  };

  /**
   * Atualiza os dados de um produto específico
   */
  const updateProduct = (index: number, field: keyof RecipeProduct, value: any) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products.map((product, i) => {
        if (i === index) {
          const updatedProduct = { ...product, [field]: value };
          
          // Se mudou o produto, atualiza o nome também
          if (field === 'productId') {
            const selectedProduct = chemicalProducts.find(p => p._id === value);
            updatedProduct.productName = selectedProduct?.name || '';
          }
          
          return updatedProduct;
        }
        return product;
      })
    }));
  };

  /**
   * Valida os dados do formulário
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome da receita é obrigatório';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }

    if (!formData.objective.trim()) {
      newErrors.objective = 'Objetivo é obrigatório';
    }

    if (formData.products.length === 0) {
      newErrors.products = 'Adicione pelo menos um produto';
    }

    // Valida cada produto
    formData.products.forEach((product, index) => {
      if (!product.productId) {
        newErrors[`product_${index}_id`] = 'Selecione um produto';
      }
      if (!product.dosage || product.dosage <= 0) {
        newErrors[`product_${index}_dosage`] = 'Dosagem deve ser maior que zero';
      }
    });

    if (!formData.applicationInstructions.trim()) {
      newErrors.applicationInstructions = 'Instruções de aplicação são obrigatórias';
    }

    if (formData.waitingPeriod < 0) {
      newErrors.waitingPeriod = 'Período de carência não pode ser negativo';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Função para renovar token automaticamente em caso de expiração
   */
  const renewTokenIfNeeded = async (): Promise<string | null> => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.log('🔄 RecipeCreateModal: Nenhum token encontrado, fazendo login automático...');
        // Fazer login automático com credenciais do admin
        const loginResponse = await fetch('http://localhost:5001/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: 'admin@sistema.com',
            password: 'admin123'
          })
        });

        if (loginResponse.ok) {
          const loginData = await loginResponse.json();
          if (loginData.success && loginData.data?.token) {
            localStorage.setItem('authToken', loginData.data.token);
            console.log('✅ RecipeCreateModal: Token renovado com sucesso');
            return loginData.data.token;
          }
        }
        throw new Error('Falha ao renovar token');
      }
      return token;
    } catch (error) {
      console.error('❌ RecipeCreateModal: Erro ao renovar token:', error);
      return null;
    }
  };

  /**
   * Submete o formulário para criar a receita
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log('🚀 RecipeCreateModal: Iniciando criação de receita');
    console.log('📋 RecipeCreateModal: Dados do formulário:', formData);
    
    if (!validateForm()) {
      console.log('❌ RecipeCreateModal: Validação do formulário falhou');
      return;
    }

    try {
      setLoading(true);
      
      // Tentar obter ou renovar token
      let token = await renewTokenIfNeeded();
      if (!token) {
        console.log('❌ RecipeCreateModal: Falha ao obter token');
        toast.error('Erro de autenticação. Tente novamente.');
        return;
      }
      
      console.log('✅ RecipeCreateModal: Token obtido com sucesso');
      
      // Preparar dados no formato esperado pelo modelo AgronomicRecipe
      const recipeData = {
        name: formData.name,
        description: formData.description,
        targetPest: formData.objective, // Mapear objetivo para targetPest
        crop: 'Framboesa', // Cultura padrão
        growthStage: 'floração', // Valor correto da enumeração: ['plantio', 'desenvolvimento', 'floração', 'frutificação', 'colheita', 'pós-colheita']
        applicationMethod: 'foliar', // Valor correto da enumeração: ['pulverização', 'irrigação', 'solo', 'foliar', 'tratamento_sementes']
        products: formData.products.map(product => ({
          product: product.productId, // Usar o productId correto
          dosage: product.dosage,
          unit: product.unit || 'ml/ha' // Unidades válidas: ['ml/ha', 'l/ha', 'g/ha', 'kg/ha', 'ml/100l', 'g/100l']
        })),
        waterVolume: 100, // Volume padrão de água (100L/ha)
        applicationInstructions: formData.applicationInstructions,
        carencyPeriod: formData.waitingPeriod, // Mapear waitingPeriod para carencyPeriod
        technician: localStorage.getItem('userId') || '68db0864f3b55dbb0fdaa21e', // ID do usuário logado ou fallback
        notes: formData.observations,
        status: 'pendente_aprovacao' // Valores válidos: ['rascunho', 'pendente_aprovacao', 'aprovada', 'rejeitada', 'inativa']
      };

      console.log('📤 RecipeCreateModal: Dados sendo enviados:', JSON.stringify(recipeData, null, 2)); // Log para debugging
      console.log('🔑 RecipeCreateModal: Token sendo usado:', token);
      console.log('🌐 RecipeCreateModal: URL da requisição:', 'http://localhost:5001/api/agronomic-recipes');
        
        const response = await fetch('http://localhost:5001/api/agronomic-recipes', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(recipeData)
      });
      
      console.log('📡 RecipeCreateModal: Status da resposta:', response.status);
      console.log('📡 RecipeCreateModal: Headers da resposta:', response.headers);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('❌ RecipeCreateModal: Erro da API:', errorData);
        
        // Tratamento específico para diferentes tipos de erro
        if (response.status === 401) {
          // Token expirado, tentar renovar uma vez
          console.log('🔄 RecipeCreateModal: Token expirado, tentando renovar...');
          token = await renewTokenIfNeeded();
          if (token) {
            // Tentar novamente com o novo token
            const retryResponse = await fetch('http://localhost:5001/api/agronomic-recipes', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(recipeData)
            });
            
            if (retryResponse.ok) {
              toast.success('Receita criada com sucesso!');
              onRecipeCreated();
              handleClose();
              return;
            } else {
              const retryErrorData = await retryResponse.json();
              throw new Error(retryErrorData.message || 'Erro ao criar receita após renovação do token');
            }
          } else {
            throw new Error('Falha na autenticação. Faça login novamente.');
          }
        } else if (response.status === 400) {
          // Erro de validação
          throw new Error(errorData.message || 'Dados inválidos. Verifique os campos preenchidos.');
        } else if (response.status === 404) {
          // Produto não encontrado
          throw new Error('Um ou mais produtos selecionados não foram encontrados.');
        } else if (response.status >= 500) {
          // Erro do servidor
          throw new Error('Erro interno do servidor. Tente novamente mais tarde.');
        } else {
          throw new Error(errorData.message || `Erro HTTP ${response.status}`);
        }
      }

      console.log('✅ RecipeCreateModal: Receita criada com sucesso');
      toast.success('Receita criada com sucesso!');
      onRecipeCreated();
      handleClose();
    } catch (error) {
      console.error('❌ RecipeCreateModal: Erro ao criar receita:', error);
      
      // Exibir mensagem de erro específica
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao criar receita';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fecha o modal e limpa os dados
   */
  const handleClose = () => {
    setFormData({
      name: '',
      description: '',
      objective: '',
      products: [],
      applicationInstructions: '',
      waitingPeriod: 0,
      observations: ''
    });
    setErrors({});
    onClose();
  };

  // Carrega produtos químicos quando o modal abre
  useEffect(() => {
    console.log('🔄 RecipeCreateModal: useEffect executado, isOpen:', isOpen);
    if (isOpen) {
      console.log('🚀 RecipeCreateModal: Modal aberto, carregando produtos...');
      loadChemicalProducts();
    }
  }, [isOpen]);

  console.log('🎭 RecipeCreateModal: Renderizando componente, isOpen:', isOpen);
  console.log('🔥 Props recebidas:', { isOpen, onClose: !!onClose, onRecipeCreated: !!onRecipeCreated });
  console.log('🔍 RecipeCreateModal: Produtos químicos carregados:', chemicalProducts.length);
  console.log('📊 RecipeCreateModal: Estado do loading:', loading, loadingProducts);

  if (!isOpen) {
    console.log('❌ RecipeCreateModal: Modal fechado, não renderizando');
    return null;
  }

  console.log('✅ RecipeCreateModal: Modal aberto, renderizando interface');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">
            Cadastrar Nova Receita
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informações Básicas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Receita *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Receita para Controle de Pragas"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Objetivo *
              </label>
              <input
                type="text"
                value={formData.objective}
                onChange={(e) => setFormData(prev => ({ ...prev, objective: e.target.value }))}
                placeholder="Ex: Controle de fungos e pragas"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.objective ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.objective && (
                <p className="mt-1 text-sm text-red-600">{errors.objective}</p>
              )}
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              placeholder="Descreva a receita e suas aplicações..."
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Produtos */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Produtos Químicos *
              </label>
              <button
                type="button"
                onClick={addProduct}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                disabled={loadingProducts}
              >
                <Plus className="h-4 w-4 mr-1" />
                Adicionar Produto
              </button>
            </div>

            {errors.products && (
              <p className="mb-2 text-sm text-red-600">{errors.products}</p>
            )}

            {formData.products.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhum produto adicionado. Clique em "Adicionar Produto" para começar.
              </div>
            ) : (
              <div className="space-y-4">
                {formData.products.map((product, index) => (
                  <div key={`product-form-${index}-${product.productId || index}`} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-sm font-medium text-gray-700">
                        Produto {index + 1}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeProduct(index)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Produto *
                        </label>
                        <select
                          value={product.productId}
                          onChange={(e) => updateProduct(index, 'productId', e.target.value)}
                          className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors[`product_${index}_id`] ? 'border-red-300' : 'border-gray-300'
                          }`}
                          disabled={loadingProducts}
                        >
                          <option key="product-empty" value="">Selecione um produto</option>
                          {chemicalProducts.map(chemProduct => (
                            <option key={chemProduct._id} value={chemProduct._id}>
                              {chemProduct.name}
                            </option>
                          ))}
                        </select>
                        {errors[`product_${index}_id`] && (
                          <p className="mt-1 text-xs text-red-600">{errors[`product_${index}_id`]}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Dosagem *
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          value={product.dosage || ''}
                          onChange={(e) => updateProduct(index, 'dosage', parseFloat(e.target.value) || 0)}
                          placeholder="0.0"
                          className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors[`product_${index}_dosage`] ? 'border-red-300' : 'border-gray-300'
                          }`}
                        />
                        {errors[`product_${index}_dosage`] && (
                          <p className="mt-1 text-xs text-red-600">{errors[`product_${index}_dosage`]}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Unidade
                        </label>
                        <select
                          value={product.unit}
                          onChange={(e) => updateProduct(index, 'unit', e.target.value)}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option key="unit-l-ha" value="l/ha">L/ha</option>
                          <option key="unit-kg-ha" value="kg/ha">kg/ha</option>
                          <option key="unit-g-ha" value="g/ha">g/ha</option>
                          <option key="unit-ml-ha" value="ml/ha">ml/ha</option>
                          <option key="unit-ml-100l" value="ml/100l">ml/100L</option>
                          <option key="unit-g-100l" value="g/100l">g/100L</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Instruções e Período */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Instruções de Aplicação *
              </label>
              <textarea
                value={formData.applicationInstructions}
                onChange={(e) => setFormData(prev => ({ ...prev, applicationInstructions: e.target.value }))}
                rows={4}
                placeholder="Descreva como aplicar a receita..."
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.applicationInstructions ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              {errors.applicationInstructions && (
                <p className="mt-1 text-sm text-red-600">{errors.applicationInstructions}</p>
              )}
            </div>

            <div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Período de Carência (dias)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.waitingPeriod || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, waitingPeriod: parseInt(e.target.value) || 0 }))}
                  placeholder="0"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.waitingPeriod ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.waitingPeriod && (
                  <p className="mt-1 text-sm text-red-600">{errors.waitingPeriod}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações
                </label>
                <textarea
                  value={formData.observations}
                  onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
                  rows={3}
                  placeholder="Observações adicionais..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || loadingProducts}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Receita
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecipeCreateModal;