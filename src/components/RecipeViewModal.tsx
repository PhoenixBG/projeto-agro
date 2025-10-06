import React from 'react';
import { X, Calendar, Thermometer, Wind, Droplets, Clock, AlertTriangle, FileText, User } from 'lucide-react';
import { AgronomicRecipe } from '../types';

/**
 * Props do componente RecipeViewModal
 */
interface RecipeViewModalProps {
  recipe: AgronomicRecipe;
  onClose: () => void;
}

/**
 * Modal para visualização detalhada de receitas agronômicas
 * Exibe todas as informações da receita de forma organizada e legível
 */
const RecipeViewModal: React.FC<RecipeViewModalProps> = ({ recipe, onClose }) => {
  /**
   * Formata a data para exibição
   */
  const formatDate = (date: string | Date) => {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  /**
   * Retorna a cor do status da receita
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aprovada': return 'text-green-700 bg-green-100 border-green-200';
      case 'pendente': return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'rejeitada': return 'text-red-700 bg-red-100 border-red-200';
      case 'rascunho': return 'text-gray-700 bg-gray-100 border-gray-200';
      case 'inativa': return 'text-gray-500 bg-gray-50 border-gray-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  /**
   * Traduz o método de aplicação
   */
  const translateApplicationMethod = (method: string) => {
    const methods: Record<string, string> = {
      'pulverizacao': 'Pulverização',
      'irrigacao': 'Irrigação',
      'polvilhamento': 'Polvilhamento',
      'fumigacao': 'Fumigação'
    };
    return methods[method] || method;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho do modal */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900">{recipe.name}</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(recipe.status)}`}>
              {recipe.status}
            </span>
          </div>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Informações Básicas</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-600">Descrição</label>
                    <p className="text-gray-900">{recipe.description}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-600">Cultura</label>
                      <p className="text-gray-900 capitalize">{recipe.crop}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600">Praga/Doença</label>
                      <p className="text-gray-900">{recipe.targetPest}</p>
                    </div>
                  </div>
                  
                  {recipe.growthStage && (
                    <div>
                      <label className="block text-sm font-medium text-gray-600">Estágio de Crescimento</label>
                      <p className="text-gray-900">{recipe.growthStage}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Parâmetros de Aplicação</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-600">Método</label>
                      <p className="text-gray-900">{translateApplicationMethod(recipe.applicationMethod)}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600">Volume de Água</label>
                      <p className="text-gray-900">{recipe.waterVolume} L/ha</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-600">Intervalo</label>
                      <p className="text-gray-900 flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        {recipe.applicationInterval} dias
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600">Máx. Aplicações</label>
                      <p className="text-gray-900">{recipe.maxApplications}x</p>
                    </div>
                  </div>
                  
                  {recipe.carencyPeriod > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-600">Período de Carência</label>
                      <p className="text-gray-900 flex items-center gap-1">
                        <Clock className="w-4 h-4 text-gray-500" />
                        {recipe.carencyPeriod} dias
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Produtos químicos */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Produtos Químicos</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-3">
                {recipe.products.map((product, index) => (
                  <div key={index} className="bg-white rounded-lg p-3 border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {typeof product.product === 'object' ? product.product.name : 'Produto não encontrado'}
                        </h4>
                        {typeof product.product === 'object' && product.product.activeIngredient && (
                          <p className="text-sm text-gray-600">
                            Ingrediente ativo: {product.product.activeIngredient}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {product.dosage} {product.unit}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Condições climáticas */}
          {recipe.weatherConditions && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Condições Climáticas Recomendadas</h3>
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Temperatura</p>
                      <p className="text-sm text-gray-600">
                        {recipe.weatherConditions.minTemperature}°C - {recipe.weatherConditions.maxTemperature}°C
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Wind className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Vento máx.</p>
                      <p className="text-sm text-gray-600">{recipe.weatherConditions.maxWindSpeed} km/h</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Umidade máx.</p>
                      <p className="text-sm text-gray-600">{recipe.weatherConditions.maxHumidity}%</p>
                    </div>
                  </div>
                  
                  {recipe.weatherConditions.rainRestriction > 0 && (
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-600" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Sem chuva</p>
                        <p className="text-sm text-gray-600">{recipe.weatherConditions.rainRestriction}h após</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Instruções */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recipe.safetyInstructions && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  Instruções de Segurança
                </h3>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-gray-700 whitespace-pre-wrap">{recipe.safetyInstructions}</p>
                </div>
              </div>
            )}
            
            {recipe.applicationInstructions && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Instruções de Aplicação
                </h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-700 whitespace-pre-wrap">{recipe.applicationInstructions}</p>
                </div>
              </div>
            )}
          </div>

          {/* Observações */}
          {recipe.notes && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Observações</h3>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-gray-700 whitespace-pre-wrap">{recipe.notes}</p>
              </div>
            </div>
          )}

          {/* Informações do sistema */}
          <div className="border-t border-gray-200 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
              <div>
                <label className="block font-medium text-gray-700">Técnico Responsável</label>
                <p className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {typeof recipe.technician === 'object' ? recipe.technician.name : 'N/A'}
                </p>
              </div>
              
              <div>
                <label className="block font-medium text-gray-700">Criado em</label>
                <p>{formatDate(recipe.createdAt)}</p>
              </div>
              
              <div>
                <label className="block font-medium text-gray-700">Atualizado em</label>
                <p>{formatDate(recipe.updatedAt)}</p>
              </div>
            </div>
            
            {recipe.version && (
              <div className="mt-3">
                <label className="block font-medium text-gray-700 text-sm">Versão</label>
                <p className="text-sm text-gray-600">
                  v{recipe.version.major}.{recipe.version.minor}.{recipe.version.patch}
                  {recipe.version.notes && ` - ${recipe.version.notes}`}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Rodapé do modal */}
        <div className="flex items-center justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecipeViewModal;