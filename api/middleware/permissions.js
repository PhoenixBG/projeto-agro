/**
 * Middleware para verificação de permissões
 * Verifica se o usuário autenticado possui a permissão necessária para acessar uma rota
 */

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware para verificar permissões específicas
 * @param {string} requiredPermission - Permissão necessária no formato 'module.action' (ex: 'applications.view')
 * @returns {Function} Middleware function
 */
export const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    console.log(`🔍 Debug checkPermission - Iniciando verificação para: ${requiredPermission}`);
    try {
      // Verificar se o usuário foi autenticado pelo middleware anterior
      if (!req.user) {
        console.log('❌ Debug checkPermission - Usuário não autenticado');
        return res.status(401).json({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      console.log(`🔍 Debug checkPermission - req.user ID: ${req.user}`);

      // Buscar dados completos do usuário incluindo permissões
      const user = await User.findById(req.user)
        .populate('role')
        .populate('permissions');

      if (!user) {
        console.log('❌ Debug checkPermission - Usuário não encontrado no banco');
        return res.status(401).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      console.log(`🔍 Debug checkPermission - Usuário: ${user.name} ${user.email}`);
      console.log(`🔍 Debug checkPermission - Role: ${user.role ? user.role.name : 'Nenhuma'}`);
      console.log(`🔍 Debug checkPermission - Permissões diretas: ${user.permissions ? user.permissions.length : 0}`);

      // Verificar se o usuário é admin (tem acesso total)
      if (user.role && user.role.name === 'Admin') {
        console.log('🔍 Debug checkPermission - Usuário é Admin, permissão concedida automaticamente');
        console.log(`✅ Verificando permissão: ${requiredPermission}`);
        console.log(`👤 Usuário: ${user.name} (${user.email})`);
        console.log(`✅ Permissão concedida: true (Admin)`);
        console.log('✅ Debug checkPermission - Permissão concedida, prosseguindo...');
        return next();
      }

      // Dividir a permissão necessária em módulo e ação
      const [module, action] = requiredPermission.split('.');
      
      if (!module || !action) {
        console.error('❌ Formato de permissão inválido:', requiredPermission);
        return res.status(500).json({
          success: false,
          message: 'Erro interno: formato de permissão inválido'
        });
      }
      
      // Verificar se o usuário possui as permissões específicas
      let hasPermission = false;
      
      console.log(`🔍 Debug checkPermission - Permissões do usuário:`, JSON.stringify(user.permissions, null, 2));
      console.log(`🔍 Debug checkPermission - Verificando módulo: ${module}, ação: ${action}`);
      
      if (user.permissions && user.permissions[module]) {
        // Verificar na estrutura unificada de permissões
        const modulePermissions = user.permissions[module];
        console.log(`🔍 Debug checkPermission - Módulo ${module} encontrado:`, modulePermissions);
        console.log(`🔍 Debug checkPermission - Ação ${action} no módulo:`, modulePermissions[action]);
        console.log(`🔍 Debug checkPermission - Tipo da ação:`, typeof modulePermissions[action]);
        console.log(`🔍 Debug checkPermission - Chaves do módulo:`, Object.keys(modulePermissions));
        
        hasPermission = modulePermissions[action] === true;
        console.log(`🔍 Debug checkPermission - Permissão ${module}.${action}:`, modulePermissions[action]);
        console.log(`🔍 Debug checkPermission - hasPermission resultado:`, hasPermission);
      } else {
        console.log(`🔍 Debug checkPermission - Módulo ${module} não encontrado nas permissões`);
        console.log(`🔍 Debug checkPermission - Permissões disponíveis:`, Object.keys(user.permissions || {}));
      }

      // Log para debug
      console.log(`🔍 Verificando permissão: ${requiredPermission}`);
      console.log(`👤 Usuário: ${user.name} (${user.email})`);
      console.log(`✅ Permissão concedida: ${hasPermission}`);
      
      if (!hasPermission) {
        console.log(`❌ Debug checkPermission - Acesso negado para: ${requiredPermission}`);
        return res.status(403).json({
          success: false,
          message: `Acesso negado: permissão '${requiredPermission}' necessária`,
          requiredPermission
        });
      }

      // Manter o usuário na requisição (já definido pelo authenticateToken)
      console.log(`✅ Debug checkPermission - Permissão concedida, prosseguindo...`);

      next();
    } catch (error) {
      console.error('❌ Erro no middleware de permissões:', error);
      
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Token inválido'
        });
      }
      
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expirado'
        });
      }
      
      return res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  };
};

/**
 * Middleware para verificar múltiplas permissões (OR logic)
 * @param {string[]} permissions - Array de permissões necessárias
 * @returns {Function} Middleware function
 */
export const checkAnyPermission = (permissions) => {
  return async (req, res, next) => {
    try {
      // Verificar se o token existe
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'Token de acesso necessário'
        });
      }

      // Extrair e verificar o token
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Buscar o usuário com suas permissões
      const user = await User.findById(decoded.userId).lean();
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não encontrado'
        });
      }

      // Verificar se o usuário está ativo
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Usuário inativo'
        });
      }

      // Verificar se o usuário possui pelo menos uma das permissões
      let hasAnyPermission = false;
      
      for (const permission of permissions) {
        const [module, action] = permission.split('.');
        
        if (user.permissions && user.permissions[module] && user.permissions[module][action] === true) {
          hasAnyPermission = true;
          break;
        }
      }

      // Log para debug
      console.log(`🔍 Verificando permissões: ${permissions.join(', ')}`);
      console.log(`👤 Usuário: ${user.name} (${user.email})`);
      console.log(`✅ Alguma permissão concedida: ${hasAnyPermission}`);
      
      if (!hasAnyPermission) {
        return res.status(403).json({
          success: false,
          message: `Acesso negado: uma das seguintes permissões é necessária: ${permissions.join(', ')}`,
          requiredPermissions: permissions
        });
      }

      // Adicionar informações do usuário à requisição
      req.user = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permissions
      };

      next();
    } catch (error) {
      console.error('❌ Erro no middleware de permissões:', error);
      
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Token inválido'
        });
      }
      
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expirado'
        });
      }
      
      return res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  };
};

export default {
  checkPermission,
  checkAnyPermission
};