import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, X, Beaker, AlertTriangle, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { AgronomicRecipe, ChemicalProduct } from '../types';
import RecipeCreateModal from './RecipeCreateModal';

/**
 * Modal para agendamento de aplicações
 * Permite selecionar receita, data, horário e área para aplicação
 */

interface ApplicationScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  selectedDate?: Date | null;
}

interface ScheduleFormData {
  recipeId: string;
  date: string;
  time: string;
  area: string;
  areaSize: number;
  location: string;
  observations: string;
  applicatorId: string;
  supervisorId: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

const ApplicationScheduleModal: React.FC<ApplicationScheduleModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  selectedDate
}) => {
  console.log('🚀 ApplicationScheduleModal renderizado - isOpen:', isOpen);
  const [formData, setFormData] = useState<ScheduleFormData>({
    recipeId: '',
    date: selectedDate ? selectedDate.toISOString().split('T')[0] : '',
    time: '06:00',
    area: '',
    areaSize: 0,
    location: '',
    observations: '',
    applicatorId: '',
    supervisorId: ''
  });

  const [recipes, setRecipes] = useState<AgronomicRecipe[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<AgronomicRecipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showRecipeModal, setShowRecipeModal] = useState(false);

  // Carregar dados iniciais
  useEffect(() => {
    if (isOpen) {
      loadInitialData();
      if (selectedDate) {
        setFormData(prev => ({
          ...prev,
          date: selectedDate.toISOString().split('T')[0]
        }));
      }
    }
  }, [isOpen, selectedDate]);

  // Carregar receita selecionada
  useEffect(() => {
    if (formData.recipeId) {
      const recipe = recipes.find(r => r._id === formData.recipeId);
      setSelectedRecipe(recipe || null);
    } else {
      setSelectedRecipe(null);
    }
  }, [formData.recipeId, recipes]);

  /**
   * Carrega receitas e usuários do backend
   */
  const loadInitialData = async () => {
    setLoadingData(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Token de autenticação não encontrado');
      }

      // Carregar receitas (rascunho e aprovadas para permitir agendamento)
      const recipesResponse = await fetch('http://localhost:5001/api/agronomic-recipes', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!recipesResponse.ok) {
        throw new Error('Erro ao carregar receitas');
      }

      const recipesData = await recipesResponse.json();
      setRecipes(recipesData.data || []);

      // Carregar usuários (aplicadores e supervisores)
      const usersResponse = await fetch('http://localhost:5001/api/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        console.log('Dados de usuários recebidos:', usersData);
        // Garantir que users seja sempre um array
        // A API retorna { success: true, data: { users: [...] } }
        const usersList = usersData.success && Array.isArray(usersData.data?.users) 
                         ? usersData.data.users 
                         : Array.isArray(usersData.data) 
                         ? usersData.data 
                         : [];
        setUsers(usersList);
        console.log('Lista de usuários definida:', usersList);
      } else {
        console.warn('Erro ao carregar usuários, usando array vazio');
        setUsers([]);
      }
    } catch (error: any) {
      console.error('Erro ao carregar dados:', error);
      toast.error(error.message || 'Erro ao carregar dados iniciais');
    } finally {
      setLoadingData(false);
    }
  };

  /**
   * Recarrega as receitas após criar uma nova
   */
  const handleRecipeCreated = () => {
    loadInitialData();
  };

  /**
   * Valida os dados do formulário
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.recipeId) {
      newErrors.recipeId = 'Selecione uma receita';
    }

    if (!formData.date) {
      newErrors.date = 'Selecione uma data';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.date = 'A data não pode ser anterior a hoje';
      }
    }

    if (!formData.time) {
      newErrors.time = 'Selecione um horário';
    }

    if (!formData.area.trim()) {
      newErrors.area = 'Informe o nome da área';
    }

    if (!formData.areaSize || formData.areaSize <= 0) {
      newErrors.areaSize = 'Informe o tamanho da área';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Informe a localização';
    }

    if (!formData.applicatorId) {
      newErrors.applicatorId = 'Selecione um aplicador';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Submete o formulário para agendar a aplicação
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        throw new Error('Token de autenticação não encontrado');
      }

      // Preparar dados para envio - mapeamento correto para o modelo Application
      const applicationData = {
        recipe: formData.recipeId, // Campo correto: recipe (não recipeId)
        applicationDate: new Date(`${formData.date}T${formData.time}:00.000Z`), // Data como objeto Date
        startTime: formData.time, // Horário de início no formato HH:MM
        endTime: formData.time, // Por enquanto, mesmo horário (pode ser ajustado depois)
        area: formData.areaSize, // Área em hectares (número)
        location: formData.location, // Localização como string
        crop: selectedRecipe?.targetCrop || 'framboesas', // Cultura da receita selecionada
        growthStage: selectedRecipe?.growthStage || 'desenvolvimento', // Estágio de crescimento
        targetPest: selectedRecipe?.targetPest || 'Pragas gerais', // Praga/doença alvo - não pode ser vazio
        applicationMethod: selectedRecipe?.applicationMethod || 'pulverização', // Método de aplicação
        equipment: 'Pulverizador', // Equipamento padrão (pode ser configurável)
        products: selectedRecipe?.products?.map(product => ({
          product: product.productId,
          dosageUsed: product.dosage,
          unit: product.unit,
          totalQuantityUsed: product.dosage * formData.areaSize
        })) || [], // Produtos da receita com cálculo de quantidade total
        waterVolume: formData.areaSize * 200, // Volume de água estimado (200L/ha)
        waterVolumePerHa: 200, // Volume padrão por hectare
        weatherConditions: {
          temperature: 25, // Valores padrão - podem ser obtidos de API meteorológica
          humidity: 60,
          windSpeed: 5
        },
        applicator: formData.applicatorId, // Aplicador - campo obrigatório
        supervisor: formData.supervisorId || null, // Supervisor - opcional
        technician: formData.applicatorId, // Técnico responsável (mesmo que aplicador por padrão) - campo obrigatório
        status: 'planejada', // Status correto conforme enum do modelo
        observations: formData.observations
      };

      // Validar campos obrigatórios antes do envio
      if (!applicationData.applicator) {
        throw new Error('Aplicador é obrigatório');
      }
      if (!applicationData.technician) {
        throw new Error('Técnico responsável é obrigatório');
      }
      if (!applicationData.targetPest) {
        throw new Error('Praga/doença alvo é obrigatória');
      }

      const response = await fetch('http://localhost:5001/api/applications', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(applicationData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao agendar aplicação');
      }

      const result = await response.json();
      toast.success('Aplicação agendada com sucesso!');
      onSuccess();
      handleClose();
    } catch (error: any) {
      console.error('Erro ao agendar aplicação:', error);
      toast.error(error.message || 'Erro ao agendar aplicação');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fecha o modal e limpa os dados
   */
  const handleClose = () => {
    setFormData({
      recipeId: '',
      date: '',
      time: '06:00',
      area: '',
      areaSize: 0,
      location: '',
      observations: '',
      applicatorId: '',
      supervisorId: ''
    });
    setSelectedRecipe(null);
    setErrors({});
    onClose();
  };

  /**
   * Calcula a quantidade total de produtos necessária
   */
  const calculateTotalQuantity = (dosage: number, unit: string): string => {
    if (!formData.areaSize || !dosage) return '0';
    const total = dosage * formData.areaSize;
    return `${total.toFixed(2)} ${unit}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900">Agendar Aplicação</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {loadingData ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Carregando dados...</span>
            </div>
          ) : (
            <>
              {/* Seleção de Receita */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Receita Agronômica *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      console.log('🔥 BOTÃO CADASTRAR RECEITA CLICADO!');
                      setShowRecipeModal(true);
                      console.log('🔥 showRecipeModal definido como true');
                    }}
                    className="px-3 py-1 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Cadastrar Receita
                  </button>
                </div>
                <select
                  value={formData.recipeId}
                  onChange={(e) => setFormData(prev => ({ ...prev, recipeId: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.recipeId ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option key="recipe-empty" value="">Selecione uma receita</option>
                  {recipes.map(recipe => (
                    <option key={recipe._id} value={recipe._id}>
                      {recipe.name} - {recipe.targetCrop}
                    </option>
                  ))}
                </select>
                {errors.recipeId && (
                  <p className="mt-1 text-sm text-red-600">{errors.recipeId}</p>
                )}
              </div>

              {/* Detalhes da Receita Selecionada */}
              {selectedRecipe && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Detalhes da Receita</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-blue-700 font-medium">Cultura:</span>
                      <span className="ml-2">{selectedRecipe.targetCrop}</span>
                    </div>
                    <div>
                      <span className="text-blue-700 font-medium">Praga/Doença:</span>
                      <span className="ml-2">{selectedRecipe.targetPest}</span>
                    </div>
                  </div>
                  
                  {selectedRecipe.products && selectedRecipe.products.length > 0 && (
                    <div className="mt-3">
                      <span className="text-blue-700 font-medium text-sm">Produtos:</span>
                      <div className="mt-2 space-y-2">
                        {selectedRecipe.products.map((product, index) => (
                          <div key={`product-${index}-${product.productId}`} className="bg-white rounded p-2 text-sm">
                            <div className="flex justify-between items-center">
                              <span className="font-medium">{product.productId}</span>
                              <span className="text-gray-600">
                                {product.dosage} {product.unit}
                                {formData.areaSize > 0 && (
                                  <span className="ml-2 text-blue-600">
                                    (Total: {calculateTotalQuantity(product.dosage, product.unit)})
                                  </span>
                                )}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Data e Horário */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    Data da Aplicação *
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.date ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  {errors.date && (
                    <p className="mt-1 text-sm text-red-600">{errors.date}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Clock className="h-4 w-4 inline mr-1" />
                    Horário *
                  </label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.time ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  {errors.time && (
                    <p className="mt-1 text-sm text-red-600">{errors.time}</p>
                  )}
                </div>
              </div>

              {/* Área */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome da Área *
                  </label>
                  <input
                    type="text"
                    value={formData.area}
                    onChange={(e) => setFormData(prev => ({ ...prev, area: e.target.value }))}
                    placeholder="Ex: Talhão A1"
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.area ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  {errors.area && (
                    <p className="mt-1 text-sm text-red-600">{errors.area}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tamanho (hectares) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={formData.areaSize || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, areaSize: parseFloat(e.target.value) || 0 }))}
                    placeholder="Ex: 5.2"
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.areaSize ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  {errors.areaSize && (
                    <p className="mt-1 text-sm text-red-600">{errors.areaSize}</p>
                  )}
                </div>
              </div>

              {/* Localização */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="h-4 w-4 inline mr-1" />
                  Localização *
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Ex: Fazenda São João, Setor Norte"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.location ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.location && (
                  <p className="mt-1 text-sm text-red-600">{errors.location}</p>
                )}
              </div>

              {/* Responsáveis */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aplicador *
                  </label>
                  <select
                    value={formData.applicatorId}
                    onChange={(e) => setFormData(prev => ({ ...prev, applicatorId: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.applicatorId ? 'border-red-300' : 'border-gray-300'
                    }`}
                  >
                    <option key="applicator-empty" value="">Selecione um aplicador</option>
                    {Array.isArray(users) && users.map(user => (
                      <option key={user._id} value={user._id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
                  {errors.applicatorId && (
                    <p className="mt-1 text-sm text-red-600">{errors.applicatorId}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Supervisor
                  </label>
                  <select
                    value={formData.supervisorId}
                    onChange={(e) => setFormData(prev => ({ ...prev, supervisorId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option key="supervisor-empty" value="">Selecione um supervisor</option>
                    {Array.isArray(users) && users.map(user => (
                      <option key={user._id} value={user._id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Observações */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações
                </label>
                <textarea
                  value={formData.observations}
                  onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
                  rows={3}
                  placeholder="Observações adicionais sobre a aplicação..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </>
          )}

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
              disabled={loading || loadingData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Agendando...
                </>
              ) : (
                'Agendar Aplicação'
              )}
            </button>
          </div>
        </form>
      </div>
      
      {/* Recipe Create Modal */}
      {showRecipeModal && (
        <RecipeCreateModal
          isOpen={showRecipeModal}
          onClose={() => setShowRecipeModal(false)}
          onRecipeCreated={handleRecipeCreated}
        />
      )}
    </div>
  );
};

export default ApplicationScheduleModal;