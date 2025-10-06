import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Edit, Trash2, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';
import { AgronomicRecipe, ChemicalProduct, CreateAgronomicRecipeData, UpdateAgronomicRecipeData } from '../types';
import { api } from '../services/api';
import { toast } from 'sonner';
import RecipeModal from '../components/RecipeModal';
import RecipeViewModal from '../components/RecipeViewModal';
import ConfirmationModal from '../components/UI/ConfirmationModal';

/**
 * Página de Receitas Agronômicas
 * Permite cadastrar, listar, editar e excluir receitas agronômicas
 * Inclui funcionalidades de busca e filtros
 */
const Recipes: React.FC = () => {
  // Estados para gerenciamento da página
  const [recipes, setRecipes] = useState<AgronomicRecipe[]>([]);
  const [chemicalProducts, setChemicalProducts] = useState<ChemicalProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<AgronomicRecipe | null>(null);
  const [viewingRecipe, setViewingRecipe] = useState<AgronomicRecipe | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [recipeToDelete, setRecipeToDelete] = useState<AgronomicRecipe | null>(null);
  
  // Estados para modal de rejeição
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingRecipeId, setRejectingRecipeId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  
  // Estados para filtros e busca
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [cropFilter, setCropFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  
  // Estados para paginação
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  // Carregar receitas e produtos químicos ao montar o componente
  useEffect(() => {
    loadRecipes();
    loadChemicalProducts();
  }, [currentPage, searchTerm, statusFilter, cropFilter]);

  /**
   * Carrega a lista de receitas agronômicas do backend
   */
  const loadRecipes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(cropFilter !== 'all' && { crop: cropFilter })
      });
      
      const response = await api.get(`/agronomic-recipes?${params}`);
      if (response.data.success) {
        setRecipes(response.data.data);
        setTotalPages(response.data.pagination?.pages || 1);
      }
    } catch (error) {
      console.error('Erro ao carregar receitas:', error);
      toast.error('Erro ao carregar receitas');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Carrega a lista de produtos químicos disponíveis
   */
  const loadChemicalProducts = async () => {
    try {
      const response = await api.get('/chemical-products?limit=1000');
      if (response.data.success) {
        setChemicalProducts(response.data.data);
      }
    } catch (error) {
      console.error('Erro ao carregar produtos químicos:', error);
    }
  };

  /**
   * Abre o modal para criar nova receita
   */
  const handleCreateRecipe = () => {
    setEditingRecipe(null);
    setShowModal(true);
  };

  /**
   * Abre o modal para editar receita existente
   */
  const handleEditRecipe = (recipe: AgronomicRecipe) => {
    setEditingRecipe(recipe);
    setShowModal(true);
  };

  /**
   * Visualiza detalhes da receita
   */
  const handleViewRecipe = (recipe: AgronomicRecipe) => {
    setViewingRecipe(recipe);
  };

  /**
   * Abre o modal de confirmação para exclusão
   */
  const handleDeleteRecipe = (recipe: AgronomicRecipe) => {
    setRecipeToDelete(recipe);
    setShowDeleteModal(true);
  };

  /**
   * Confirma a exclusão da receita
   */
  const confirmDeleteRecipe = async () => {
    if (!recipeToDelete) return;

    try {
      await api.delete(`/agronomic-recipes/${recipeToDelete._id}`);
      toast.success('Receita excluída com sucesso!');
      loadRecipes();
    } catch (error) {
      console.error('Erro ao excluir receita:', error);
      toast.error('Erro ao excluir receita');
    } finally {
      setRecipeToDelete(null);
      setShowDeleteModal(false);
    }
  };

  /**
   * Aprova uma receita
   */
  const handleApproveRecipe = async (recipeId: string) => {
    console.log('🟢 Iniciando aprovação de receita:', { recipeId });
    
    try {
      console.log('📡 Enviando requisição de aprovação para API...');
      const response = await api.patch(`/agronomic-recipes/${recipeId}/approve`);
      
      console.log('✅ Receita aprovada com sucesso:', response.data);
      toast.success('Receita aprovada com sucesso!');
      
      console.log('🔄 Recarregando lista de receitas...');
      await loadRecipes();
      
    } catch (error) {
      console.error('❌ Erro ao aprovar receita:', error);
      console.error('📋 Detalhes do erro:', {
        recipeId,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        stack: error instanceof Error ? error.stack : undefined
      });
      toast.error('Erro ao aprovar receita');
    }
  };

  /**
   * Abre modal para rejeitar uma receita
   */
  const handleRejectRecipe = (recipeId: string) => {
    console.log('🔴 Abrindo modal de rejeição para receita:', { recipeId });
    setRejectingRecipeId(recipeId);
    setRejectReason('');
    setIsRejectModalOpen(true);
  };

  /**
   * Confirma a rejeição da receita
   */
  const confirmRejectRecipe = async () => {
    if (!rejectingRecipeId || !rejectReason.trim()) {
      console.log('⚠️ Tentativa de rejeição sem motivo válido');
      toast.error('Por favor, informe o motivo da rejeição');
      return;
    }

    console.log('🔴 Iniciando rejeição de receita:', { 
      recipeId: rejectingRecipeId, 
      reason: rejectReason 
    });

    try {
      console.log('📡 Enviando requisição de rejeição para API...');
      const response = await api.patch(`/agronomic-recipes/${rejectingRecipeId}/reject`, { 
        reason: rejectReason.trim() 
      });
      
      console.log('✅ Receita rejeitada com sucesso:', response.data);
      toast.success('Receita rejeitada com sucesso!');
      
      console.log('🔄 Recarregando lista de receitas...');
      await loadRecipes();
      
      // Fechar modal
      setIsRejectModalOpen(false);
      setRejectingRecipeId(null);
      setRejectReason('');
      
    } catch (error) {
      console.error('❌ Erro ao rejeitar receita:', error);
      console.error('📋 Detalhes do erro:', {
        recipeId: rejectingRecipeId,
        reason: rejectReason,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        stack: error instanceof Error ? error.stack : undefined
      });
      toast.error('Erro ao rejeitar receita');
    }
  };

  /**
   * Cancela a rejeição da receita
   */
  const cancelRejectRecipe = () => {
    console.log('❌ Cancelando rejeição de receita');
    setIsRejectModalOpen(false);
    setRejectingRecipeId(null);
    setRejectReason('');
  };

  /**
   * Retorna a cor do status da receita
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aprovada': return 'text-green-600 bg-green-100';
      case 'pendente': return 'text-yellow-600 bg-yellow-100';
      case 'rejeitada': return 'text-red-600 bg-red-100';
      case 'rascunho': return 'text-gray-600 bg-gray-100';
      case 'inativa': return 'text-gray-400 bg-gray-50';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  /**
   * Retorna o ícone do status da receita
   */
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'aprovada': return <CheckCircle className="w-4 h-4" />;
      case 'rejeitada': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6">
      {/* Cabeçalho da página */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Receitas Agronômicas</h1>
          <p className="text-gray-600 mt-1">Gerencie as receitas para aplicações fitossanitárias</p>
        </div>
        <button
          onClick={handleCreateRecipe}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nova Receita
        </button>
      </div>

      {/* Barra de busca e filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Campo de busca */}
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar receitas por nome, praga ou cultura..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {/* Botão de filtros */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Filtros
          </button>
        </div>

        {/* Filtros expandidos */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option key="status-all" value="all">Todos os status</option>
            <option key="status-rascunho" value="rascunho">Rascunho</option>
            <option key="status-pendente" value="pendente_aprovacao">Pendente Aprovação</option>
            <option key="status-aprovada" value="aprovada">Aprovada</option>
            <option key="status-rejeitada" value="rejeitada">Rejeitada</option>
            <option key="status-inativa" value="inativa">Inativa</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cultura</label>
              <select
                value={cropFilter}
                onChange={(e) => setCropFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option key="crop-all" value="all">Todas as culturas</option>
            <option key="crop-framboesa" value="framboesa">Framboesa</option>
            <option key="crop-morango" value="morango">Morango</option>
            <option key="crop-mirtilo" value="mirtilo">Mirtilo</option>
            <option key="crop-amora" value="amora">Amora</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Lista de receitas */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-600 mt-2">Carregando receitas...</p>
          </div>
        ) : recipes.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-600">Nenhuma receita encontrada</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nome
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cultura
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Praga/Doença
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Técnico
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recipes.map((recipe) => (
                  <tr key={recipe._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{recipe.name}</div>
                        <div className="text-sm text-gray-500">{recipe.description}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {recipe.crop}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {recipe.targetPest}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(recipe.status)}`}>
                        {getStatusIcon(recipe.status)}
                        {recipe.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {typeof recipe.technician === 'object' ? recipe.technician.name : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewRecipe(recipe)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="Visualizar"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEditRecipe(recipe)}
                          className="text-indigo-600 hover:text-indigo-900 p-1"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {recipe.status === 'pendente_aprovacao' && (
                          <>
                            <button
                              onClick={() => handleApproveRecipe(recipe._id)}
                              className="text-green-600 hover:text-green-900 p-1"
                              title="Aprovar"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleRejectRecipe(recipe._id)}
                              className="text-red-600 hover:text-red-900 p-1"
                              title="Rejeitar"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDeleteRecipe(recipe)}
                          className="text-red-600 hover:text-red-900 p-1"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginação */}
        {totalPages > 1 && (
          <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Página {currentPage} de {totalPages}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Anterior
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Próxima
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal de criação/edição */}
      {showModal && (
        <RecipeModal
          recipe={editingRecipe}
          chemicalProducts={chemicalProducts}
          onClose={() => setShowModal(false)}
          onSave={() => {
            setShowModal(false);
            loadRecipes();
          }}
        />
      )}

      {/* Modal de visualização */}
      {viewingRecipe && (
        <RecipeViewModal
          recipe={viewingRecipe}
          onClose={() => setViewingRecipe(null)}
        />
      )}

      {/* Modal de confirmação de exclusão */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setRecipeToDelete(null);
        }}
        onConfirm={confirmDeleteRecipe}
        title="Confirmar Exclusão"
        message={`Tem certeza que deseja excluir a receita "${recipeToDelete?.name}"? Esta ação não pode ser desfeita e a receita será removida permanentemente do sistema.`}
        confirmText="Excluir Receita"
        cancelText="Cancelar"
        variant="danger"
      />

      {/* Modal de rejeição de receita */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-shrink-0">
                  <XCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    Rejeitar Receita
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Informe o motivo da rejeição desta receita
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo da rejeição *
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Descreva o motivo da rejeição da receita..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                  rows={4}
                  required
                />
                {rejectReason.trim().length === 0 && (
                  <p className="text-xs text-red-600 mt-1">
                    O motivo da rejeição é obrigatório
                  </p>
                )}
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={cancelRejectRecipe}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmRejectRecipe}
                  disabled={!rejectReason.trim()}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Rejeitar Receita
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Recipes;