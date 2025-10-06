import express from 'express';
import Permission from '../models/Permission.js';
import UserPermission from '../models/UserPermission.js';
import User from '../models/User.js';
import { authenticateToken, requirePermission } from '../middleware/auth.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/permissions
// @desc    Get all permissions with pagination and filters
// @access  Private (requires permission management permission)
router.get('/', requirePermission('permissions', 'read'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      module = '',
      action = '',
      isActive = '',
      sortBy = 'module',
      sortOrder = 'asc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { module: { $regex: search, $options: 'i' } },
        { action: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (module) {
      filter.module = module;
    }
    
    if (action) {
      filter.action = action;
    }

    if (isActive !== '') {
      filter.isActive = isActive === 'true';
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute queries
    const [permissions, total] = await Promise.all([
      Permission.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Permission.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(total / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;

    res.json({
      success: true,
      data: {
        permissions,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNextPage,
          hasPrevPage
        }
      }
    });
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/permissions/active
// @desc    Get all active permissions (for dropdowns/selects)
// @access  Private
router.get('/active', async (req, res) => {
  try {
    const permissions = await Permission.findActive()
      .select('name description module action')
      .sort({ module: 1, action: 1 });

    res.json({
      success: true,
      data: { permissions }
    });
  } catch (error) {
    console.error('Get active permissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/permissions/by-module/:module
// @desc    Get permissions by module
// @access  Private
router.get('/by-module/:module', async (req, res) => {
  try {
    const { module } = req.params;
    const permissions = await Permission.findByModule(module)
      .select('name description action isActive')
      .sort({ action: 1 });

    res.json({
      success: true,
      data: { permissions }
    });
  } catch (error) {
    console.error('Get permissions by module error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/permissions/grouped
// @desc    Get permissions grouped by module
// @access  Private
router.get('/grouped', async (req, res) => {
  try {
    const { activeOnly = 'false' } = req.query;
    const groupedPermissions = await Permission.getGroupedByModule(activeOnly === 'true');

    res.json({
      success: true,
      data: { permissions: groupedPermissions }
    });
  } catch (error) {
    console.error('Get grouped permissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/permissions/:id
// @desc    Get permission by ID
// @access  Private (requires permission management permission)
router.get('/:id', requirePermission('permissions', 'read'), async (req, res) => {
  try {
    const permission = await Permission.findById(req.params.id);
    
    if (!permission) {
      return res.status(404).json({
        success: false,
        message: 'Permissão não encontrada'
      });
    }

    res.json({
      success: true,
      data: { permission }
    });
  } catch (error) {
    console.error('Get permission error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de permissão inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/permissions
// @desc    Create new permission
// @access  Private (requires permission management permission)
router.post('/', requirePermission('permissions', 'create'), async (req, res) => {
  try {
    const {
      name,
      description,
      module,
      action,
      isActive = true
    } = req.body;

    // Validation
    if (!name || !module || !action) {
      return res.status(400).json({
        success: false,
        message: 'Nome, módulo e ação são obrigatórios'
      });
    }

    // Check if permission already exists
    const existingPermission = await Permission.findOne({
      module: module.toLowerCase(),
      action: action.toLowerCase()
    });
    
    if (existingPermission) {
      return res.status(400).json({
        success: false,
        message: 'Já existe uma permissão para este módulo e ação'
      });
    }

    // Create new permission
    const permission = new Permission({
      name: name.trim(),
      description: description?.trim(),
      module: module.toLowerCase().trim(),
      action: action.toLowerCase().trim(),
      isActive
    });

    await permission.save();

    res.status(201).json({
      success: true,
      message: 'Permissão criada com sucesso',
      data: { permission }
    });
  } catch (error) {
    console.error('Create permission error:', error);
    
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
});

// @route   PUT /api/permissions/:id
// @desc    Update permission
// @access  Private (requires permission management permission)
router.put('/:id', requirePermission('permissions', 'update'), async (req, res) => {
  try {
    const {
      name,
      description,
      module,
      action,
      isActive
    } = req.body;
    
    const permissionId = req.params.id;

    // Validation
    if (!name || !module || !action) {
      return res.status(400).json({
        success: false,
        message: 'Nome, módulo e ação são obrigatórios'
      });
    }

    // Check if permission exists
    const existingPermission = await Permission.findById(permissionId);
    if (!existingPermission) {
      return res.status(404).json({
        success: false,
        message: 'Permissão não encontrada'
      });
    }

    // Check if module/action combination is already taken by another permission
    const duplicatePermission = await Permission.findOne({
      module: module.toLowerCase(),
      action: action.toLowerCase(),
      _id: { $ne: permissionId }
    });
    
    if (duplicatePermission) {
      return res.status(400).json({
        success: false,
        message: 'Já existe outra permissão para este módulo e ação'
      });
    }

    // Update permission
    const updateData = {
      name: name.trim(),
      description: description?.trim(),
      module: module.toLowerCase().trim(),
      action: action.toLowerCase().trim(),
      isActive
    };

    const permission = await Permission.findByIdAndUpdate(
      permissionId,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Permissão atualizada com sucesso',
      data: { permission }
    });
  } catch (error) {
    console.error('Update permission error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de permissão inválido'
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
});

// @route   DELETE /api/permissions/:id
// @desc    Delete permission (soft delete - deactivate)
// @access  Private (requires permission management permission)
router.delete('/:id', requirePermission('permissions', 'delete'), async (req, res) => {
  try {
    const permissionId = req.params.id;

    // Find permission
    const permission = await Permission.findById(permissionId);
    if (!permission) {
      return res.status(404).json({
        success: false,
        message: 'Permissão não encontrada'
      });
    }

    // Check if permission is being used by any user
    const usersWithPermission = await UserPermission.countDocuments({
      permission: permissionId
    });

    if (usersWithPermission > 0) {
      // Soft delete - deactivate permission
      permission.isActive = false;
      await permission.save();

      return res.json({
        success: true,
        message: 'Permissão desativada com sucesso (estava sendo usada por usuários)'
      });
    }

    // Hard delete if not being used
    await Permission.findByIdAndDelete(permissionId);

    res.json({
      success: true,
      message: 'Permissão excluída com sucesso'
    });
  } catch (error) {
    console.error('Delete permission error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID de permissão inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   GET /api/permissions/user/:userId
// @desc    Get user permissions
// @access  Private (requires permission management permission)
router.get('/user/:userId', requirePermission('permissions', 'read'), async (req, res) => {
  try {
    const { userId } = req.params;

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Get user permissions
    const userPermissions = await UserPermission.getUserPermissions(userId);

    res.json({
      success: true,
      data: { 
        user: {
          _id: user._id,
          name: user.name,
          email: user.email
        },
        permissions: userPermissions
      }
    });
  } catch (error) {
    console.error('Get user permissions error:', error);
    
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
});

// @route   POST /api/permissions/user/:userId
// @desc    Assign permissions to user
// @access  Private (requires permission management permission)
router.post('/user/:userId', requirePermission('permissions', 'create'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { permissions } = req.body;

    // Validation
    if (!permissions || !Array.isArray(permissions) || permissions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Lista de permissões é obrigatória'
      });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Verify all permissions exist
    const validPermissions = await Permission.find({
      _id: { $in: permissions },
      isActive: true
    });

    if (validPermissions.length !== permissions.length) {
      return res.status(400).json({
        success: false,
        message: 'Uma ou mais permissões são inválidas ou inativas'
      });
    }

    // Assign permissions to user
    await UserPermission.assignPermissions(userId, permissions, req.user.id);

    res.json({
      success: true,
      message: 'Permissões atribuídas com sucesso ao usuário'
    });
  } catch (error) {
    console.error('Assign user permissions error:', error);
    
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
});

// @route   DELETE /api/permissions/user/:userId/:permissionId
// @desc    Remove permission from user
// @access  Private (requires permission management permission)
router.delete('/user/:userId/:permissionId', requirePermission('permissions', 'delete'), async (req, res) => {
  try {
    const { userId, permissionId } = req.params;

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Remove permission from user
    await UserPermission.removePermission(userId, permissionId);

    res.json({
      success: true,
      message: 'Permissão removida do usuário com sucesso'
    });
  } catch (error) {
    console.error('Remove user permission error:', error);
    
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'ID inválido'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @route   POST /api/permissions/initialize
// @desc    Initialize default permissions and roles
// @access  Private (requires admin permission)
router.post('/initialize', async (req, res) => {
  try {
    // Import the controller function
    const { initializeDefaultPermissions } = await import('../controllers/permissionController.js');
    
    // Call the initialization function
    await initializeDefaultPermissions(req, res);
  } catch (error) {
    console.error('Initialize permissions route error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
});

// @route   GET /api/permissions/stats/summary
// @desc    Get permissions statistics
// @access  Private (requires permission management permission)
router.get('/stats/summary', requirePermission('permissions', 'read'), async (req, res) => {
  try {
    const [totalPermissions, activePermissions, permissionsByModule, usersWithPermissions] = await Promise.all([
      Permission.countDocuments(),
      Permission.countDocuments({ isActive: true }),
      Permission.aggregate([
        {
          $group: {
            _id: '$module',
            count: { $sum: 1 },
            activeCount: {
              $sum: {
                $cond: [{ $eq: ['$isActive', true] }, 1, 0]
              }
            }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]),
      UserPermission.aggregate([
        {
          $group: {
            _id: '$user',
            permissionsCount: { $sum: 1 }
          }
        },
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            avgPermissionsPerUser: { $avg: '$permissionsCount' }
          }
        }
      ])
    ]);

    // Get most assigned permissions
    const mostAssignedPermissions = await UserPermission.aggregate([
      {
        $group: {
          _id: '$permission',
          assignedCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'permissions',
          localField: '_id',
          foreignField: '_id',
          as: 'permissionInfo'
        }
      },
      {
        $unwind: '$permissionInfo'
      },
      {
        $project: {
          _id: 1,
          assignedCount: 1,
          name: '$permissionInfo.name',
          module: '$permissionInfo.module',
          action: '$permissionInfo.action'
        }
      },
      {
        $sort: { assignedCount: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      success: true,
      data: {
        totalPermissions,
        activePermissions,
        inactivePermissions: totalPermissions - activePermissions,
        usersWithPermissions: usersWithPermissions[0]?.totalUsers || 0,
        avgPermissionsPerUser: usersWithPermissions[0]?.avgPermissionsPerUser || 0,
        permissionsByModule: permissionsByModule.reduce((acc, item) => {
          acc[item._id] = {
            total: item.count,
            active: item.activeCount,
            inactive: item.count - item.activeCount
          };
          return acc;
        }, {}),
        mostAssignedPermissions
      }
    });
  } catch (error) {
    console.error('Get permissions stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router;