import mongoose from 'mongoose';

// Modelo para produtos utilizados na receita
const recipeProductSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChemicalProduct',
    required: [true, 'Produto é obrigatório']
  },
  dosage: {
    type: Number,
    required: [true, 'Dosagem é obrigatória'],
    min: [0, 'Dosagem não pode ser negativa']
  },
  unit: {
    type: String,
    enum: ['ml/ha', 'l/ha', 'g/ha', 'kg/ha', 'ml/100l', 'g/100l'],
    required: [true, 'Unidade da dosagem é obrigatória']
  },
  applicationOrder: {
    type: Number,
    default: 1,
    min: [1, 'Ordem de aplicação deve ser maior que 0']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notas não podem exceder 500 caracteres']
  }
}, { _id: false });

// Modelo principal para receitas agronômicas
const agronomicRecipeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome da receita é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome não pode exceder 100 caracteres']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Descrição não pode exceder 500 caracteres']
  },
  targetPest: {
    type: String,
    required: [true, 'Praga/doença alvo é obrigatória'],
    trim: true,
    maxlength: [200, 'Praga/doença alvo não pode exceder 200 caracteres']
  },
  crop: {
    type: String,
    required: [true, 'Cultura é obrigatória'],
    trim: true,
    maxlength: [100, 'Cultura não pode exceder 100 caracteres']
  },
  growthStage: {
    type: String,
    enum: ['plantio', 'desenvolvimento', 'floração', 'frutificação', 'colheita', 'pós-colheita'],
    required: [true, 'Estágio de crescimento é obrigatório']
  },
  applicationMethod: {
    type: String,
    enum: ['pulverização', 'irrigação', 'solo', 'foliar', 'tratamento_sementes'],
    required: [true, 'Método de aplicação é obrigatório']
  },
  products: [recipeProductSchema],
  waterVolume: {
    type: Number,
    required: [true, 'Volume de água é obrigatório'],
    min: [0, 'Volume de água não pode ser negativo'],
    comment: 'Volume de água em litros por hectare'
  },
  applicationInterval: {
    type: Number,
    min: [1, 'Intervalo de aplicação deve ser maior que 0'],
    comment: 'Intervalo entre aplicações em dias'
  },
  maxApplications: {
    type: Number,
    min: [1, 'Número máximo de aplicações deve ser maior que 0'],
    default: 1
  },
  carencyPeriod: {
    type: Number,
    min: [0, 'Período de carência não pode ser negativo'],
    default: 0,
    comment: 'Período de carência em dias'
  },
  weatherConditions: {
    temperature: {
      min: { type: Number, comment: 'Temperatura mínima em °C' },
      max: { type: Number, comment: 'Temperatura máxima em °C' }
    },
    humidity: {
      min: { type: Number, comment: 'Umidade mínima em %' },
      max: { type: Number, comment: 'Umidade máxima em %' }
    },
    windSpeed: {
      max: { type: Number, comment: 'Velocidade máxima do vento em km/h' }
    },
    avoidRain: {
      type: Boolean,
      default: true,
      comment: 'Evitar aplicação com previsão de chuva'
    },
    rainFreeHours: {
      type: Number,
      default: 4,
      comment: 'Horas sem chuva após aplicação'
    }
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
  technician: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Técnico responsável é obrigatório']
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvalDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['rascunho', 'pendente_aprovacao', 'aprovada', 'rejeitada', 'inativa'],
    default: 'rascunho'
  },
  rejectionReason: {
    type: String,
    trim: true,
    maxlength: [500, 'Motivo da rejeição não pode exceder 500 caracteres']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  version: {
    type: Number,
    default: 1,
    min: [1, 'Versão deve ser maior que 0']
  },
  previousVersion: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AgronomicRecipe'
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
agronomicRecipeSchema.index({ name: 1 });
agronomicRecipeSchema.index({ targetPest: 1 });
agronomicRecipeSchema.index({ crop: 1 });
agronomicRecipeSchema.index({ growthStage: 1 });
agronomicRecipeSchema.index({ status: 1 });
agronomicRecipeSchema.index({ isActive: 1 });
agronomicRecipeSchema.index({ technician: 1 });
agronomicRecipeSchema.index({ approvedBy: 1 });
agronomicRecipeSchema.index({ 'products.product': 1 });

// Virtual para calcular custo total da receita
agronomicRecipeSchema.virtual('totalCost').get(function() {
  if (!this.products || this.products.length === 0) return 0;
  
  return this.products.reduce((total, item) => {
    if (item.product && item.product.cost) {
      return total + (item.dosage * item.product.cost);
    }
    return total;
  }, 0);
});

// Virtual para verificar se todos os produtos estão disponíveis
agronomicRecipeSchema.virtual('allProductsAvailable').get(function() {
  if (!this.products || this.products.length === 0) return false;
  
  return this.products.every(item => {
    if (item.product && typeof item.product.isAvailable === 'function') {
      return item.product.isAvailable(item.dosage);
    }
    return false;
  });
});

// Garantir que campos virtuais sejam serializados
agronomicRecipeSchema.set('toJSON', { virtuals: true });
agronomicRecipeSchema.set('toObject', { virtuals: true });

// Método estático para encontrar receitas ativas
agronomicRecipeSchema.statics.findActive = function() {
  return this.find({ isActive: true, status: 'aprovada' });
};

// Método estático para encontrar receitas por cultura
agronomicRecipeSchema.statics.findByCrop = function(crop) {
  return this.find({ crop, isActive: true, status: 'aprovada' });
};

// Método estático para encontrar receitas por praga/doença
agronomicRecipeSchema.statics.findByTargetPest = function(targetPest) {
  return this.find({ 
    targetPest: new RegExp(targetPest, 'i'), 
    isActive: true, 
    status: 'aprovada' 
  });
};

// Método estático para encontrar receitas por estágio de crescimento
agronomicRecipeSchema.statics.findByGrowthStage = function(growthStage) {
  return this.find({ growthStage, isActive: true, status: 'aprovada' });
};

// Método estático para encontrar receitas pendentes de aprovação
agronomicRecipeSchema.statics.findPendingApproval = function() {
  return this.find({ status: 'pendente_aprovacao', isActive: true });
};

// Método de instância para aprovar receita
agronomicRecipeSchema.methods.approve = function(approvedBy) {
  this.status = 'aprovada';
  this.approvedBy = approvedBy;
  this.approvalDate = new Date();
  this.rejectionReason = undefined;
  
  return this.save();
};

// Método de instância para rejeitar receita
agronomicRecipeSchema.methods.reject = function(rejectionReason) {
  this.status = 'rejeitada';
  this.rejectionReason = rejectionReason;
  this.approvedBy = undefined;
  this.approvalDate = undefined;
  
  return this.save();
};

// Método de instância para criar nova versão
agronomicRecipeSchema.methods.createNewVersion = function(updates) {
  const newRecipe = new this.constructor({
    ...this.toObject(),
    ...updates,
    _id: undefined,
    version: this.version + 1,
    previousVersion: this._id,
    status: 'rascunho',
    approvedBy: undefined,
    approvalDate: undefined,
    rejectionReason: undefined,
    createdAt: undefined,
    updatedAt: undefined
  });
  
  return newRecipe.save();
};

// Método de instância para verificar compatibilidade climática
agronomicRecipeSchema.methods.isWeatherSuitable = function(currentWeather) {
  const conditions = this.weatherConditions;
  
  if (!conditions || !currentWeather) return true;
  
  // Verificar temperatura
  if (conditions.temperature) {
    if (conditions.temperature.min && currentWeather.temperature < conditions.temperature.min) return false;
    if (conditions.temperature.max && currentWeather.temperature > conditions.temperature.max) return false;
  }
  
  // Verificar umidade
  if (conditions.humidity) {
    if (conditions.humidity.min && currentWeather.humidity < conditions.humidity.min) return false;
    if (conditions.humidity.max && currentWeather.humidity > conditions.humidity.max) return false;
  }
  
  // Verificar vento
  if (conditions.windSpeed && conditions.windSpeed.max) {
    if (currentWeather.windSpeed > conditions.windSpeed.max) return false;
  }
  
  // Verificar chuva
  if (conditions.avoidRain && currentWeather.rainProbability > 30) return false;
  
  return true;
};

const AgronomicRecipe = mongoose.model('AgronomicRecipe', agronomicRecipeSchema);

export default AgronomicRecipe;