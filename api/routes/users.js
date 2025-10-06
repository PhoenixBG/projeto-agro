import express from 'express';
import User from '../models/User.js';
import UserPermission from '../models/UserPermission.js';
import { authenticateToken, requirePermission } from '../middleware/auth.js';
import { getAllUsers, getUserById, createUser, updateUser, deleteUser, grantPermission, revokePermission, getUserPermissionsHistory } from '../controllers/userController.js';

const router = express.Router();

// Apply authentication to all routes
router.use(authenticateToken);

// @route   GET /api/users
// @desc    Get all users with pagination and filters
// @access  Private (requires user management permission)
router.get('/', requirePermission('users', 'read'), getAllUsers);

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private (requires user management permission)
router.get('/:id', requirePermission('users', 'read'), getUserById);

// @route   POST /api/users
// @desc    Create new user
// @access  Private (requires user management permission)
router.post('/', requirePermission('users', 'create'), createUser);

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private (requires user management permission)
router.put('/:id', requirePermission('users', 'update'), updateUser);

// @route   PUT /api/users/:id/password
// @desc    Update user password (admin only)
// @access  Private (requires user management permission)
router.put('/:id/password', requirePermission('users', 'update'), async (req, res) => {
  try {
    const { newPassword } = req.body;
    const userId = req.params.id;

    // Validation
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
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Senha atualizada com sucesso'
    });
  } catch (error) {
    console.error('Update password error:', error);
    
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

// @route   DELETE /api/users/:id
// @desc    Delete user (soft delete - deactivate)
// @access  Private (requires user management permission)
router.delete('/:id', requirePermission('users', 'delete'), deleteUser);

// @route   POST /api/users/:id/grant-permission
// @desc    Grant permission to user
// @access  Private (requires user management permission)
router.post('/:id/grant-permission', requirePermission('users', 'manage'), grantPermission);

// @route   POST /api/users/:id/revoke-permission
// @desc    Revoke permission from user
// @access  Private (requires user management permission)
router.post('/:id/revoke-permission', requirePermission('users', 'manage'), revokePermission);

// @route   GET /api/users/:id/permissions-history
// @desc    Get user permissions history
// @access  Private (requires user management permission)
router.get('/:id/permissions-history', requirePermission('users', 'view'), getUserPermissionsHistory);

// @route   GET /api/users/stats/summary
// @desc    Get users statistics
// @access  Private (requires user management permission)
router.get('/stats/summary', requirePermission('users', 'read'), async (req, res) => {
  try {
    const [totalUsers, activeUsers, inactiveUsers, usersByRole] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      User.aggregate([
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        },
        {
          $sort: { count: -1 }
        }
      ])
    ]);

    // Get recent users (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        recentUsers,
        usersByRole: usersByRole.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Get users stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

export default router;