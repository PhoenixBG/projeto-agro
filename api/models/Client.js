import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do cliente é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome não pode exceder 100 caracteres']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email inválido']
  },
  phone: {
    type: String,
    trim: true,
    maxlength: [20, 'Telefone não pode exceder 20 caracteres']
  },
  document: {
    type: String,
    trim: true,
    maxlength: [20, 'Documento não pode exceder 20 caracteres']
  },
  documentType: {
    type: String,
    enum: ['CPF', 'CNPJ'],
    default: 'CPF'
  },
  address: {
    street: {
      type: String,
      trim: true,
      maxlength: [200, 'Endereço não pode exceder 200 caracteres']
    },
    number: {
      type: String,
      trim: true,
      maxlength: [10, 'Número não pode exceder 10 caracteres']
    },
    complement: {
      type: String,
      trim: true,
      maxlength: [100, 'Complemento não pode exceder 100 caracteres']
    },
    neighborhood: {
      type: String,
      trim: true,
      maxlength: [100, 'Bairro não pode exceder 100 caracteres']
    },
    city: {
      type: String,
      trim: true,
      maxlength: [100, 'Cidade não pode exceder 100 caracteres']
    },
    state: {
      type: String,
      trim: true,
      maxlength: [2, 'Estado deve ter 2 caracteres'],
      uppercase: true
    },
    zipCode: {
      type: String,
      trim: true,
      maxlength: [10, 'CEP não pode exceder 10 caracteres']
    }
  },
  type: {
    type: String,
    enum: ['Pessoa Física', 'Pessoa Jurídica'],
    default: 'Pessoa Física'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Observações não podem exceder 1000 caracteres']
  },
  lastOrderDate: {
    type: Date
  },
  totalOrders: {
    type: Number,
    default: 0,
    min: 0
  },
  totalSpent: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Indexes for performance
clientSchema.index({ name: 1 });
clientSchema.index({ email: 1 });
clientSchema.index({ document: 1 });
clientSchema.index({ isActive: 1 });
clientSchema.index({ type: 1 });
clientSchema.index({ lastOrderDate: -1 });
clientSchema.index({ totalSpent: -1 });

// Virtual for full address
clientSchema.virtual('fullAddress').get(function() {
  if (!this.address || !this.address.street) return '';
  
  let address = this.address.street;
  if (this.address.number) address += `, ${this.address.number}`;
  if (this.address.complement) address += `, ${this.address.complement}`;
  if (this.address.neighborhood) address += `, ${this.address.neighborhood}`;
  if (this.address.city) address += `, ${this.address.city}`;
  if (this.address.state) address += ` - ${this.address.state}`;
  if (this.address.zipCode) address += ` - ${this.address.zipCode}`;
  
  return address;
});

// Virtual for client status
clientSchema.virtual('status').get(function() {
  if (!this.isActive) return 'inactive';
  
  const now = new Date();
  const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6));
  
  if (!this.lastOrderDate) return 'new';
  if (this.lastOrderDate < sixMonthsAgo) return 'inactive_orders';
  
  return 'active';
});

// Ensure virtual fields are serialized
clientSchema.set('toJSON', { virtuals: true });
clientSchema.set('toObject', { virtuals: true });

// Static method to find active clients
clientSchema.statics.findActive = function() {
  return this.find({ isActive: true }).sort({ name: 1 });
};

// Static method to find clients by type
clientSchema.statics.findByType = function(type) {
  return this.find({ type, isActive: true }).sort({ name: 1 });
};

// Static method to find top clients by spending
clientSchema.statics.findTopClients = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ totalSpent: -1 })
    .limit(limit);
};

// Static method to find recent clients
clientSchema.statics.findRecentClients = function(days = 30) {
  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() - days);
  
  return this.find({
    isActive: true,
    createdAt: { $gte: dateLimit }
  }).sort({ createdAt: -1 });
};

// Instance method to update order statistics
clientSchema.methods.updateOrderStats = function(orderValue) {
  this.totalOrders += 1;
  this.totalSpent += orderValue;
  this.lastOrderDate = new Date();
  return this.save();
};

// Pre-save middleware to format document
clientSchema.pre('save', function(next) {
  if (this.document) {
    // Remove non-numeric characters
    this.document = this.document.replace(/\D/g, '');
  }
  next();
});

const Client = mongoose.model('Client', clientSchema);

export default Client;