import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { 
  generateToken, 
  generateRefreshToken, 
  verifyRefreshToken 
} from '../middleware/auth.js';

/**
 * Authentication Controller
 * Handles user authentication operations including login, register, and token refresh
 * Provides centralized authentication logic for the application
 */

/**
 * Register a new user
 * Creates a new user account with validation and password hashing
 * @param {Object} req - Express request object containing user data
 * @param {Object} res - Express response object
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, role = 'Funcionario' } = req.body;

    // Input validation - ensure all required fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nome, email e senha são obrigatórios'
      });
    }

    // Password strength validation
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Senha deve ter pelo menos 6 caracteres'
      });
    }

    // Check for existing user with same email
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Usuário já existe com este email'
      });
    }

    // Create new user instance with sanitized data
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role
    });

    // Save user to database (password will be hashed by pre-save middleware)
    await user.save();

    // Generate authentication tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Prepare user response without sensitive data
    const userResponse = user.toObject();
    delete userResponse.password;
    // Permissions are already included in the user object

    res.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso',
      data: {
        user: userResponse,
        token,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    
    // Handle validation errors from Mongoose
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Login user
 * Authenticates user credentials and returns access tokens
 * @param {Object} req - Express request object containing login credentials
 * @param {Object} res - Express response object
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('🔍 Debug Login - Iniciando processo de login');
    console.log('📧 Email recebido:', email);
    console.log('🔑 Senha recebida:', password ? 'Presente' : 'Ausente');

    // Input validation
    if (!email || !password) {
      console.log('❌ Debug Login - Validação falhou: email ou senha ausentes');
      return res.status(400).json({
        success: false,
        message: 'Email e senha são obrigatórios'
      });
    }

    // Find user by email (case insensitive)
    console.log('🔍 Debug Login - Buscando usuário por email:', email.toLowerCase());
    const user = await User.findOne({ email: email.toLowerCase() });
    console.log('👤 Debug Login - Usuário encontrado:', user ? { id: user._id, name: user.name, email: user.email } : 'null');
    
    if (!user) {
      console.log('❌ Debug Login - Usuário não encontrado');
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }



    // Check if user account is active
    console.log('🔍 Debug Login - Verificando se conta está ativa:', user.isActive);
    if (!user.isActive) {
      console.log('❌ Debug Login - Conta desativada');
      return res.status(401).json({
        success: false,
        message: 'Conta desativada. Entre em contato com o administrador.'
      });
    }

    // Verify password using bcrypt comparison
    console.log('🔍 Debug Login - Verificando senha...');
    const isPasswordValid = await user.comparePassword(password);
    console.log('🔑 Debug Login - Senha válida:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('❌ Debug Login - Senha inválida');
      return res.status(401).json({
        success: false,
        message: 'Credenciais inválidas'
      });
    }

    // Load user permissions from unified structure and UserPermission model
    console.log('🔍 Loading permissions for user:', user._id.toString());
    
    // Import UserPermission model dynamically
    const UserPermission = (await import('../models/UserPermission.js')).default;
    const userPermissions = await UserPermission.find({ user: user._id })
      .populate('permission')
      .exec();
    
    console.log('🔍 Debug Login - UserPermissions encontradas:', userPermissions.length);
    userPermissions.forEach(up => {
      console.log(`   - ${up.permission?.name} (${up.permission?.module}.${up.permission?.action}) - Concedida: ${up.isGranted}`);
    });
    
    // Get permissions from user's unified permissions structure
    const basePermissions = user.permissions || {};
    
    // Combine permissions: start with base permissions, then override with UserPermission
    const combinedPermissions = { ...basePermissions };
    
    // Apply UserPermission overrides
    userPermissions.forEach(up => {
      if (up.permission && up.isGranted) {
        const module = up.permission.module.toLowerCase();
        const action = up.permission.action;
        
        if (!combinedPermissions[module]) {
          combinedPermissions[module] = {};
        }
        combinedPermissions[module][action] = true;
      }
    });
    
    console.log('📋 Combined permissions structure:', combinedPermissions);
    console.log('📊 Permission modules:', Object.keys(combinedPermissions));

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save();

    // Generate new authentication tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Prepare user response without sensitive data
    const userResponse = user.toObject();
    delete userResponse.password;
    userResponse.permissions = combinedPermissions;

    res.json({
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        user: userResponse,
        token,
        refreshToken
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Refresh access token
 * Generates new access token using valid refresh token
 * @param {Object} req - Express request object containing refresh token
 * @param {Object} res - Express response object
 */
