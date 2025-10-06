import express from 'express';
import {
  getChemicalProducts,
  getChemicalProductById,
  createChemicalProduct,
  updateChemicalProduct,
  deleteChemicalProduct,
  updateStock,
  getLowStockProducts,
  getNearExpirationProducts,
  getExpiredProducts,
  getProductsByType,
  getChemicalProductsStats
} from '../controllers/chemicalProductController.js';
import { authenticateToken, requirePermission } from '../middleware/auth.js';

const router = express.Router();

/**
 * Rotas para gerenciamento de produtos químicos (defensivos e fertilizantes)
 * Todas as rotas requerem autenticação e permissões específicas
 */

// Aplicar middleware de autenticação para todas as rotas
router.use(authenticateToken);

// Rotas públicas (apenas visualização)
router.get('/', requirePermission('applications', 'view'), getChemicalProducts);
router.get('/stats', requirePermission('applications', 'view'), getChemicalProductsStats);
router.get('/low-stock', requirePermission('applications', 'view'), getLowStockProducts);
router.get('/near-expiration', requirePermission('applications', 'view'), getNearExpirationProducts);
router.get('/expired', requirePermission('applications', 'view'), getExpiredProducts);
router.get('/type/:type', requirePermission('applications', 'view'), getProductsByType);
router.get('/:id', requirePermission('applications', 'view'), getChemicalProductById);

// Rotas que requerem permissão de criação
router.post('/', requirePermission('applications', 'create'), createChemicalProduct);

// Rotas que requerem permissão de edição
router.put('/:id', requirePermission('applications', 'edit'), updateChemicalProduct);
router.patch('/:id/stock', requirePermission('applications', 'edit'), updateStock);

// Rotas que requerem permissão de exclusão
router.delete('/:id', requirePermission('applications', 'delete'), deleteChemicalProduct);

export default router;

/**
 * Documentação das rotas:
 * 
 * GET /api/chemical-products
 * - Lista todos os produtos químicos com filtros opcionais
 * - Query params: type, activeIngredient, manufacturer, toxicityClass, environmentalClass, 
 *   lowStock, nearExpiration, expired, page, limit, search
 * - Permissão: applications.view
 * 
 * GET /api/chemical-products/stats
 * - Retorna estatísticas dos produtos químicos
 * - Permissão: applications.view
 * 
 * GET /api/chemical-products/low-stock
 * - Lista produtos com estoque baixo
 * - Permissão: applications.view
 * 
 * GET /api/chemical-products/near-expiration
 * - Lista produtos próximos do vencimento
 * - Query params: days (padrão: 30)
 * - Permissão: applications.view
 * 
 * GET /api/chemical-products/expired
 * - Lista produtos vencidos
 * - Permissão: applications.view
 * 
 * GET /api/chemical-products/type/:type
 * - Lista produtos por tipo específico
 * - Params: type (defensivo, fertilizante, herbicida, fungicida, inseticida, acaricida)
 * - Permissão: applications.view
 * 
 * GET /api/chemical-products/:id
 * - Busca produto específico por ID
 * - Permissão: applications.view
 * 
 * POST /api/chemical-products
 * - Cria novo produto químico
 * - Body: dados do produto (name, type, activeIngredient, etc.)
 * - Permissão: applications.create
 * 
 * PUT /api/chemical-products/:id
 * - Atualiza produto químico existente
 * - Body: dados atualizados do produto
 * - Permissão: applications.edit
 * 
 * PATCH /api/chemical-products/:id/stock
 * - Atualiza estoque do produto
 * - Body: { quantity, operation, reason }
 * - Permissão: applications.edit
 * 
 * DELETE /api/chemical-products/:id
 * - Remove produto químico (soft delete)
 * - Permissão: applications.delete
 */