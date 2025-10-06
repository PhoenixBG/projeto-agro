import express from 'express';
import {
  getAgronomicRecipes,
  getAgronomicRecipeById,
  createAgronomicRecipe,
  updateAgronomicRecipe,
  deleteAgronomicRecipe,
  approveRecipe,
  rejectRecipe,
  submitForApproval,
  createNewVersion,
  checkProductAvailability,
  checkWeatherCompatibility,
  getRecipesByCrop,
  getRecipeStats
} from '../controllers/agronomicRecipeController.js';
import { authenticateToken } from '../middleware/auth.js';
import { checkPermission } from '../middleware/permissions.js';

const router = express.Router();

/**
 * Rotas para gerenciamento de receitas agronômicas
 * Todas as rotas requerem autenticação e permissões específicas
 */

// Aplicar middleware de autenticação para todas as rotas
router.use(authenticateToken);

// Rotas públicas (apenas visualização)
router.get('/', checkPermission('applications.view'), getAgronomicRecipes);
router.get('/stats', checkPermission('applications.view'), getRecipeStats);
router.get('/crop/:crop', checkPermission('applications.view'), getRecipesByCrop);
router.get('/:id', checkPermission('applications.view'), getAgronomicRecipeById);
router.get('/:id/availability', checkPermission('applications.view'), checkProductAvailability);

// Rotas que requerem permissão de criação
router.post('/', checkPermission('applications.create'), createAgronomicRecipe);
router.post('/:id/version', checkPermission('applications.create'), createNewVersion);

// Rotas que requerem permissão de edição
router.put('/:id', checkPermission('applications.edit'), updateAgronomicRecipe);
router.post('/:id/weather-check', checkPermission('applications.edit'), checkWeatherCompatibility);

// Rotas que requerem permissão de edição
router.patch('/:id/submit-for-approval', checkPermission('applications.edit'), submitForApproval);

// Rotas que requerem permissão de aprovação (geralmente técnicos seniores ou supervisores)
router.patch('/:id/approve', checkPermission('applications.manage'), approveRecipe);
router.patch('/:id/reject', checkPermission('applications.manage'), rejectRecipe);

// Rotas que requerem permissão de exclusão
router.delete('/:id', checkPermission('applications.delete'), deleteAgronomicRecipe);

export default router;

/**
 * Documentação das rotas:
 * 
 * GET /api/agronomic-recipes
 * - Lista todas as receitas agronômicas com filtros opcionais
 * - Query params: status, targetPest, crop, growthStage, applicationMethod, 
 *   technician, approved, page, limit, search
 * - Permissão: applications.view
 * 
 * GET /api/agronomic-recipes/stats
 * - Retorna estatísticas das receitas agronômicas
 * - Permissão: applications.view
 * 
 * GET /api/agronomic-recipes/crop/:crop
 * - Lista receitas por cultura específica
 * - Query params: approved (true/false)
 * - Permissão: applications.view
 * 
 * GET /api/agronomic-recipes/:id
 * - Busca receita específica por ID
 * - Permissão: applications.view
 * 
 * GET /api/agronomic-recipes/:id/availability
 * - Verifica disponibilidade dos produtos da receita
 * - Permissão: applications.view
 * 
 * POST /api/agronomic-recipes
 * - Cria nova receita agronômica
 * - Body: dados da receita (name, description, targetPest, products, etc.)
 * - Permissão: applications.create
 * 
 * POST /api/agronomic-recipes/:id/version
 * - Cria nova versão de uma receita existente
 * - Body: { changes, createdBy }
 * - Permissão: applications.create
 * 
 * PUT /api/agronomic-recipes/:id
 * - Atualiza receita agronômica existente
 * - Body: dados atualizados da receita
 * - Permissão: applications.edit
 * - Nota: Receitas aprovadas não podem ser editadas
 * 
 * POST /api/agronomic-recipes/:id/weather-check
 * - Verifica compatibilidade climática da receita
 * - Body: { temperature, humidity, windSpeed, precipitation }
 * - Permissão: applications.edit
 * 
 * PATCH /api/agronomic-recipes/:id/approve
 * - Aprova uma receita agronômica
 * - Body: { approvedBy, notes }
 * - Permissão: applications.approve
 * 
 * PATCH /api/agronomic-recipes/:id/reject
 * - Rejeita uma receita agronômica
 * - Body: { rejectedBy, reason }
 * - Permissão: applications.approve
 * 
 * DELETE /api/agronomic-recipes/:id
 * - Remove receita agronômica (soft delete)
 * - Permissão: applications.delete
 * - Nota: Verifica se a receita não está sendo usada em aplicações ativas
 */