import mongoose from 'mongoose';

// Modelo para produtos químicos (defensivos e fertilizantes)
const chemicalProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do produto químico é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome não pode exceder 100 caracteres']
  },
  type: {
    type: String,
    enum: ['defensivo', 'fertilizante', 'herbicida', 'fungicida', 'inseticida', 'acaricida'],
    required: [true, 'Tipo do produto químico é obrigatório']
  },
  activeIngredient: {
    type: String,
    required: [true, 'Ingrediente ativo é obrigatório'],
    trim: true,
    maxlength: [200, 'Ingrediente ativo não pode exceder 200 caracteres']
  },
  concentration: {
    type: String,
    required: [true, 'Concentração é obrigatória'],
    trim: true,
    maxlength: [50, 'Concentração não pode exceder 50 caracteres']
  },
  manufacturer: {
    type: String,
    required: [true, 'Fabricante é obrigatório'],
    trim: true,
    maxlength: [100, 'Fabricante não pode exceder 100 caracteres']
  },
  registrationNumber: {
    type: String,
    required: [true, 'Número de registro é obrigatório'],
    trim: true,
    unique: true,
    maxlength: [50, 'Número de registro não pode exceder 50 caracteres']
  },
  toxicityClass: {
    type: String,
    enum: ['I', 'II', 'III', 'IV'],
    required: [true, 'Classe toxicológica é obrigatória']
  },
  environmentalClass: {
    type: String,
    enum: ['I', 'II', 'III', 'IV'],
    required: [true, 'Classe ambiental é obrigatória']
  },
  unit: {
    type: String,
    enum: ['litro', 'kg', 'ml', 'g'],
    required: [true, 'Unidade de medida é obrigatória']
  },
  currentStock: {
    type: Number,
    required: [true, 'Estoque atual é obrigatório'],
    min: [0, 'Estoque não pode ser negativo'],
    default: 0
  },
  minStock: {
    type: Number,
    default: 0,
    min: [0, 'Estoque mínimo não pode ser negativo']
  },
  maxStock: {
    type: Number,
    min: [0, 'Estoque máximo não pode ser negativo']
  },
  cost: {
    type: Number,
    min: [0, 'Custo não pode ser negativo'],
    default: 0
  },
  expirationDate: {
    type: Date,
    required: [true, 'Data de validade é obrigatória']
  },
  batchNumber: {
    type: String,
    trim: true,
    maxlength: [50, 'Número do lote não pode exceder 50 caracteres']
  },
  storageConditions: {
    type: String,
    trim: true,
    maxlength: [500, 'Condições de armazenamento não podem exceder 500 caracteres']
  },
  safetyInstructions: {
    type: String,
    trim: true,
    maxlength: [1000, 'Instruções de segurança não podem exceder 1000 caracteres']
  },
  applicationInstructions: {
    type: String,
    trim: true,
    maxlength: [1000, 'Instruções de aplicação não podem exceder 1000 caracteres']
  },
  carencyPeriod: {
    type: Number,
    min: [0, 'Período de carência não pode ser negativo'],
    default: 0,
    comment: 'Período de carência em dias'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notas não podem exceder 1000 caracteres']
  }
}, {
  timestamps: true
});

// Índices para performance
chemicalProductSchema.index({ name: 1 });
chemicalProductSchema.index({ type: 1 });
chemicalProductSchema.index({ activeIngredient: 1 });
chemicalProductSchema.index({ registrationNumber: 1 });
chemicalProductSchema.index({ isActive: 1 });
chemicalProductSchema.index({ expirationDate: 1 });
chemicalProductSchema.index({ minStock: 1, currentStock: 1 }); // Para alertas de estoque baixo

// Virtual para status do estoque
chemicalProductSchema.virtual('stockStatus').get(function() {
  if (this.currentStock <= 0) return 'out_of_stock';
  if (this.currentStock <= this.minStock) return 'low_stock';
  return 'in_stock';
});

// Virtual para verificar se está próximo do vencimento
chemicalProductSchema.virtual('isNearExpiration').get(function() {
  const today = new Date();
  const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));
  return this.expirationDate <= thirtyDaysFromNow;
});

// Virtual para verificar se está vencido
chemicalProductSchema.virtual('isExpired').get(function() {
  return this.expirationDate < new Date();
});

// Garantir que campos virtuais sejam serializados
chemicalProductSchema.set('toJSON', { virtuals: true });
chemicalProductSchema.set('toObject', { virtuals: true });

// Método estático para encontrar produtos ativos
chemicalProductSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

// Método estático para encontrar produtos por tipo
chemicalProductSchema.statics.findByType = function(type) {
  return this.find({ type, isActive: true });
};

// Método estático para encontrar produtos com estoque baixo
chemicalProductSchema.statics.findLowStock = function() {
  return this.find({
    isActive: true,
    $expr: { $lte: ['$currentStock', '$minStock'] }
  }).sort({ currentStock: 1 });
};

// Método estático para encontrar produtos próximos do vencimento
chemicalProductSchema.statics.findNearExpiration = function(days = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    isActive: true,
    expirationDate: { $lte: futureDate, $gte: new Date() }
  }).sort({ expirationDate: 1 });
};

// Método estático para encontrar produtos vencidos
chemicalProductSchema.statics.findExpired = function() {
  return this.find({
    isActive: true,
    expirationDate: { $lt: new Date() }
  }).sort({ expirationDate: -1 });
};

// Método de instância para atualizar estoque
chemicalProductSchema.methods.updateStock = function(quantity, operation = 'add', reason = '') {
  const previousStock = this.currentStock;
  
  if (operation === 'add') {
    this.currentStock += quantity;
  } else if (operation === 'subtract') {
    this.currentStock = Math.max(0, this.currentStock - quantity);
  } else if (operation === 'set') {
    this.currentStock = Math.max(0, quantity);
  } else {
    return {
      success: false,
      message: 'Operação inválida. Use: add, subtract ou set'
    };
  }
  
  return this.save().then(() => ({
    success: true,
    product: this,
    previousStock,
    newStock: this.currentStock,
    message: 'Estoque atualizado com sucesso'
  })).catch(error => ({
    success: false,
    message: 'Erro ao atualizar estoque: ' + error.message
  }));
};

// Método de instância para verificar disponibilidade
chemicalProductSchema.methods.isAvailable = function(requestedQuantity = 1) {
  return this.isActive && this.currentStock >= requestedQuantity && !this.isExpired;
};

const ChemicalProduct = mongoose.model('ChemicalProduct', chemicalProductSchema);

export default ChemicalProduct;