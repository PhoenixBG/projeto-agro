import express from 'express';
import {
  getApplications,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
  finalizeApplication,
  getApplicationsByPeriod,
  getApplicationsByCrop,
  getNearCarencyApplications,
  getScheduledApplications,
  getUpcomingApplications,
  getApplicationStats,
  generateApplicationReport
} from '../controllers/applicationController.js';
import { authenticateToken } from '../middleware/auth.js';
import { checkPermission } from '../middleware/permissions.js';

const router = express.Router();

/**
 * Rotas para gerenciamento de aplicações realizadas
 * Todas as rotas requerem autenticação e permissões específicas
 */

// Aplicar middleware de autenticação para todas as rotas
router.use(authenticateToken);

// Rotas públicas (apenas visualização)
router.get('/', checkPermission('applications.view'), getApplications);
router.get('/stats', checkPermission('applications.view'), getApplicationStats);
router.get('/period', checkPermission('applications.view'), getApplicationsByPeriod);
router.get('/scheduled', checkPermission('applications.view'), getScheduledApplications);
router.get('/near-carency', checkPermission('applications.view'), getNearCarencyApplications);
router.get('/upcoming', checkPermission('applications.view'), getUpcomingApplications);
router.get('/report', checkPermission('applications.view'), generateApplicationReport);
router.get('/crop/:crop', checkPermission('applications.view'), getApplicationsByCrop);
router.get('/:id', checkPermission('applications.view'), getApplicationById);

// Rotas que requerem permissão de criação
router.post('/', checkPermission('applications.create'), createApplication);

// Rotas que requerem permissão de edição
router.put('/:id', checkPermission('applications.edit'), updateApplication);
router.patch('/:id/finalize', checkPermission('applications.edit'), finalizeApplication);

// Rotas que requerem permissão de exclusão
router.delete('/:id', checkPermission('applications.delete'), deleteApplication);

export default router;

/**
 * Documentação das rotas:
 * 
 * GET /api/applications
 * - Lista todas as aplicações com filtros opcionais
 * - Query params: status, crop, targetPest, applicationMethod, applicator, 
 *   supervisor, technician, startDate, endDate, effectiveness, page, limit, search
 * - Permissão: applications.view
 * 
 * GET /api/applications/stats
 * - Retorna estatísticas das aplicações
 * - Query params: startDate, endDate (para filtrar período)
 * - Permissão: applications.view
 * 
 * GET /api/applications/period
 * - Lista aplicações por período específico
 * - Query params: startDate, endDate (obrigatórios)
 * - Permissão: applications.view
 * 
 * GET /api/applications/scheduled
 * - Lista aplicações agendadas agrupadas por data para visualização em calendário
 * - Query params: startDate, endDate (obrigatórios)
 * - Permissão: applications.view
 * - Retorna: aplicações agrupadas por data no formato { "YYYY-MM-DD": [aplicações] }
 * 
 * GET /api/applications/near-carency
 * - Lista aplicações próximas do fim do período de carência
 * - Query params: days (padrão: 7)
 * - Permissão: applications.view
 * 
 * GET /api/applications/upcoming
 * - Lista próximas aplicações programadas
 * - Query params: days (padrão: 30)
 * - Permissão: applications.view
 * 
 * GET /api/applications/report
 * - Gera relatório detalhado das aplicações
 * - Query params: startDate, endDate, crop, targetPest, format (json/detailed)
 * - Permissão: applications.view
 * 
 * GET /api/applications/crop/:crop
 * - Lista aplicações por cultura específica
 * - Query params: startDate, endDate
 * - Permissão: applications.view
 * 
 * GET /api/applications/:id
 * - Busca aplicação específica por ID
 * - Permissão: applications.view
 * 
 * POST /api/applications
 * - Registra nova aplicação
 * - Body: dados da aplicação (recipe, applicationDate, area, productsUsed, etc.)
 * - Permissão: applications.create
 * - Nota: Verifica estoque dos produtos e atualiza automaticamente
 * 
 * PUT /api/applications/:id
 * - Atualiza aplicação existente
 * - Body: dados atualizados da aplicação
 * - Permissão: applications.edit
 * - Nota: Aplicações finalizadas não podem ser editadas
 * 
 * PATCH /api/applications/:id/finalize
 * - Finaliza uma aplicação
 * - Body: { effectiveness, observations, photos }
 * - Permissão: applications.edit
 * 
 * DELETE /api/applications/:id
 * - Remove aplicação
 * - Permissão: applications.delete
 * - Nota: Aplicações finalizadas não podem ser deletadas
 * - Reverte automaticamente o estoque dos produtos utilizados
 */