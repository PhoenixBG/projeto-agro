import User from '../models/User.js';
import Order from '../models/Order.js';
import ProductionEntry from '../models/ProductionEntry.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

/**
 * User Controller
 * Handles all user management operations including CRUD operations
 * Provides administrative functions for user account management
 * Includes role-based access control and user status management
 */

/**
 * Map user data from backend format to frontend format
 * @param {Object} user - User object from database
 * @returns {Object} User object formatted for frontend
 */
const mapUserToFrontend = (user) => {
  if (!user) return null;

  // Get permissions summary for frontend
  const permissionsSummary = user.getPermissionsSummary ? user.getPermissionsSummary() : {};

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    profile: {
      phone: user.phone || ''
    },
    role: user.role,
    status: user.isActive ? 'active' : 'inactive',
    isActive: user.isActive,
    permissions: permissionsSummary,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    createdBy: user.createdBy,
    lastModifiedBy: user.lastModifiedBy
  };
};

/**
 * Map user data from frontend format to backend format
 * @param {Object} frontendData - User data from frontend
 * @returns {Object} User data formatted for backend
 */
const mapUserToBackend = (frontendData) => {
  const backendData = {
    name: frontendData.name,
    email: frontendData.email,
    phone: frontendData.profile?.phone || frontendData.phone,
    role: frontendData.role,
    isActive: frontendData.status === 'active' || frontendData.isActive !== false
  };

  // Handle permissions - convert from frontend format to backend format if provided
  if (frontendData.permissions && typeof frontendData.permissions === 'object') {
    backendData.permissions = frontendData.permissions;
  }

  return backendData;
};

/**
 * Get all users with pagination and filtering
 * Returns a list of users with optional filtering by role and status
 * @param {Object} req - Express request object with query parameters
 * @param {Object} res - Express response object
 */
