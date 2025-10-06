import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Produto é obrigatório']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantidade é obrigatória'],
    min: [0.01, 'Quantidade deve ser maior que zero']
  },
  unitPrice: {
    type: Number,
    required: [true, 'Preço unitário é obrigatório'],
    min: [0, 'Preço não pode ser negativo']
  },
  totalPrice: {
    type: Number,
    required: [true, 'Preço total é obrigatório'],
    min: [0, 'Preço total não pode ser negativo']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [200, 'Observações do item não podem exceder 200 caracteres']
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    trim: true
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Cliente é obrigatório']
  },
  items: {
    type: [orderItemSchema],
    required: [true, 'Itens do pedido são obrigatórios'],
    validate: {
      validator: function(items) {
        return items && items.length > 0;
      },
      message: 'Pedido deve ter pelo menos um item'
    }
  },
  status: {
    type: String,
    enum: ['Pendente', 'Confirmado', 'Preparando', 'Pronto', 'Entregue', 'Cancelado'],
    default: 'Pendente'
  },
  orderDate: {
    type: Date,
    required: [true, 'Data do pedido é obrigatória'],
    default: Date.now
  },
  deliveryDate: {
    type: Date
  },
  deliveryAddress: {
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
  subtotal: {
    type: Number,
    required: [true, 'Subtotal é obrigatório'],
    min: [0, 'Subtotal não pode ser negativo']
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, 'Desconto não pode ser negativo']
  },
  discountType: {
    type: String,
    enum: ['Valor', 'Percentual'],
    default: 'Valor'
  },
  shipping: {
    type: Number,
    default: 0,
    min: [0, 'Frete não pode ser negativo']
  },
  total: {
    type: Number,
    required: [true, 'Total é obrigatório'],
    min: [0, 'Total não pode ser negativo']
  },
  paymentMethod: {
    type: String,
    enum: ['Dinheiro', 'Cartão', 'PIX', 'Transferência', 'Boleto', 'Crediário'],
    default: 'Dinheiro'
  },
  paymentStatus: {
    type: String,
    enum: ['Pendente', 'Pago', 'Parcial', 'Cancelado'],
    default: 'Pendente'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Observações não podem exceder 1000 caracteres']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Usuário criador é obrigatório']
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  statusHistory: [{
    status: {
      type: String,
      enum: ['Pendente', 'Confirmado', 'Preparando', 'Pronto', 'Entregue', 'Cancelado']
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, 'Observações do status não podem exceder 200 caracteres']
    }
  }]
}, {
  timestamps: true
});

// Indexes for performance
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ client: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderDate: -1 });
orderSchema.index({ deliveryDate: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdBy: 1 });
orderSchema.index({ orderDate: -1, status: 1 });

// Virtual for full delivery address
orderSchema.virtual('fullDeliveryAddress').get(function() {
  if (!this.deliveryAddress || !this.deliveryAddress.street) return '';
  
  let address = this.deliveryAddress.street;
  if (this.deliveryAddress.number) address += `, ${this.deliveryAddress.number}`;
  if (this.deliveryAddress.complement) address += `, ${this.deliveryAddress.complement}`;
  if (this.deliveryAddress.neighborhood) address += `, ${this.deliveryAddress.neighborhood}`;
  if (this.deliveryAddress.city) address += `, ${this.deliveryAddress.city}`;
  if (this.deliveryAddress.state) address += ` - ${this.deliveryAddress.state}`;
  if (this.deliveryAddress.zipCode) address += ` - ${this.deliveryAddress.zipCode}`;
  
  return address;
});

// Virtual for order age in days
orderSchema.virtual('ageInDays').get(function() {
  const now = new Date();
  const orderDate = new Date(this.orderDate);
  const diffTime = Math.abs(now - orderDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for is overdue
orderSchema.virtual('isOverdue').get(function() {
  if (!this.deliveryDate || this.status === 'Entregue' || this.status === 'Cancelado') {
    return false;
  }
  return new Date() > new Date(this.deliveryDate);
});

// Virtual for formatted order date
orderSchema.virtual('formattedOrderDate').get(function() {
  return this.orderDate.toLocaleDateString('pt-BR');
});

// Virtual for formatted delivery date
orderSchema.virtual('formattedDeliveryDate').get(function() {
  return this.deliveryDate ? this.deliveryDate.toLocaleDateString('pt-BR') : '';
});

// Ensure virtual fields are serialized
orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

// Static method to find orders by status
orderSchema.statics.findByStatus = function(status) {
  return this.find({ status })
    .populate('client', 'name email phone')
    .populate('createdBy', 'name')
    .sort({ orderDate: -1 });
};

// Static method to find orders by date range
orderSchema.statics.findByDateRange = function(startDate, endDate) {
  return this.find({
    orderDate: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  })
  .populate('client', 'name email phone')
  .populate('createdBy', 'name')
  .sort({ orderDate: -1 });
};

// Static method to find overdue orders
orderSchema.statics.findOverdue = function() {
  return this.find({
    deliveryDate: { $lt: new Date() },
    status: { $nin: ['Entregue', 'Cancelado'] }
  })
  .populate('client', 'name email phone')
  .sort({ deliveryDate: 1 });
};

// Static method to get order statistics
orderSchema.statics.getOrderStats = async function(startDate, endDate) {
  const pipeline = [
    {
      $match: {
        orderDate: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$total' },
        averageOrderValue: { $avg: '$total' },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'Pendente'] }, 1, 0] }
        },
        deliveredOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'Entregue'] }, 1, 0] }
        },
        cancelledOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'Cancelado'] }, 1, 0] }
        }
      }
    }
  ];
  
  const result = await this.aggregate(pipeline);
  return result[0] || {
    totalOrders: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0
  };
};

// Instance method to calculate totals
orderSchema.methods.calculateTotals = function() {
  // Calculate subtotal from items
  this.subtotal = this.items.reduce((sum, item) => sum + item.totalPrice, 0);
  
  // Calculate discount amount
  let discountAmount = 0;
  if (this.discount > 0) {
    if (this.discountType === 'Percentual') {
      discountAmount = (this.subtotal * this.discount) / 100;
    } else {
      discountAmount = this.discount;
    }
  }
  
  // Calculate total
  this.total = this.subtotal - discountAmount + (this.shipping || 0);
  
  return this;
};

// Instance method to update status
orderSchema.methods.updateStatus = function(newStatus, userId, notes = '') {
  const oldStatus = this.status;
  this.status = newStatus;
  this.updatedBy = userId;
  
  // Add to status history
  this.statusHistory.push({
    status: newStatus,
    changedAt: new Date(),
    changedBy: userId,
    notes
  });
  
  return this.save();
};

// Instance method to check if can be cancelled
orderSchema.methods.canBeCancelled = function() {
  return ['Pendente', 'Confirmado'].includes(this.status);
};

// Pre-save middleware to generate order number
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Count orders for today to create unique order number
    const count = await this.constructor.countDocuments({
      orderDate: {
        $gte: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
        $lt: new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
      }
    });
    
    this.orderNumber = `PED${year}${month}${day}${(count + 1).toString().padStart(3, '0')}`;
  }
  
  // Recalculate totals before saving
  this.calculateTotals();
  
  // Add initial status to history if new order
  if (this.isNew) {
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date(),
      changedBy: this.createdBy,
      notes: 'Pedido criado'
    });
  }
  
  next();
});

const Order = mongoose.model('Order', orderSchema);

export default Order;