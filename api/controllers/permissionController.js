const User = require('../models/User');

/**
 * Permission Controller - Handles all permission and role-based access control operations
 * Manages CRUD operations for permissions, roles, and user access control
 */

// Get all available permissions (from unified system)
const getAllPermissions = async (req, res) => {
  try {
    // Define available permissions based on unified system structure
    const availablePermissions = {
      dashboard: {
        view: { name: 'dashboard.view', description: 'Visualizar dashboard' },
        manage: { name: 'dashboard.manage', description: 'Gerenciar dashboard' }
      },
      producao: {
        view: { name: 'producao.view', description: 'Visualizar produção' },
        create: { name: 'producao.create', description: 'Criar registros de produção' },
        edit: { name: 'producao.edit', description: 'Editar registros de produção' },
        delete: { name: 'producao.delete', description: 'Excluir registros de produção' }
      },
      estoque: {
        view: { name: 'estoque.view', description: 'Visualizar estoque' },
        create: { name: 'estoque.create', description: 'Criar itens de estoque' },
        edit: { name: 'estoque.edit', description: 'Editar itens de estoque' },
        delete: { name: 'estoque.delete', description: 'Excluir itens de estoque' },
        transfer: { name: 'estoque.transfer', description: 'Transferir itens de estoque' }
      },
      pedidos: {
        view: { name: 'pedidos.view', description: 'Visualizar pedidos' },
        create: { name: 'pedidos.create', description: 'Criar pedidos' },
        edit: { name: 'pedidos.edit', description: 'Editar pedidos' },
        delete: { name: 'pedidos.delete', description: 'Excluir pedidos' },
        approve: { name: 'pedidos.approve', description: 'Aprovar pedidos' }
      },
      relatorios: {
        view: { name: 'relatorios.view', description: 'Visualizar relatórios' },
        export: { name: 'relatorios.export', description: 'Exportar relatórios' },
        advanced: { name: 'relatorios.advanced', description: 'Relatórios avançados' }
      },
      usuarios: {
        view: { name: 'usuarios.view', description: 'Visualizar usuários' },
        create: { name: 'usuarios.create', description: 'Criar usuários' },
        edit: { name: 'usuarios.edit', description: 'Editar usuários' },
        delete: { name: 'usuarios.delete', description: 'Excluir usuários' },
        permissions: { name: 'usuarios.permissions', description: 'Gerenciar permissões de usuários' }
      },
      cadastros: {
        view: { name: 'cadastros.view', description: 'Visualizar cadastros' },
        create: { name: 'cadastros.create', description: 'Criar cadastros' },
        edit: { name: 'cadastros.edit', description: 'Editar cadastros' },
        delete: { name: 'cadastros.delete', description: 'Excluir cadastros' }
      },
      applications: {
        view: { name: 'applications.view', description: 'Visualizar aplicações de defensivos e fertilizantes' },
        create: { name: 'applications.create', description: 'Criar aplicações de defensivos e fertilizantes' },
        edit: { name: 'applications.edit', description: 'Editar aplicações de defensivos e fertilizantes' },
        delete: { name: 'applications.delete', description: 'Excluir aplicações de defensivos e fertilizantes' }
      }
    };

    // Flatten permissions for response
    const permissions = [];
    Object.keys(availablePermissions).forEach(module => {
      Object.keys(availablePermissions[module]).forEach(action => {
        permissions.push({
          module,
          action,
          ...availablePermissions[module][action]
        });
      });
    });

    // Apply filters
    const search = req.query.search || '';
    const category = req.query.category || '';
    
    let filteredPermissions = permissions;
    
    if (search) {
      filteredPermissions = permissions.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    if (category) {
      filteredPermissions = filteredPermissions.filter(p => p.module === category);
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const paginatedPermissions = filteredPermissions.slice(skip, skip + limit);

    res.json({
      success: true,
      data: {
        permissions: paginatedPermissions,
        pagination: {
          current: page,
          pages: Math.ceil(filteredPermissions.length / limit),
          total: filteredPermissions.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching permissions:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get permission by module and action
const getPermissionById = async (req, res) => {
  try {
    const { module, action } = req.params;

    // Define available permissions
    const availablePermissions = {
      dashboard: { view: 'Visualizar dashboard', manage: 'Gerenciar dashboard' },
      producao: { view: 'Visualizar produção', create: 'Criar registros de produção', edit: 'Editar registros de produção', delete: 'Excluir registros de produção' },
      estoque: { view: 'Visualizar estoque', create: 'Criar itens de estoque', edit: 'Editar itens de estoque', delete: 'Excluir itens de estoque', transfer: 'Transferir itens de estoque' },
      pedidos: { view: 'Visualizar pedidos', create: 'Criar pedidos', edit: 'Editar pedidos', delete: 'Excluir pedidos', approve: 'Aprovar pedidos' },
      relatorios: { view: 'Visualizar relatórios', export: 'Exportar relatórios', advanced: 'Relatórios avançados' },
      usuarios: { view: 'Visualizar usuários', create: 'Criar usuários', edit: 'Editar usuários', delete: 'Excluir usuários', permissions: 'Gerenciar permissões de usuários' },
      cadastros: { view: 'Visualizar cadastros', create: 'Criar cadastros', edit: 'Editar cadastros', delete: 'Excluir cadastros' },
      applications: { view: 'Visualizar aplicações de defensivos e fertilizantes', create: 'Criar aplicações de defensivos e fertilizantes', edit: 'Editar aplicações de defensivos e fertilizantes', delete: 'Excluir aplicações de defensivos e fertilizantes' }
    };

    if (!availablePermissions[module] || !availablePermissions[module][action]) {
      return res.status(404).json({
        success: false,
        message: 'Permissão não encontrada'
      });
    }

    const permission = {
      module,
      action,
      name: `${module}.${action}`,
      description: availablePermissions[module][action]
    };

    res.json({
      success: true,
      data: permission
    });
  } catch (error) {
    console.error('Error fetching permission:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Grant permission to user (unified system)
const grantPermissionToUser = async (req, res) => {
  try {
    const { userId, module, action } = req.body;
    const grantedBy = req.user.id;

    // Validate required fields
    if (!userId || !module || !action) {
      return res.status(400).json({
        success: false,
        message: 'ID do usuário, módulo e ação são obrigatórios'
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

    // Grant permission using unified system
    await user.grantPermission(module, action, grantedBy);

    res.json({
      success: true,
      message: 'Permissão concedida com sucesso',
      data: {
        userId: user._id,
        module,
        action,
        grantedBy
      }
    });
  } catch (error) {
    console.error('Error granting permission:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Revoke permission from user (unified system)
const revokePermissionFromUser = async (req, res) => {
  try {
    const { userId, module, action } = req.body;
    const revokedBy = req.user.id;

    // Validate required fields
    if (!userId || !module || !action) {
      return res.status(400).json({
        success: false,
        message: 'ID do usuário, módulo e ação são obrigatórios'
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

    // Revoke permission using unified system
    await user.revokePermission(module, action, revokedBy);

    res.json({
      success: true,
      message: 'Permissão revogada com sucesso',
      data: {
        userId: user._id,
        module,
        action,
        revokedBy
      }
    });
  } catch (error) {
    console.error('Error revoking permission:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get user permissions summary
const getUserPermissions = async (req, res) => {
  try {
    const { userId } = req.params;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Get permissions summary
    const permissionsSummary = user.getPermissionsSummary();

    res.json({
      success: true,
      data: {
        userId: user._id,
        userName: user.name,
        role: user.role,
        permissions: permissionsSummary
      }
    });
  } catch (error) {
    console.error('Error getting user permissions:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get available roles (unified system)
const getAllRoles = async (req, res) => {
  try {
    // Define available roles with default permissions
    const availableRoles = {
      admin: {
        name: 'Administrador',
        description: 'Acesso completo ao sistema',
        level: 10,
        permissions: 'all' // Admin has all permissions
      },
      gerente: {
        name: 'Gerente',
        description: 'Gerenciamento de operações',
        level: 5,
        permissions: User.getDefaultPermissions('gerente')
      },
      supervisor: {
        name: 'Supervisor',
        description: 'Supervisão de atividades',
        level: 3,
        permissions: User.getDefaultPermissions('supervisor')
      },
      operador: {
        name: 'Operador',
        description: 'Operações básicas',
        level: 1,
        permissions: User.getDefaultPermissions('operador')
      }
    };

    // Convert to array format
    const roles = Object.keys(availableRoles).map(key => ({
      id: key,
      ...availableRoles[key]
    }));

    // Apply filters
    const search = req.query.search || '';
    let filteredRoles = roles;
    
    if (search) {
      filteredRoles = roles.filter(role => 
        role.name.toLowerCase().includes(search.toLowerCase()) ||
        role.description.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const paginatedRoles = filteredRoles.slice(skip, skip + limit);

    res.json({
      success: true,
      data: {
        roles: paginatedRoles,
        pagination: {
          current: page,
          pages: Math.ceil(filteredRoles.length / limit),
          total: filteredRoles.length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching roles:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get role by ID (unified system)
const getRoleById = async (req, res) => {
  try {
    const { id } = req.params;

    // Define available roles
    const availableRoles = {
      admin: {
        name: 'Administrador',
        description: 'Acesso completo ao sistema',
        level: 10,
        permissions: 'all'
      },
      gerente: {
        name: 'Gerente',
        description: 'Gerenciamento de operações',
        level: 5,
        permissions: User.getDefaultPermissions('gerente')
      },
      supervisor: {
        name: 'Supervisor',
        description: 'Supervisão de atividades',
        level: 3,
        permissions: User.getDefaultPermissions('supervisor')
      },
      operador: {
        name: 'Operador',
        description: 'Operações básicas',
        level: 1,
        permissions: User.getDefaultPermissions('operador')
      }
    };

    if (!availableRoles[id]) {
      return res.status(404).json({
        success: false,
        message: 'Função não encontrada'
      });
    }

    const role = {
      id,
      ...availableRoles[id]
    };

    res.json({
      success: true,
      data: role
    });
  } catch (error) {
    console.error('Error fetching role:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Update user role (unified system)
const updateUserRole = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const updatedBy = req.user.id;

    // Validate required fields
    if (!userId || !role) {
      return res.status(400).json({
        success: false,
        message: 'ID do usuário e função são obrigatórios'
      });
    }

    // Validate role
    const validRoles = ['admin', 'gerente', 'supervisor', 'operador'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Função inválida'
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

    // Update user role and reset permissions to default for new role
    const oldRole = user.role;
    user.role = role;
    user.permissions = User.getDefaultPermissions(role);
    user.lastModifiedBy = updatedBy;
    user.updatedAt = new Date();

    // Add to permissions history
    user.permissionsHistory.push({
      action: 'role_change',
      module: 'system',
      permission: 'role',
      oldValue: oldRole,
      newValue: role,
      modifiedBy: updatedBy,
      modifiedAt: new Date()
    });

    await user.save();

    res.json({
      success: true,
      message: 'Função do usuário atualizada com sucesso',
      data: {
        userId: user._id,
        userName: user.name,
        oldRole,
        newRole: role,
        updatedBy
      }
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get permission categories (unified system)
const getPermissionCategories = async (req, res) => {
  try {
    const categories = [
      { id: 'dashboard', name: 'Dashboard', description: 'Acesso ao painel principal' },
      { id: 'producao', name: 'Produção', description: 'Gestão de produção agrícola' },
      { id: 'estoque', name: 'Estoque', description: 'Controle de estoque e inventário' },
      { id: 'pedidos', name: 'Pedidos', description: 'Gestão de pedidos e vendas' },
      { id: 'relatorios', name: 'Relatórios', description: 'Geração e visualização de relatórios' },
      { id: 'usuarios', name: 'Usuários', description: 'Gestão de usuários e permissões' },
      { id: 'cadastros', name: 'Cadastros', description: 'Cadastros gerais do sistema' }
    ];
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching permission categories:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get users by role (unified system)
const getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;
    
    // Validate role
    const validRoles = ['admin', 'gerente', 'supervisor', 'operador'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Função inválida'
      });
    }

    // Find users with the specified role
    const users = await User.find({ role, isActive: true })
      .select('name email role createdAt lastLogin')
      .sort({ name: 1 });

    res.json({
      success: true,
      data: {
        role,
        users,
        count: users.length
      }
    });
  } catch (error) {
    console.error('Error fetching users by role:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Get role statistics (unified system)
const getRoleStatistics = async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 },
          users: {
            $push: {
              id: '$_id',
              name: '$name',
              email: '$email',
              lastLogin: '$lastLogin'
            }
          }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Format the response with role information
    const roleInfo = {
      admin: { name: 'Administrador', description: 'Acesso total ao sistema' },
      gerente: { name: 'Gerente', description: 'Gestão geral e relatórios' },
      supervisor: { name: 'Supervisor', description: 'Supervisão de operações' },
      operador: { name: 'Operador', description: 'Operações básicas' }
    };

    const formattedStats = stats.map(stat => ({
      role: stat._id,
      roleName: roleInfo[stat._id]?.name || stat._id,
      description: roleInfo[stat._id]?.description || '',
      count: stat.count,
      users: stat.users
    }));

    res.json({
      success: true,
      data: {
        statistics: formattedStats,
        totalUsers: stats.reduce((sum, stat) => sum + stat.count, 0)
      }
    });
  } catch (error) {
    console.error('Error fetching role statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Check user permissions (unified system)
const checkUserPermissions = async (req, res) => {
  try {
    const { userId } = req.params;
    const { module, action } = req.query;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    let hasPermission = false;
    let permissionsSummary = user.getPermissionsSummary();

    // Check specific permission if module and action provided
    if (module && action) {
      hasPermission = user.hasPermission(module, action);
    }

    res.json({
      success: true,
      data: {
        userId: user._id,
        userName: user.name,
        role: user.role,
        permissions: permissionsSummary,
        hasPermission: (module && action) ? hasPermission : undefined,
        checkedPermission: (module && action) ? { module, action } : undefined
      }
    });
  } catch (error) {
    console.error('Error checking user permissions:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};

// Initialize default system (unified system)
const initializeDefaultSystem = async (req, res) => {
  try {
    // Check if admin user already exists
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (adminExists) {
      return res.json({
        success: true,
        message: 'Sistema já foi inicializado',
        data: {
          adminExists: true,
          adminUser: {
            id: adminExists._id,
            name: adminExists.name,
            email: adminExists.email
          }
        }
      });
    }

    // Create default admin user if none exists
    const defaultAdmin = new User({
      name: 'Administrador',
      email: 'admin@sistema.com',
      password: 'admin123', // This will be hashed by the User model
      role: 'admin',
      permissions: User.getDefaultPermissions('admin'),
      isActive: true,
      createdBy: null // System created
    });

    await defaultAdmin.save();

    res.json({
      success: true,
      message: 'Sistema inicializado com sucesso',
      data: {
        adminCreated: true,
        adminUser: {
          id: defaultAdmin._id,
          name: defaultAdmin.name,
          email: defaultAdmin.email,
          role: defaultAdmin.role
        },
        defaultCredentials: {
          email: 'admin@sistema.com',
          password: 'admin123'
        }
      }
    });
  } catch (error) {
    console.error('Error initializing default system:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: error.message
    });
  }
};



module.exports = {
  // Permission management (unified system)
  getAllPermissions,
  getPermissionById,
  grantPermissionToUser,
  revokePermissionFromUser,
  getUserPermissions,
  
  // Role management (unified system)
  getAllRoles,
  getRoleById,
  updateUserRole,
  getUsersByRole,
  getRoleStatistics,
  
  // Permission checking (unified system)
  checkUserPermissions,
  getPermissionCategories,
  
  // System initialization (unified system)
  initializeDefaultSystem
};