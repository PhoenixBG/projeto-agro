import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome não pode exceder 100 caracteres']
  },
  email: {
    type: String,
    required: [true, 'Email é obrigatório'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email inválido']
  },
  password: {
    type: String,
    required: [true, 'Senha é obrigatória'],
    minlength: [6, 'Senha deve ter pelo menos 6 caracteres']
  },
  phone: {
    type: String,
    trim: true,
    maxlength: [20, 'Telefone não pode exceder 20 caracteres'],
    default: ''
  },
  role: {
    type: String,
    enum: ['Admin', 'Funcionario', 'Supervisor'],
    default: 'Funcionario'
  },
  
  // Sistema de permissões unificado
  permissions: {
    dashboard: {
      view: { type: Boolean, default: false },
      export: { type: Boolean, default: false }
    },
    producao: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false }
    },
    estoque: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    pedidos: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    relatorios: {
      view: { type: Boolean, default: false },
      export: { type: Boolean, default: false },
      print: { type: Boolean, default: false }
    },
    usuarios: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    cadastros: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false }
    },
    // Módulo de aplicações - adicionado para suportar a funcionalidade de aplicações
    applications: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    // Módulo de receitas
    receitas: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    // Módulo de fornecedores
    fornecedores: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    // Módulo de permissões
    permissoes: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    }
  },
  
  // Histórico de mudanças de permissões
  permissionsHistory: [{
    action: {
      type: String,
      enum: ['granted', 'revoked', 'modified'],
      required: true
    },
    module: {
      type: String,
      required: true
    },
    permission: {
      type: String,
      required: true
    },
    previousValue: {
      type: Boolean,
      required: true
    },
    newValue: {
      type: Boolean,
      required: true
    },
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    modifiedAt: {
      type: Date,
      default: Date.now
    },
    notes: {
      type: String,
      maxlength: [500, 'Observações não podem exceder 500 caracteres'],
      default: ''
    }
  }],
  
  // Campos de controle
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  
  // Auditoria
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes for performance
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ 'permissionsHistory.modifiedAt': -1 });
userSchema.index({ 'permissionsHistory.modifiedBy': 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 10 (mais eficiente para desenvolvimento)
    const hashedPassword = await bcrypt.hash(this.password, 10);
    this.password = hashedPassword;
    next();
  } catch (error) {
    next(error);
  }
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para verificar permissão específica
userSchema.methods.hasPermission = function(module, action) {
  // Admin tem todas as permissões
  if (this.role === 'Admin') return true;
  
  // Verificar permissão específica
  return this.permissions[module] && this.permissions[module][action] === true;
};

// Método para conceder permissão
userSchema.methods.grantPermission = function(module, action, grantedBy, notes = '') {
  if (!this.permissions[module]) {
    this.permissions[module] = {};
  }
  
  const previousValue = this.permissions[module][action] || false;
  this.permissions[module][action] = true;
  
  // Registrar no histórico
  this.permissionsHistory.push({
    action: 'granted',
    module,
    permission: action,
    previousValue,
    newValue: true,
    modifiedBy: grantedBy,
    notes
  });
  
  this.lastModifiedBy = grantedBy;
  return this.save();
};

// Método para revogar permissão
userSchema.methods.revokePermission = function(module, action, revokedBy, notes = '') {
  if (!this.permissions[module]) return this;
  
  const previousValue = this.permissions[module][action] || false;
  this.permissions[module][action] = false;
  
  // Registrar no histórico
  this.permissionsHistory.push({
    action: 'revoked',
    module,
    permission: action,
    previousValue,
    newValue: false,
    modifiedBy: revokedBy,
    notes
  });
  
  this.lastModifiedBy = revokedBy;
  return this.save();
};

// Método para obter resumo de permissões
userSchema.methods.getPermissionsSummary = function() {
  const summary = {};
  
  Object.keys(this.permissions).forEach(module => {
    summary[module] = [];
    Object.keys(this.permissions[module]).forEach(action => {
      if (this.permissions[module][action]) {
        summary[module].push(action);
      }
    });
  });
  
  return summary;
};

// Método estático para aplicar permissões padrão por role
userSchema.statics.getDefaultPermissions = function(role) {
  const defaults = {
    Admin: {
      dashboard: { view: true, export: true },
      producao: { view: true, create: true, edit: true, delete: true },
      estoque: { view: true, create: true, edit: true, delete: true, manage: true },
      pedidos: { view: true, create: true, edit: true, delete: true, manage: true },
      relatorios: { view: true, export: true, print: true },
      usuarios: { view: true, create: true, edit: true, delete: true, manage: true },
      cadastros: { view: true, create: true, edit: true, delete: true },
      applications: { view: true, create: true, edit: true, delete: true, manage: true },
       receitas: { view: true, create: true, edit: true, delete: true, manage: true },
       fornecedores: { view: true, create: true, edit: true, delete: true },
       permissoes: { view: true, create: true, edit: true, delete: true, manage: true }
     },
     Supervisor: {
      dashboard: { view: true, export: true },
      producao: { view: true, create: true, edit: true },
      estoque: { view: true, create: true, edit: true },
      pedidos: { view: true, create: true, edit: true },
      relatorios: { view: true, export: true, print: true },
      cadastros: { view: true, create: true, edit: true }
    },
    Funcionario: {
      dashboard: { view: true },
      producao: { view: true, create: true },
      estoque: { view: true },
      pedidos: { view: true },
      cadastros: { view: true }
    }
  };
  
  return defaults[role] || defaults.Funcionario;
};

// Instance method to get user without password
// userSchema.methods.toJSON = function() {
//   const userObject = this.toObject();
//   delete userObject.password;
//   return userObject;
// };

// Static method to find active users
userSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

const User = mongoose.model('User', userSchema);

export default User;