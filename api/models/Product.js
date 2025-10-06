import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do produto é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome não pode exceder 100 caracteres']
  },
  type: {
    type: String,
    enum: ['framboesa', 'insumo', 'embalagem', 'outros'],
    required: [true, 'Tipo do produto é obrigatório']
  },
  currentStock: {
    type: Number,
    required: [true, 'Estoque atual é obrigatório'],
    min: [0, 'Estoque não pode ser negativo'],
    default: 0
  },
  unit: {
    type: String,
    enum: ['kg', 'unidade', 'litro', 'caixa', 'saco'],
    required: [true, 'Unidade de medida é obrigatória']
  },
  minStock: {
    type: Number,
    default: 0,
    min: [0, 'Estoque mínimo não pode ser negativo']
  },
  price: {
    type: Number,
    min: [0, 'Preço não pode ser negativo'],
    default: 0
  },
  cost: {
    type: Number,
    min: [0, 'Custo não pode ser negativo'],
    default: 0
  },
  maxStock: {
    type: Number,
    min: [0, 'Estoque máximo não pode ser negativo']
  },
  location: {
    type: String,
    trim: true,
    maxlength: [100, 'Localização não pode exceder 100 caracteres']
  },
  expirationDate: {
    type: Date
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Descrição não pode exceder 500 caracteres']
  },
  category: {
    type: String,
    enum: ['framboesas', 'processados', 'congelados', 'geleias', 'sucos', 'mudas', 'sementes', 'insumos'],
    default: 'framboesas'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier'
  },
  // Campos adicionais para compatibilidade com o frontend
  sku: {
    type: String,
    trim: true,
    maxlength: [50, 'SKU não pode exceder 50 caracteres']
  },
  barcode: {
    type: String,
    trim: true,
    maxlength: [50, 'Código de barras não pode exceder 50 caracteres']
  },
  harvestDate: {
    type: String,
    trim: true
  },
  expiryDate: {
    type: String,
    trim: true
  },
  organicCertified: {
    type: Boolean,
    default: false
  },
  qualityGrade: {
    type: String,
    enum: ['A', 'B', 'C'],
    default: 'A'
  },
  storageConditions: {
    type: String,
    trim: true,
    maxlength: [200, 'Condições de armazenamento não podem exceder 200 caracteres']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notas não podem exceder 1000 caracteres']
  }
}, {
  timestamps: true
});

// Indexes for performance
productSchema.index({ name: 1 });
productSchema.index({ type: 1 });
productSchema.index({ currentStock: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ minStock: 1, currentStock: 1 }); // For low stock alerts

// Virtual for stock status
productSchema.virtual('stockStatus').get(function() {
  if (this.currentStock <= 0) return 'out_of_stock';
  if (this.currentStock <= this.minStock) return 'low_stock';
  return 'in_stock';
});

// Virtual for stock alert
productSchema.virtual('needsRestock').get(function() {
  return this.currentStock <= this.minStock;
});

// Ensure virtual fields are serialized
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

// Static method to find active products
productSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

// Static method to find products by type
productSchema.statics.findByType = function(type) {
  return this.find({ type, isActive: true });
};

// Static method to find low stock products
productSchema.statics.findLowStock = function() {
  return this.find({
    isActive: true,
    $expr: { $lte: ['$currentStock', '$minStock'] }
  }).sort({ currentStock: 1 });
};

// Static method to find out of stock products
productSchema.statics.findOutOfStock = function() {
  return this.find({
    isActive: true,
    currentStock: { $lte: 0 }
  }).sort({ name: 1 });
};

// Instance method to update stock
productSchema.methods.updateStock = function(quantity, operation = 'add', reason = '') {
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

// Instance method to check if product is available
productSchema.methods.isAvailable = function(requestedQuantity = 1) {
  return this.isActive && this.currentStock >= requestedQuantity;
};

const Product = mongoose.model('Product', productSchema);

export default Product;