export const getAllUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      role,
      isActive,
      search
    } = req.query;

    // Build filter object based on query parameters
    const filter = {};
    
    if (role) filter.role = role;
    // Por padrão, mostrar apenas usuários ativos, a menos que explicitamente solicitado
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    } else {
      filter.isActive = true; // Filtrar apenas usuários ativos por padrão
    }
    
    // Add search functionality for name and email
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination values
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query with pagination
    const users = await User.find(filter)
      // Password field excluded by default in response mapping
      .sort({ createdAt: -1 }) // Sort by newest first
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count for pagination info
    const total = await User.countDocuments(filter);
    const totalPages = Math.ceil(total / parseInt(limit));

    // Map users to frontend format
    console.log('🔧 DEBUG: Usuários antes do mapeamento:', users.map(u => ({ id: u._id, isActive: u.isActive, role: u.role })));
    const mappedUsers = users.map(user => {
      const mapped = mapUserToFrontend(user);
      console.log('🔧 DEBUG: Usuário mapeado:', { original: { isActive: user.isActive, role: user.role }, mapped: { status: mapped.status, role: mapped.role } });
      return mapped;
    });

    res.json({
      success: true,
      data: {
        users: mappedUsers,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalUsers: total,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get user by ID
 * Returns detailed information about a specific user
 * @param {Object} req - Express request object with user ID parameter
 * @param {Object} res - Express response object
 */
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    // Find user by ID excluding password
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Map user to frontend format
    const mappedUser = mapUserToFrontend(user);

    res.json({
      success: true,
      data: { user: mappedUser }
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    
    // Handle invalid ObjectId format
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de usuário inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Create new user
 * Creates a new user account with validation and role assignment
 * @param {Object} req - Express request object containing user data
 * @param {Object} res - Express response object
 */
export const createUser = async (req, res) => {
  try {
    const frontendData = req.body;
    
    // Input validation
    if (!frontendData.name || !frontendData.email || !frontendData.password) {
      return res.status(400).json({
        success: false,
        message: 'Nome, email e senha são obrigatórios'
      });
    }

    // Password strength validation
    if (frontendData.password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Senha deve ter pelo menos 6 caracteres'
      });
    }

    // Check for existing user with same email
    const existingUser = await User.findOne({ email: frontendData.email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Usuário já existe com este email'
      });
    }

    // Map frontend data to backend format
    const backendData = mapUserToBackend(frontendData);
    
    // Validate role
    const validRoles = ['Admin', 'Funcionario', 'Supervisor'];
    if (!validRoles.includes(backendData.role)) {
      return res.status(400).json({
        success: false,
        message: 'Papel de usuário inválido'
      });
    }

    // Create new user
    const user = new User({
      name: backendData.name.trim(),
      email: backendData.email.toLowerCase().trim(),
      password: frontendData.password,
      phone: backendData.phone,
      role: backendData.role,
      isActive: backendData.isActive,
      createdBy: req.user ? req.user._id : null
    });

    // Set permissions using the new unified system
    if (backendData.permissions) {
      user.permissions = backendData.permissions;
    } else {
      // Use default permissions based on role
      user.permissions = User.getDefaultPermissions(backendData.role);
    }

    await user.save();

    // Map user to frontend format for response
    const mappedUser = mapUserToFrontend(user);

    res.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso',
      data: { user: mappedUser }
    });
  } catch (error) {
    console.error('Create user error:', error);
    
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
 * Update user
 * Updates user information with validation
 * @param {Object} req - Express request object with user ID and update data
 * @param {Object} res - Express response object
 */
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const frontendData = req.body;

    // Find user to update
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Check if email is being changed and if it's already in use
    if (frontendData.email && frontendData.email.toLowerCase() !== user.email) {
      const existingUser = await User.findOne({ 
        email: frontendData.email.toLowerCase(),
        _id: { $ne: id }
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email já está em uso por outro usuário'
        });
      }
    }

    // Map frontend data to backend format
    const backendData = mapUserToBackend(frontendData);

    // Validate role if provided
    if (backendData.role) {
      const validRoles = ['Admin', 'Funcionario', 'Supervisor'];
      if (!validRoles.includes(backendData.role)) {
        return res.status(400).json({
          success: false,
          message: 'Papel de usuário inválido'
        });
      }
    }

    // Update user fields
    if (frontendData.name) user.name = backendData.name.trim();
    if (frontendData.email) user.email = backendData.email.toLowerCase().trim();
    // Verifica phone tanto diretamente quanto dentro de profile
    if (frontendData.phone !== undefined || (frontendData.profile && frontendData.profile.phone !== undefined)) {
      user.phone = backendData.phone;
    }
    if (frontendData.role) {
      user.role = backendData.role;
      // If role changed, update permissions to default for new role
      if (user.role !== backendData.role) {
        user.permissions = User.getDefaultPermissions(backendData.role);
      }
    }
    if (frontendData.status !== undefined || frontendData.isActive !== undefined) user.isActive = backendData.isActive;
    if (frontendData.permissions !== undefined) user.permissions = backendData.permissions;
    
    // Update audit fields
    user.lastModifiedBy = req.user ? req.user._id : null;

    await user.save();

    // Map user to frontend format for response
    const mappedUser = mapUserToFrontend(user);

    res.json({
      success: true,
      message: 'Usuário atualizado com sucesso',
      data: { user: mappedUser }
    });
  } catch (error) {
    console.error('Update user error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de usuário inválido'
      });
    }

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
 * Delete user
 * Hard delete user - permanently removes from database
 * @param {Object} req - Express request object with user ID parameter
 * @param {Object} res - Express response object
 */
// Função auxiliar para tratar referências de usuário antes da exclusão
const handleUserReferences = async (userId, userName) => {
  try {
    // Atualizar pedidos que referenciam o usuário excluído
    await Order.updateMany(
      { createdBy: userId },
      { $set: { createdBy: null } }
    );
    
    await Order.updateMany(
      { updatedBy: userId },
      { $set: { updatedBy: null } }
    );
    
    // Atualizar histórico de status nos pedidos
    await Order.updateMany(
      { 'statusHistory.changedBy': userId },
      { $set: { 'statusHistory.$.changedBy': null } }
    );
    
    // Atualizar entradas de produção que referenciam o usuário excluído
    await ProductionEntry.updateMany(
      { harvestedBy: userId },
      { $set: { harvestedBy: null } }
    );
    
    console.log(`Referências do usuário ${userName} (${userId}) foram tratadas com sucesso`);
  } catch (error) {
    console.error('Erro ao tratar referências do usuário:', error);
    throw error;
  }
};