export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    // Validate refresh token presence
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token é obrigatório'
      });
    }

    // Verify and decode refresh token
    const decoded = verifyRefreshToken(refreshToken);
    
    // Find user and verify account status
    const user = await User.findById(decoded.userId).lean();
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado ou inativo'
      });
    }

    // Generate new tokens
    const newToken = generateToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);

    res.json({
      success: true,
      message: 'Token renovado com sucesso',
      data: {
        token: newToken,
        refreshToken: newRefreshToken
      }
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    
    // Handle JWT specific errors
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido ou expirado'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Logout user
 * Invalidates user session (client-side token removal)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const logout = async (req, res) => {
  try {
    // In a JWT-based system, logout is typically handled client-side
    // by removing the token from storage. Server-side logout would require
    // token blacklisting which is not implemented in this basic version.
    
    res.json({
      success: true,
      message: 'Logout realizado com sucesso'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get current user profile
 * Returns authenticated user's profile information including both unified and UserPermission permissions
 * @param {Object} req - Express request object (contains user from auth middleware)
 * @param {Object} res - Express response object
 */
export const getProfile = async (req, res) => {
  try {
    console.log('🔍 Debug getProfile - req.user completo:', req.user);
    console.log('🔍 Debug getProfile - req.user._id:', req.user._id);
    console.log('🔍 Debug getProfile - req.user.userId:', req.user.userId);
    // User is attached to request by authentication middleware
    const user = await User.findById(req.user._id).lean();
    console.log('🔍 Debug getProfile - Usuário encontrado:', user ? user.email : 'null');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Buscar também as permissões do sistema UserPermission
    const UserPermission = (await import('../models/UserPermission.js')).default;
    const userPermissions = await UserPermission.find({ user: user._id })
      .populate('permission')
      .exec();
    
    console.log('🔍 Debug getProfile - UserPermissions encontradas:', userPermissions.length);
    userPermissions.forEach(up => {
      console.log(`   - ${up.permission?.name} (${up.permission?.module}.${up.permission?.action}) - Concedida: ${up.isGranted}`);
    });

    // Combinar permissões do sistema unificado com UserPermission
    const userResponse = { ...user };
    
    // Adicionar permissões do UserPermission ao array de permissões
    if (!userResponse.permissions) {
      userResponse.permissions = {};
    }
    
    // Criar array de permissões combinadas para compatibilidade com frontend
    const combinedPermissions = [];
    
    // Adicionar permissões do sistema unificado
    Object.keys(userResponse.permissions).forEach(module => {
      Object.keys(userResponse.permissions[module]).forEach(action => {
        if (userResponse.permissions[module][action]) {
          combinedPermissions.push({
            permission: {
              name: module,
              action: action,
              module: module.charAt(0).toUpperCase() + module.slice(1),
              description: `Permissão ${action} para ${module}`,
              isActive: true
            },
            isGranted: true
          });
        }
      });
    });
    
    // Adicionar permissões do UserPermission
    userPermissions.forEach(up => {
      if (up.permission && up.isGranted) {
        combinedPermissions.push({
          permission: {
            name: up.permission.name,
            action: up.permission.action,
            module: up.permission.module,
            description: up.permission.description,
            isActive: up.permission.isActive
          },
          isGranted: up.isGranted
        });
      }
    });
    
    // Adicionar array de permissões combinadas ao response
    userResponse.permissions = combinedPermissions;

    res.json({
      success: true,
      data: { user: userResponse }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Update user profile
 * Updates authenticated user's profile information
 * @param {Object} req - Express request object containing updated user data
 * @param {Object} res - Express response object
 */
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const userId = req.user.userId;

    // Find current user
    const user = await User.findById(userId).lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Check if email is being changed and if it's already in use
    if (email && email.toLowerCase() !== user.email) {
      const existingUser = await User.findOne({ 
        email: email.toLowerCase(),
        _id: { $ne: userId }
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email já está em uso por outro usuário'
        });
      }
    }

    // Update user fields
    if (name) user.name = name.trim();
    if (email) user.email = email.toLowerCase().trim();

    await user.save();

    // Return updated user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      success: true,
      message: 'Perfil atualizado com sucesso',
      data: { user: userResponse }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Change user password
 * Updates authenticated user's password with validation
 * @param {Object} req - Express request object containing old and new passwords
 * @param {Object} res - Express response object
 */
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.userId;

    // Input validation
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Senha atual e nova senha são obrigatórias'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Nova senha deve ter pelo menos 6 caracteres'
      });
    }

    // Find user with password field
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Senha atual incorreta'
      });
    }

    // Update password (will be hashed by pre-save middleware)
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Senha alterada com sucesso'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};