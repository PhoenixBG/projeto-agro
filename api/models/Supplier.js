import mongoose from 'mongoose';

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do fornecedor é obrigatório'],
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
    default: 'CNPJ'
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
  contact: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Nome do contato não pode exceder 100 caracteres']
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [20, 'Telefone do contato não pode exceder 20 caracteres']
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email do contato inválido']
    },
    position: {
      type: String,
      trim: true,
      maxlength: [50, 'Cargo não pode exceder 50 caracteres']
    }
  },
  category: {
    type: String,
    enum: ['Insumos', 'Embalagens', 'Ferramentas', 'Serviços', 'Outros'],
    default: 'Outros'
  },
  paymentTerms: {
    type: String,
    enum: ['À vista', '30 dias', '60 dias', '90 dias', 'Personalizado'],
    default: 'À vista'
  },
  customPaymentTerms: {
    type: String,
    trim: true,
    maxlength: [200, 'Condições personalizadas não podem exceder 200 caracteres']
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
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  lastPurchaseDate: {
    type: Date
  },
  totalPurchases: {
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
supplierSchema.index({ name: 1 });
supplierSchema.index({ email: 1 });
supplierSchema.index({ document: 1 });
supplierSchema.index({ isActive: 1 });
supplierSchema.index({ category: 1 });
supplierSchema.index({ rating: -1 });
supplierSchema.index({ lastPurchaseDate: -1 });
supplierSchema.index({ totalSpent: -1 });

// Virtual for full address
supplierSchema.virtual('fullAddress').get(function() {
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

// Virtual for supplier status
supplierSchema.virtual('status').get(function() {
  if (!this.isActive) return 'inactive';
  
  const now = new Date();
  const sixMonthsAgo = new Date(now.setMonth(now.getMonth() - 6));
  
  if (!this.lastPurchaseDate) return 'new';
  if (this.lastPurchaseDate < sixMonthsAgo) return 'inactive_purchases';
  
  return 'active';
});

// Virtual for rating stars
supplierSchema.virtual('ratingStars').get(function() {
  return '★'.repeat(this.rating) + '☆'.repeat(5 - this.rating);
});

// Ensure virtual fields are serialized
supplierSchema.set('toJSON', { virtuals: true });
supplierSchema.set('toObject', { virtuals: true });

// Static method to find active suppliers
supplierSchema.statics.findActive = function() {
  return this.find({ isActive: true }).sort({ name: 1 });
};

// Static method to find suppliers by category
supplierSchema.statics.findByCategory = function(category) {
  return this.find({ category, isActive: true }).sort({ name: 1 });
};

// Static method to find top suppliers by spending
supplierSchema.statics.findTopSuppliers = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ totalSpent: -1 })
    .limit(limit);
};

// Static method to find suppliers by rating
supplierSchema.statics.findByRating = function(minRating = 4) {
  return this.find({ 
    isActive: true,
    rating: { $gte: minRating }
  }).sort({ rating: -1, name: 1 });
};

// Static method to find recent suppliers
supplierSchema.statics.findRecentSuppliers = function(days = 30) {
  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() - days);
  
  return this.find({
    isActive: true,
    createdAt: { $gte: dateLimit }
  }).sort({ createdAt: -1 });
};

// Instance method to update purchase statistics
supplierSchema.methods.updatePurchaseStats = function(purchaseValue) {
  this.totalPurchases += 1;
  this.totalSpent += purchaseValue;
  this.lastPurchaseDate = new Date();
  return this.save();
};

// Instance method to update rating
supplierSchema.methods.updateRating = function(newRating) {
  if (newRating >= 1 && newRating <= 5) {
    this.rating = newRating;
    return this.save();
  }
  throw new Error('Rating deve estar entre 1 e 5');
};

// Pre-save middleware to format document
supplierSchema.pre('save', function(next) {
  if (this.document) {
    // Remove non-numeric characters
    this.document = this.document.replace(/\D/g, '');
  }
  next();
});

const Supplier = mongoose.model('Supplier', supplierSchema);

export default Supplier;