// Função para excluir usuário (hard delete - exclusão permanente)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Find user to delete
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Prevent deletion of the last admin user
    if (user.role === 'Admin') {
      const adminCount = await User.countDocuments({ role: 'Admin', isActive: true });
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Não é possível excluir o último administrador'
        });
      }
    }

    // Tratar integridade referencial antes da exclusão
    await handleUserReferences(id, user.name);

    // Hard delete - permanently remove from database
    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Usuário excluído permanentemente com sucesso'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de usuário inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Reset user password
 * Resets user password to a temporary password
 * @param {Object} req - Express request object with user ID and new password
 * @param {Object} res - Express response object
 */
export const resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    // Input validation
    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Nova senha é obrigatória'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Nova senha deve ter pelo menos 6 caracteres'
      });
    }

    // Find user
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Update password (will be hashed by pre-save middleware)
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Senha resetada com sucesso'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de usuário inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Toggle user status
 * Activates or deactivates a user account
 * @param {Object} req - Express request object with user ID parameter
 * @param {Object} res - Express response object
 */
export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    // Find user
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Prevent deactivation of the last admin user
    if (user.role === 'Admin' && user.isActive) {
      const activeAdminCount = await User.countDocuments({ role: 'Admin', isActive: true });
      if (activeAdminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Não é possível desativar o último administrador'
        });
      }
    }

    // Toggle status
    user.isActive = !user.isActive;
    await user.save();

    // Return updated user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      success: true,
      message: `Usuário ${user.isActive ? 'ativado' : 'desativado'} com sucesso`,
      data: { user: userResponse }
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de usuário inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get user statistics
 * Returns statistics about users in the system
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const getUserStats = async (req, res) => {
  try {
    // Get user counts by role and status
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = await User.countDocuments({ isActive: false });
    
    const usersByRole = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          active: {
            $sum: {
              $cond: [{ $eq: ['$isActive', true] }, 1, 0]
            }
          }
        }
      }
    ]);

    // Get recent user registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentRegistrations = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        usersByRole,
        recentRegistrations
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Search users
 * Advanced search functionality for users
 * @param {Object} req - Express request object with search parameters
 * @param {Object} res - Express response object
 */
export const searchUsers = async (req, res) => {
  try {
    const { query, role, isActive, limit = 10 } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Termo de busca é obrigatório'
      });
    }

    // Build search filter
    const filter = {
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } }
      ]
    };

    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    // Execute search
    const users = await User.find(filter)
      // Password field excluded by default in response
      .limit(parseInt(limit))
      .sort({ name: 1 });

    res.json({
      success: true,
      data: { users }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Grant permission to user
 * Grants a specific permission to a user
 * @param {Object} req - Express request object with user ID and permission data
 * @param {Object} res - Express response object
 */
export const grantPermission = async (req, res) => {
  try {
    const { id } = req.params;
    const { module, action } = req.body;

    if (!module || !action) {
      return res.status(400).json({
        success: false,
        message: 'Módulo e ação são obrigatórios'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Grant permission using the unified system
    await user.grantPermission(module, action, req.user._id);
    await user.save();

    res.json({
      success: true,
      message: 'Permissão concedida com sucesso',
      data: { 
        user: mapUserToFrontend(user)
      }
    });
  } catch (error) {
    console.error('Grant permission error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Revoke permission from user
 * Revokes a specific permission from a user
 * @param {Object} req - Express request object with user ID and permission data
 * @param {Object} res - Express response object
 */
export const revokePermission = async (req, res) => {
  try {
    const { id } = req.params;
    const { module, action } = req.body;

    if (!module || !action) {
      return res.status(400).json({
        success: false,
        message: 'Módulo e ação são obrigatórios'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Revoke permission using the unified system
    await user.revokePermission(module, action, req.user._id);
    await user.save();

    res.json({
      success: true,
      message: 'Permissão revogada com sucesso',
      data: { 
        user: mapUserToFrontend(user)
      }
    });
  } catch (error) {
    console.error('Revoke permission error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Get user permissions history
 * Returns the permissions change history for a user
 * @param {Object} req - Express request object with user ID parameter
 * @param {Object} res - Express response object
 */
export const getUserPermissionsHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const user = await User.findById(id)
      .populate('permissionsHistory.modifiedBy', 'name email')
      .select('permissionsHistory name email');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Paginate permissions history
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const history = user.permissionsHistory
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        },
        history,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: user.permissionsHistory.length,
          pages: Math.ceil(user.permissionsHistory.length / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user permissions history error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};