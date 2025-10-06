import mongoose from 'mongoose';

const productionEntrySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Data da produção é obrigatória'],
    default: Date.now
  },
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
  unit: {
    type: String,
    enum: ['kg', 'unidade', 'litro', 'caixa', 'saco'],
    required: [true, 'Unidade de medida é obrigatória']
  },
  quality: {
    type: String,
    enum: ['Excelente', 'Boa', 'Regular', 'Ruim'],
    default: 'Boa'
  },
  harvestArea: {
    type: String,
    trim: true,
    maxlength: [100, 'Área de colheita não pode exceder 100 caracteres']
  },
  weather: {
    type: String,
    enum: ['Ensolarado', 'Nublado', 'Chuvoso', 'Parcialmente nublado'],
    default: 'Ensolarado'
  },
  temperature: {
    type: Number,
    min: [-10, 'Temperatura muito baixa'],
    max: [50, 'Temperatura muito alta']
  },
  humidity: {
    type: Number,
    min: [0, 'Umidade não pode ser negativa'],
    max: [100, 'Umidade não pode exceder 100%']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Observações não podem exceder 500 caracteres']
  },
  harvestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Responsável pela colheita é obrigatório']
  },
  cost: {
    labor: {
      type: Number,
      default: 0,
      min: [0, 'Custo de mão de obra não pode ser negativo']
    },
    materials: {
      type: Number,
      default: 0,
      min: [0, 'Custo de materiais não pode ser negativo']
    },
    other: {
      type: Number,
      default: 0,
      min: [0, 'Outros custos não podem ser negativos']
    }
  },
  isProcessed: {
    type: Boolean,
    default: false
  },
  processedAt: {
    type: Date
  },
  batchNumber: {
    type: String,
    trim: true,
    maxlength: [50, 'Número do lote não pode exceder 50 caracteres']
  }
}, {
  timestamps: true
});

// Indexes for performance
productionEntrySchema.index({ date: -1 });
productionEntrySchema.index({ product: 1 });
productionEntrySchema.index({ harvestedBy: 1 });
productionEntrySchema.index({ quality: 1 });
productionEntrySchema.index({ isProcessed: 1 });
productionEntrySchema.index({ batchNumber: 1 });
productionEntrySchema.index({ date: -1, product: 1 });

// Virtual for total cost
productionEntrySchema.virtual('totalCost').get(function() {
  return (this.cost.labor || 0) + (this.cost.materials || 0) + (this.cost.other || 0);
});

// Virtual for cost per unit
productionEntrySchema.virtual('costPerUnit').get(function() {
  if (this.quantity <= 0) return 0;
  return this.totalCost / this.quantity;
});

// Virtual for production efficiency (kg per hour - assuming 8 hour workday)
productionEntrySchema.virtual('efficiency').get(function() {
  if (this.unit !== 'kg' || this.quantity <= 0) return 0;
  return this.quantity / 8; // kg per hour
});

// Virtual for formatted date
productionEntrySchema.virtual('formattedDate').get(function() {
  return this.date.toLocaleDateString('pt-BR');
});

// Ensure virtual fields are serialized
productionEntrySchema.set('toJSON', { virtuals: true });
productionEntrySchema.set('toObject', { virtuals: true });

// Static method to get production by date range
productionEntrySchema.statics.findByDateRange = function(startDate, endDate) {
  return this.find({
    date: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  })
  .populate('product', 'name type unit')
  .populate('harvestedBy', 'name')
  .sort({ date: -1 });
};

// Static method to get production by product
productionEntrySchema.statics.findByProduct = function(productId, limit = 50) {
  return this.find({ product: productId })
    .populate('harvestedBy', 'name')
    .sort({ date: -1 })
    .limit(limit);
};

// Static method to get production statistics
productionEntrySchema.statics.getProductionStats = async function(startDate, endDate) {
  const pipeline = [
    {
      $match: {
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      }
    },
    {
      $group: {
        _id: '$product',
        totalQuantity: { $sum: '$quantity' },
        totalCost: { $sum: { $add: ['$cost.labor', '$cost.materials', '$cost.other'] } },
        averageQuality: { $avg: { $switch: {
          branches: [
            { case: { $eq: ['$quality', 'Excelente'] }, then: 4 },
            { case: { $eq: ['$quality', 'Boa'] }, then: 3 },
            { case: { $eq: ['$quality', 'Regular'] }, then: 2 },
            { case: { $eq: ['$quality', 'Ruim'] }, then: 1 }
          ],
          default: 0
        }}},
        entries: { $sum: 1 },
        lastHarvest: { $max: '$date' }
      }
    },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'productInfo'
      }
    },
    {
      $unwind: '$productInfo'
    },
    {
      $project: {
        productName: '$productInfo.name',
        totalQuantity: 1,
        totalCost: 1,
        averageQuality: 1,
        entries: 1,
        lastHarvest: 1,
        costPerUnit: { $divide: ['$totalCost', '$totalQuantity'] }
      }
    },
    {
      $sort: { totalQuantity: -1 }
    }
  ];
  
  return await this.aggregate(pipeline);
};

// Static method to get monthly production summary
productionEntrySchema.statics.getMonthlyProduction = async function(year) {
  const pipeline = [
    {
      $match: {
        date: {
          $gte: new Date(year, 0, 1),
          $lt: new Date(year + 1, 0, 1)
        }
      }
    },
    {
      $group: {
        _id: {
          month: { $month: '$date' },
          product: '$product'
        },
        totalQuantity: { $sum: '$quantity' },
        totalCost: { $sum: { $add: ['$cost.labor', '$cost.materials', '$cost.other'] } },
        entries: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'products',
        localField: '_id.product',
        foreignField: '_id',
        as: 'productInfo'
      }
    },
    {
      $unwind: '$productInfo'
    },
    {
      $group: {
        _id: '$_id.month',
        products: {
          $push: {
            name: '$productInfo.name',
            quantity: '$totalQuantity',
            cost: '$totalCost',
            entries: '$entries'
          }
        },
        totalQuantity: { $sum: '$totalQuantity' },
        totalCost: { $sum: '$totalCost' }
      }
    },
    {
      $sort: { '_id': 1 }
    }
  ];
  
  return await this.aggregate(pipeline);
};

// Instance method to mark as processed
productionEntrySchema.methods.markAsProcessed = function() {
  this.isProcessed = true;
  this.processedAt = new Date();
  return this.save();
};

// Pre-save middleware to generate batch number if not provided
productionEntrySchema.pre('save', async function(next) {
  if (this.isNew && !this.batchNumber) {
    const date = new Date(this.date);
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    
    // Count entries for the same date to create unique batch number
    const count = await this.constructor.countDocuments({
      date: {
        $gte: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
        $lt: new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
      }
    });
    
    this.batchNumber = `${year}${month}${day}-${(count + 1).toString().padStart(3, '0')}`;
  }
  next();
});

const ProductionEntry = mongoose.model('ProductionEntry', productionEntrySchema);

export default ProductionEntry;