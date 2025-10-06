import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { AgronomicRecipe, ChemicalProduct, CreateAgronomicRecipeData, UpdateAgronomicRecipeData } from '../types';
import { api } from '../services/api';
import { toast } from 'sonner';

/**
 * Interface para os produtos da receita
 */
interface RecipeProduct {
  product: string;
  dosage: number;
  unit: string;
}

/**
 * Props do componente RecipeModal
 */
interface RecipeModalProps {
  recipe: AgronomicRecipe | null;
  chemicalProducts: ChemicalProduct[];
  onClose: () => void;
  onSave: () => void;
}

/**
 * Modal para criação e edição de receitas agronômicas
 * Permite configurar todos os campos necessários para uma receita
 */
const RecipeModal: React.FC<RecipeModalProps> = ({ recipe, chemicalProducts, onClose, onSave }) => {
  // Estados do formulário
  // Função para obter o ID do usuário logado
  const getUserId = () => {
    try {
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      return userData._id || '68db0864f3b55dbb0fdaa21e'; // Fallback para admin padrão
    } catch (error) {
      console.error('Erro ao obter ID do usuário:', error);
      return '68db0864f3b55dbb0fdaa21e'; // Fallback para admin padrão
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    targetPest: '',
    crop: '',
    growthStage: 'desenvolvimento',
    applicationMethod: 'pulverização',
    waterVolume: 100,
    applicationInterval: 7,
    maxApplications: 1,
    carencyPeriod: 0,
    weatherConditions: {
      minTemperature: 0,
      maxTemperature: 35,
      maxWindSpeed: 10,
      maxHumidity: 80,
      rainRestriction: 24
    },
    safetyInstructions: '',
    applicationInstructions: '',
    technician: getUserId(), // ID do usuário logado
    notes: ''
  });
  
  const [products, setProducts] = useState<RecipeProduct[]>([{
    product: '',
    dosage: 50,
    unit: 'ml/ha'
  }]);
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Carregar dados da receita se estiver editando
  useEffect(() => {
    if (recipe) {
      setFormData({
        name: recipe.name || '',
        description: recipe.description || '',
        targetPest: recipe.targetPest || '',
        crop: recipe.crop || '',
        growthStage: recipe.growthStage || '',
        applicationMethod: recipe.applicationMethod || 'pulverizacao',
        waterVolume: recipe.waterVolume || 0,
        applicationInterval: recipe.applicationInterval || 0,
        maxApplications: recipe.maxApplications || 1,
        carencyPeriod: recipe.carencyPeriod || 0,
        weatherConditions: {
          minTemperature: recipe.weatherConditions?.minTemperature || 0,
          maxTemperature: recipe.weatherConditions?.maxTemperature || 35,
          maxWindSpeed: recipe.weatherConditions?.maxWindSpeed || 10,
          maxHumidity: recipe.weatherConditions?.maxHumidity || 80,
          rainRestriction: recipe.weatherConditions?.rainRestriction || 24
        },
        safetyInstructions: recipe.safetyInstructions || '',
        applicationInstructions: recipe.applicationInstructions || '',
        technician: typeof recipe.technician === 'object' ? recipe.technician._id : recipe.technician || '',
        notes: recipe.notes || ''
      });
      
      if (recipe.products && recipe.products.length > 0) {
        setProducts(recipe.products.map(p => ({
          product: typeof p.product === 'object' ? p.product._id : p.product,
          dosage: p.dosage,
          unit: p.unit
        })));
      }
    }
  }, [recipe]);

  /**
   * Atualiza os dados do formulário
   */
  const handleInputChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev] as any,
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    
    // Limpar erro do campo
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  /**
   * Adiciona um novo produto à receita
   */
  const addProduct = () => {
    setProducts(prev => [...prev, {
      product: '',
      dosage: 50,
      unit: 'ml/ha'
    }]);
  };

  /**
   * Remove um produto da receita
   */
  const removeProduct = (index: number) => {
    if (products.length > 1) {
      setProducts(prev => prev.filter((_, i) => i !== index));
    }
  };

  /**
   * Atualiza os dados de um produto
   */
  const updateProduct = (index: number, field: keyof RecipeProduct, value: any) => {
    setProducts(prev => prev.map((product, i) => 
      i === index ? { ...product, [field]: value } : product
    ));
  };

  /**
   * Valida os dados do formulário
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }
    
    if (!formData.targetPest.trim()) {
      newErrors.targetPest = 'Praga/doença alvo é obrigatória';
    }
    
    if (!formData.crop.trim()) {
      newErrors.crop = 'Cultura é obrigatória';
    }
    
    if (!formData.growthStage.trim()) {
      newErrors.growthStage = 'Estágio de crescimento é obrigatório';
    }
    
    if (!formData.applicationMethod.trim()) {
      newErrors.applicationMethod = 'Método de aplicação é obrigatório';
    }
    
    if (!formData.technician.trim()) {
      newErrors.technician = 'Técnico responsável é obrigatório';
    }
    
    if (formData.waterVolume <= 0) {
      newErrors.waterVolume = 'Volume de água deve ser maior que zero';
    }
    
    if (formData.applicationInterval <= 0) {
      newErrors.applicationInterval = 'Intervalo de aplicação deve ser maior que zero';
    }
    
    if (formData.maxApplications <= 0) {
      newErrors.maxApplications = 'Número máximo de aplicações deve ser maior que zero';
    }
    
    // Validar produtos
    products.forEach((product, index) => {
      if (!product.product) {
        newErrors[`product_${index}`] = 'Produto é obrigatório';
      }
      if (product.dosage <= 0) {
        newErrors[`dosage_${index}`] = 'Dosagem deve ser maior que zero';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Salva a receita (criar ou atualizar)
   */
  const handleSave = async () => {
    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário');
      return;
    }

    setLoading(true);
    try {
      const recipeData = {
        ...formData,
        products: products.map(p => ({
          product: p.product,
          dosage: p.dosage,
          unit: p.unit
        }))
      };

      if (recipe) {
        // Atualizar receita existente
        await api.put(`/agronomic-recipes/${recipe._id}`, recipeData);
        toast.success('Receita atualizada com sucesso!');
      } else {
        // Criar nova receita
        await api.post('/agronomic-recipes', recipeData);
        toast.success('Receita criada com sucesso!');
      }
      
      onSave();
    } catch (error: any) {
      console.error('Erro ao salvar receita:', error);
      const message = error.response?.data?.message || 'Erro ao salvar receita';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Envia a receita para aprovação (muda status de 'rascunho' para 'pendente_aprovacao')
   */
  const handleSubmitForApproval = async () => {
    if (!recipe || !recipe._id) {
      toast.error('Receita não encontrada');
      return;
    }

    if (!validateForm()) {
      toast.error('Por favor, corrija os erros no formulário antes de enviar para aprovação');
      return;
    }

    setLoading(true);
    try {
      await api.patch(`/agronomic-recipes/${recipe._id}/submit-for-approval`);
      toast.success('Receita enviada para aprovação com sucesso!');
      onSave(); // Atualiza a lista de receitas
    } catch (error: any) {
      console.error('Erro ao enviar receita para aprovação:', error);
      const message = error.response?.data?.message || 'Erro ao enviar receita para aprovação';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho do modal */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">
            {recipe ? 'Editar Receita' : 'Nova Receita'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conteúdo do modal */}
        <div className="p-6 space-y-6">
          {/* Informações básicas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome da Receita *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: Controle de pulgão em framboesa"
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cultura *
              </label>
              <select
                value={formData.crop}
                onChange={(e) => handleInputChange('crop', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.crop ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option key="crop-empty" value="">Selecione a cultura</option>
                <option key="crop-framboesa" value="framboesa">Framboesa</option>
                <option key="crop-morango" value="morango">Morango</option>
                <option key="crop-mirtilo" value="mirtilo">Mirtilo</option>
                <option key="crop-amora" value="amora">Amora</option>
              </select>
              {errors.crop && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.crop}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Descreva o objetivo e aplicação da receita"
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Praga/Doença Alvo *
              </label>
              <input
                type="text"
                value={formData.targetPest}
                onChange={(e) => handleInputChange('targetPest', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.targetPest ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ex: Pulgão, Ácaro, Oídio"
              />
              {errors.targetPest && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.targetPest}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estágio de Crescimento *
              </label>
              <select
                value={formData.growthStage}
                onChange={(e) => handleInputChange('growthStage', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.growthStage ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option key="growth-empty" value="">Selecione o estágio</option>
                <option key="growth-plantio" value="plantio">Plantio</option>
                <option key="growth-desenvolvimento" value="desenvolvimento">Desenvolvimento</option>
                <option key="growth-floracao" value="floração">Floração</option>
                <option key="growth-frutificacao" value="frutificação">Frutificação</option>
                <option key="growth-colheita" value="colheita">Colheita</option>
                <option key="growth-pos-colheita" value="pós-colheita">Pós-colheita</option>
              </select>
              {errors.growthStage && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.growthStage}
                </p>
              )}
            </div>
          </div>

          {/* Produtos químicos */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Produtos Químicos *
              </label>
              <button
                type="button"
                onClick={addProduct}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
              >
                <Plus className="w-4 h-4" />
                Adicionar Produto
              </button>
            </div>
            
            <div className="space-y-3">
              {products.map((product, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 border border-gray-200 rounded-lg">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Produto
                    </label>
                    <select
                      value={product.product}
                      onChange={(e) => updateProduct(index, 'product', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${
                        errors[`product_${index}`] ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option key="product-empty" value="">Selecione o produto</option>
                      {chemicalProducts.map((cp) => (
                        <option key={cp._id} value={cp._id}>
                          {cp.name} - {cp.activeIngredient}
                        </option>
                      ))}
                    </select>
                    {errors[`product_${index}`] && (
                      <p className="text-red-500 text-xs mt-1">{errors[`product_${index}`]}</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Dosagem
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={product.dosage}
                      onChange={(e) => updateProduct(index, 'dosage', parseFloat(e.target.value) || 0)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm ${
                        errors[`dosage_${index}`] ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors[`dosage_${index}`] && (
                      <p className="text-red-500 text-xs mt-1">{errors[`dosage_${index}`]}</p>
                    )}
                  </div>
                  
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Unidade
                      </label>
                      <select
                        value={product.unit}
                        onChange={(e) => updateProduct(index, 'unit', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      >
                        <option key="unit-ml-ha" value="ml/ha">ml/ha</option>
                        <option key="unit-l-ha" value="l/ha">l/ha</option>
                        <option key="unit-g-ha" value="g/ha">g/ha</option>
                        <option key="unit-kg-ha" value="kg/ha">kg/ha</option>
                        <option key="unit-ml-100l" value="ml/100l">ml/100l</option>
                        <option key="unit-g-100l" value="g/100l">g/100l</option>
                      </select>
                    </div>
                    
                    {products.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeProduct(index)}
                        className="text-red-600 hover:text-red-700 p-2"
                        title="Remover produto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Parâmetros de aplicação */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Volume de Água (L/ha) *
              </label>
              <input
                type="number"
                min="0"
                value={formData.waterVolume}
                onChange={(e) => handleInputChange('waterVolume', parseFloat(e.target.value) || 0)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.waterVolume ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.waterVolume && (
                <p className="text-red-500 text-xs mt-1">{errors.waterVolume}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Intervalo (dias) *
              </label>
              <input
                type="number"
                min="1"
                value={formData.applicationInterval}
                onChange={(e) => handleInputChange('applicationInterval', parseInt(e.target.value) || 0)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.applicationInterval ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.applicationInterval && (
                <p className="text-red-500 text-xs mt-1">{errors.applicationInterval}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Máx. Aplicações *
              </label>
              <input
                type="number"
                min="1"
                value={formData.maxApplications}
                onChange={(e) => handleInputChange('maxApplications', parseInt(e.target.value) || 1)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.maxApplications ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.maxApplications && (
                <p className="text-red-500 text-xs mt-1">{errors.maxApplications}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Método de Aplicação *
              </label>
              <select
                value={formData.applicationMethod}
                onChange={(e) => handleInputChange('applicationMethod', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.applicationMethod ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option key="method-empty" value="">Selecione o método</option>
                <option key="method-pulverizacao" value="pulverização">Pulverização</option>
                <option key="method-irrigacao" value="irrigação">Irrigação</option>
                <option key="method-solo" value="solo">Solo</option>
                <option key="method-foliar" value="foliar">Foliar</option>
                <option key="method-tratamento-sementes" value="tratamento_sementes">Tratamento de Sementes</option>
              </select>
              {errors.applicationMethod && (
                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.applicationMethod}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Período de Carência (dias)
              </label>
              <input
                type="number"
                min="0"
                value={formData.carencyPeriod}
                onChange={(e) => handleInputChange('carencyPeriod', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Condições climáticas */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Condições Climáticas</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Temp. Mín. (°C)
                </label>
                <input
                  type="number"
                  value={formData.weatherConditions.minTemperature}
                  onChange={(e) => handleInputChange('weatherConditions.minTemperature', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Temp. Máx. (°C)
                </label>
                <input
                  type="number"
                  value={formData.weatherConditions.maxTemperature}
                  onChange={(e) => handleInputChange('weatherConditions.maxTemperature', parseFloat(e.target.value) || 35)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vento Máx. (km/h)
                </label>
                <input
                  type="number"
                  value={formData.weatherConditions.maxWindSpeed}
                  onChange={(e) => handleInputChange('weatherConditions.maxWindSpeed', parseFloat(e.target.value) || 10)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Instruções */}
          {/* Campo do Técnico Responsável */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Técnico Responsável *
            </label>
            <input
              type="text"
              value={formData.technician}
              onChange={(e) => handleInputChange('technician', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.technician ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Nome do técnico responsável pela receita"
            />
            {errors.technician && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.technician}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Instruções de Segurança
              </label>
              <textarea
                value={formData.safetyInstructions}
                onChange={(e) => handleInputChange('safetyInstructions', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="EPIs necessários, cuidados especiais..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Instruções de Aplicação
              </label>
              <textarea
                value={formData.applicationInstructions}
                onChange={(e) => handleInputChange('applicationInstructions', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Como preparar a calda, técnica de aplicação..."
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Observações adicionais sobre a receita"
            />
          </div>
        </div>

        {/* Rodapé do modal */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : (
              <Save className="w-4 h-4" />
            )}
            {loading ? 'Salvando...' : 'Salvar Receita'}
          </button>
          {/* Botão Enviar para Aprovação - só aparece para receitas existentes com status 'rascunho' */}
          {recipe && recipe.status === 'rascunho' && (
            <button
              onClick={handleSubmitForApproval}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <CheckCircle className="w-4 h-4" />
              )}
              Enviar para Aprovação
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeModal;