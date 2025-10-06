import mongoose from 'mongoose';

const permissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome da permissão é obrigatório'],
    unique: true,
    trim: true,
    maxlength: [100, 'Nome não pode exceder 100 caracteres']
  },
  description: {
    type: String,
    required: [true, 'Descrição é obrigatória'],
    trim: true,
    maxlength: [255, 'Descrição não pode exceder 255 caracteres']
  },
  module: {
    type: String,
    enum: ['Dashboard', 'Produção', 'Estoque', 'Pedidos', 'Relatórios', 'Usuários', 'Cadastros', 'Permissões', 'Aplicações'],
    required: [true, 'Módulo é obrigatório']
  },
  action: {
    type: String,
    enum: ['view', 'create', 'edit', 'delete', 'manage', 'export', 'print', 'approve'],
    required: [true, 'Ação é obrigatória']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
permissionSchema.index({ name: 1 });
permissionSchema.index({ module: 1 });
permissionSchema.index({ isActive: 1 });
permissionSchema.index({ module: 1, action: 1 });

// Static method to find active permissions
permissionSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

// Static method to find permissions by module
permissionSchema.statics.findByModule = function(module) {
  return this.find({ module, isActive: true });
};

// Static method to get permissions grouped by module
permissionSchema.statics.getGroupedByModule = async function() {
  const permissions = await this.find({ isActive: true }).sort({ module: 1, name: 1 });
  
  const grouped = {};
  permissions.forEach(permission => {
    if (!grouped[permission.module]) {
      grouped[permission.module] = [];
    }
    grouped[permission.module].push(permission);
  });
  
  return grouped;
};

const Permission = mongoose.model('Permission', permissionSchema);

export default Permission;