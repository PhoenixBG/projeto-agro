import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Middleware to verify JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    console.log('🔍 Debug authenticateToken - Iniciando middleware de autenticação');
    const authHeader = req.headers['authorization'];
    console.log('🔍 Debug authenticateToken - authHeader:', authHeader);
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    console.log('🔍 Debug authenticateToken - token extraído:', token ? 'Token presente' : 'Token ausente');

    if (!token) {
      console.log('🔍 Debug authenticateToken - Token não fornecido');
      return res.status(401).json({
        success: false,
        message: 'Token de acesso requerido'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('🔍 Debug authenticateToken - Token decodificado:', decoded);
    
    // Find user and check if still active - include permissions
    // Removed .lean() to preserve Mongoose methods like hasPermission
    const user = await User.findById(decoded.userId);
    console.log('🔍 Debug authenticateToken - Usuário encontrado:', user ? user._id : 'null');
    if (!user || !user.isActive) {
      console.log('🔍 Debug authenticateToken - Usuário não encontrado ou inativo');
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado ou inativo'
      });
    }

    // Update last login
    // user.lastLogin = new Date();
    // await user.save();

    req.user = user;
    console.log('🔍 Debug authenticateToken - req.user definido:', req.user._id);
    next();
  } catch (error) {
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
    
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

// Middleware to check user role
export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não autenticado'
      });
    }

    const userRole = req.user.role;
    const allowedRoles = Array.isArray(roles) ? roles : [roles];

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado. Permissão insuficiente.'
      });
    }

    next();
  };
};

// Middleware to check specific permission (module.action format)
export const requirePermission = (module, action) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      // Admin users have all permissions
      if (req.user.role === 'Admin') {
        return next();
      }

      // Use the unified permission system
      const hasPermission = req.user.hasPermission(module, action);
      
      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: `Acesso negado. Permissão '${module}.${action}' requerida.`
        });
      }

      next();
    } catch (error) {
      console.error('Permission middleware error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erro ao verificar permissões'
      });
    }
  };
};

// Middleware to check specific permission (legacy format for backward compatibility)
export const requireLegacyPermission = (permissionName) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      // Admin users have all permissions
      if (req.user.role === 'Admin') {
        return next();
      }

      // Parse legacy permission format (e.g., "dashboard_view" -> module: "dashboard", action: "view")
      const [module, action] = permissionName.split('_');
      
      if (!module || !action) {
        return res.status(400).json({
          success: false,
          message: 'Formato de permissão inválido. Use module_action ou requirePermission(module, action)'
        });
      }

      const hasPermission = req.user.hasPermission(module, action);
      
      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: `Acesso negado. Permissão '${permissionName}' requerida.`
        });
      }

      next();
    } catch (error) {
      console.error('Legacy permission middleware error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erro ao verificar permissões'
      });
    }
  };
};

// Middleware to check multiple permissions (user needs at least one)
export const requireAnyPermission = (permissionList) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não autenticado'
        });
      }

      // Admin users have all permissions
      if (req.user.role === 'Admin') {
        return next();
      }

      const permissions = Array.isArray(permissionList) ? permissionList : [permissionList];
      
      // Check if user has any of the required permissions
      for (const permission of permissions) {
        let hasPermission = false;
        
        if (typeof permission === 'object' && permission.module && permission.action) {
          // New format: { module: 'dashboard', action: 'view' }
          hasPermission = req.user.hasPermission(permission.module, permission.action);
        } else if (typeof permission === 'string') {
          // Legacy format: 'dashboard_view'
          const [module, action] = permission.split('_');
          if (module && action) {
            hasPermission = req.user.hasPermission(module, action);
          }
        }
        
        if (hasPermission) {
          return next();
        }
      }

      const permissionNames = permissions.map(p => 
        typeof p === 'object' ? `${p.module}.${p.action}` : p
      );
      
      return res.status(403).json({
        success: false,
        message: `Acesso negado. Uma das seguintes permissões é requerida: ${permissionNames.join(', ')}`
      });
    } catch (error) {
      console.error('Multiple permissions middleware error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erro ao verificar permissões'
      });
    }
  };
};

// Middleware to check if user can access own data or is admin
export const requireOwnershipOrAdmin = (userIdField = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não autenticado'
      });
    }

    const requestedUserId = req.params[userIdField] || req.body[userIdField];
    const currentUserId = req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';

    if (!isAdmin && requestedUserId !== currentUserId) {
      return res.status(403).json({
        success: false,
        message: 'Acesso negado. Você só pode acessar seus próprios dados.'
      });
    }

    next();
  };
};

// Middleware to validate JWT token without requiring authentication (for optional auth)
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).lean();
      
      if (user && user.isActive) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

// Generate JWT token
export const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

// Generate refresh token
export const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

// Verify refresh token
export const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    if (decoded.type !== 'refresh') {
      throw new Error('Invalid token type');
    }
    return decoded;
  } catch (error) {
    throw error;
  }
};