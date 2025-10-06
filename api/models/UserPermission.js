import mongoose from 'mongoose';

const userPermissionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Usuário é obrigatório']
  },
  permission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission',
    required: [true, 'Permissão é obrigatória']
  },
  isGranted: {
    type: Boolean,
    default: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Usuário que atribuiu é obrigatório']
  },
  assignedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notas não podem exceder 500 caracteres']
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate user-permission combinations
userPermissionSchema.index({ user: 1, permission: 1 }, { unique: true });
userPermissionSchema.index({ user: 1 });
userPermissionSchema.index({ permission: 1 });
userPermissionSchema.index({ assignedBy: 1 });
userPermissionSchema.index({ isGranted: 1 });

// Static method to get user permissions with details
userPermissionSchema.statics.getUserPermissions = async function(userId) {
  return await this.find({ user: userId, isGranted: true })
    .populate('permission', 'name description module action isActive')
    .populate('assignedBy', 'name email')
    .sort({ 'permission.module': 1, 'permission.name': 1 });
};

// Static method to get users with specific permission
userPermissionSchema.statics.getUsersWithPermission = async function(permissionId) {
  return await this.find({ permission: permissionId, isGranted: true })
    .populate('user', 'name email role isActive')
    .populate('assignedBy', 'name email')
    .sort({ 'user.name': 1 });
};

// Static method to check if user has specific permission
userPermissionSchema.statics.hasPermission = async function(userId, permissionName) {
  const result = await this.findOne({
    user: userId,
    isGranted: true
  })
  .populate({
    path: 'permission',
    match: { name: permissionName, isActive: true }
  });
  
  return result && result.permission;
};

// Static method to grant permission to user
userPermissionSchema.statics.grantPermission = async function(userId, permissionId, assignedById, notes = '') {
  return await this.findOneAndUpdate(
    { user: userId, permission: permissionId },
    {
      isGranted: true,
      assignedBy: assignedById,
      assignedAt: new Date(),
      notes
    },
    { upsert: true, new: true }
  );
};

// Static method to revoke permission from user
userPermissionSchema.statics.revokePermission = async function(userId, permissionId) {
  return await this.findOneAndUpdate(
    { user: userId, permission: permissionId },
    { isGranted: false },
    { new: true }
  );
};

// Static method to get permission summary for user
userPermissionSchema.statics.getPermissionSummary = async function(userId) {
  const permissions = await this.getUserPermissions(userId);
  
  const summary = {};
  permissions.forEach(up => {
    const module = up.permission.module;
    if (!summary[module]) {
      summary[module] = [];
    }
    summary[module].push({
      name: up.permission.name,
      description: up.permission.description,
      action: up.permission.action,
      assignedAt: up.assignedAt,
      assignedBy: up.assignedBy
    });
  });
  
  return summary;
};

const UserPermission = mongoose.model('UserPermission', userPermissionSchema);

export default UserPermission;