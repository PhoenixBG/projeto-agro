import mongoose from 'mongoose';

// Modelo para produtos aplicados
const appliedProductSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChemicalProduct',
    required: [true, 'Produto é obrigatório']
  },
  dosageUsed: {
    type: Number,
    required: [true, 'Dosagem utilizada é obrigatória'],
    min: [0, 'Dosagem não pode ser negativa']
  },
  unit: {
    type: String,
    enum: ['ml/ha', 'l/ha', 'g/ha', 'kg/ha', 'ml/100l', 'g/100l'],
    required: [true, 'Unidade da dosagem é obrigatória']
  },
  totalQuantityUsed: {
    type: Number,
    required: [true, 'Quantidade total utilizada é obrigatória'],
    min: [0, 'Quantidade não pode ser negativa']
  },
  batchNumber: {
    type: String,
    trim: true,
    maxlength: [50, 'Número do lote não pode exceder 50 caracteres']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notas não podem exceder 500 caracteres']
  }
}, { _id: false });

// Modelo para condições climáticas durante a aplicação
const weatherConditionsSchema = new mongoose.Schema({
  temperature: {
    type: Number,
    required: [true, 'Temperatura é obrigatória'],
    comment: 'Temperatura em °C'
  },
  humidity: {
    type: Number,
    required: [true, 'Umidade é obrigatória'],
    min: [0, 'Umidade não pode ser negativa'],
    max: [100, 'Umidade não pode exceder 100%'],
    comment: 'Umidade relativa em %'
  },
  windSpeed: {
    type: Number,
    required: [true, 'Velocidade do vento é obrigatória'],
    min: [0, 'Velocidade do vento não pode ser negativa'],
    comment: 'Velocidade do vento em km/h'
  },
  windDirection: {
    type: String,
    enum: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    comment: 'Direção do vento'
  },
  pressure: {
    type: Number,
    min: [0, 'Pressão não pode ser negativa'],
    comment: 'Pressão atmosférica em hPa'
  },
  cloudCover: {
    type: String,
    enum: ['claro', 'parcialmente_nublado', 'nublado', 'encoberto'],
    comment: 'Cobertura de nuvens'
  },
  rainProbability: {
    type: Number,
    min: [0, 'Probabilidade de chuva não pode ser negativa'],
    max: [100, 'Probabilidade de chuva não pode exceder 100%'],
    comment: 'Probabilidade de chuva em %'
  }
}, { _id: false });

// Modelo principal para aplicações
const applicationSchema = new mongoose.Schema({
  recipe: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AgronomicRecipe',
    required: [true, 'Receita agronômica é obrigatória']
  },
  applicationDate: {
    type: Date,
    required: [true, 'Data da aplicação é obrigatória']
  },
  startTime: {
    type: String,
    required: [true, 'Horário de início é obrigatório'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de horário inválido (HH:MM)']
  },
  endTime: {
    type: String,
    required: [true, 'Horário de término é obrigatório'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Formato de horário inválido (HH:MM)']
  },
  area: {
    type: Number,
    required: [true, 'Área aplicada é obrigatória'],
    min: [0, 'Área não pode ser negativa'],
    comment: 'Área em hectares'
  },
  location: {
    type: String,
    required: [true, 'Localização é obrigatória'],
    trim: true,
    maxlength: [200, 'Localização não pode exceder 200 caracteres']
  },
  coordinates: {
    latitude: {
      type: Number,
      min: [-90, 'Latitude deve estar entre -90 e 90'],
      max: [90, 'Latitude deve estar entre -90 e 90']
    },
    longitude: {
      type: Number,
      min: [-180, 'Longitude deve estar entre -180 e 180'],
      max: [180, 'Longitude deve estar entre -180 e 180']
    }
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
  targetPest: {
    type: String,
    required: [true, 'Praga/doença alvo é obrigatória'],
    trim: true,
    maxlength: [200, 'Praga/doença alvo não pode exceder 200 caracteres']
  },
  applicationMethod: {
    type: String,
    enum: ['pulverização', 'irrigação', 'solo', 'foliar', 'tratamento_sementes'],
    required: [true, 'Método de aplicação é obrigatório']
  },
  equipment: {
    type: String,
    required: [true, 'Equipamento utilizado é obrigatório'],
    trim: true,
    maxlength: [100, 'Equipamento não pode exceder 100 caracteres']
  },
  products: [appliedProductSchema],
  waterVolume: {
    type: Number,
    required: [true, 'Volume de água é obrigatório'],
    min: [0, 'Volume de água não pode ser negativo'],
    comment: 'Volume total de água utilizado em litros'
  },
  waterVolumePerHa: {
    type: Number,
    required: [true, 'Volume de água por hectare é obrigatório'],
    min: [0, 'Volume de água por hectare não pode ser negativo'],
    comment: 'Volume de água por hectare em l/ha'
  },
  weatherConditions: weatherConditionsSchema,
  applicator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Aplicador é obrigatório']
  },
  supervisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  technician: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Técnico responsável é obrigatório']
  },
  status: {
    type: String,
    enum: ['planejada', 'em_andamento', 'concluida', 'cancelada', 'suspensa'],
    default: 'planejada'
  },
  effectiveness: {
    rating: {
      type: Number,
      min: [1, 'Avaliação deve ser entre 1 e 5'],
      max: [5, 'Avaliação deve ser entre 1 e 5']
    },
    evaluationDate: {
      type: Date
    },
    evaluatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notas da avaliação não podem exceder 1000 caracteres']
    }
  },
  carencyPeriodEnd: {
    type: Date,
    comment: 'Data de término do período de carência'
  },
  nextApplicationDate: {
    type: Date,
    comment: 'Data sugerida para próxima aplicação'
  },
  cost: {
    products: {
      type: Number,
      min: [0, 'Custo dos produtos não pode ser negativo'],
      default: 0
    },
    labor: {
      type: Number,
      min: [0, 'Custo da mão de obra não pode ser negativo'],
      default: 0
    },
    equipment: {
      type: Number,
      min: [0, 'Custo do equipamento não pode ser negativo'],
      default: 0
    },
    other: {
      type: Number,
      min: [0, 'Outros custos não podem ser negativos'],
      default: 0
    }
  },
  observations: {
    type: String,
    trim: true,
    maxlength: [1000, 'Observações não podem exceder 1000 caracteres']
  },
  photos: [{
    url: {
      type: String,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, 'Descrição da foto não pode exceder 200 caracteres']
    },
    takenAt: {
      type: Date,
      default: Date.now
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índices para performance
applicationSchema.index({ applicationDate: -1 });
applicationSchema.index({ recipe: 1 });
applicationSchema.index({ location: 1 });
applicationSchema.index({ crop: 1 });
applicationSchema.index({ targetPest: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ applicator: 1 });
applicationSchema.index({ technician: 1 });
applicationSchema.index({ supervisor: 1 });
applicationSchema.index({ carencyPeriodEnd: 1 });
applicationSchema.index({ nextApplicationDate: 1 });
applicationSchema.index({ isActive: 1 });
applicationSchema.index({ 'products.product': 1 });
applicationSchema.index({ 'coordinates.latitude': 1, 'coordinates.longitude': 1 });

// Virtual para calcular custo total
applicationSchema.virtual('totalCost').get(function() {
  const cost = this.cost || {};
  return (cost.products || 0) + (cost.labor || 0) + (cost.equipment || 0) + (cost.other || 0);
});

// Virtual para calcular duração da aplicação
applicationSchema.virtual('duration').get(function() {
  if (!this.startTime || !this.endTime) return null;
  
  const [startHour, startMin] = this.startTime.split(':').map(Number);
  const [endHour, endMin] = this.endTime.split(':').map(Number);
  
  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;
  
  let duration = endMinutes - startMinutes;
  if (duration < 0) duration += 24 * 60; // Caso passe da meia-noite
  
  return duration; // Retorna em minutos
});

// Virtual para verificar se está no período de carência
applicationSchema.virtual('inCarencyPeriod').get(function() {
  if (!this.carencyPeriodEnd) return false;
  return new Date() < this.carencyPeriodEnd;
});

// Virtual para verificar se pode fazer próxima aplicação
applicationSchema.virtual('canApplyNext').get(function() {
  if (!this.nextApplicationDate) return true;
  return new Date() >= this.nextApplicationDate;
});

// Garantir que campos virtuais sejam serializados
applicationSchema.set('toJSON', { virtuals: true });
applicationSchema.set('toObject', { virtuals: true });

// Middleware para calcular período de carência e próxima aplicação
applicationSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('applicationDate') || this.isModified('recipe')) {
    // Calcular data de término do período de carência
    if (this.recipe && this.recipe.carencyPeriod) {
      const carencyEnd = new Date(this.applicationDate);
      carencyEnd.setDate(carencyEnd.getDate() + this.recipe.carencyPeriod);
      this.carencyPeriodEnd = carencyEnd;
    }
    
    // Calcular próxima data de aplicação
    if (this.recipe && this.recipe.applicationInterval) {
      const nextDate = new Date(this.applicationDate);
      nextDate.setDate(nextDate.getDate() + this.recipe.applicationInterval);
      this.nextApplicationDate = nextDate;
    }
  }
  
  next();
});

// Método estático para encontrar aplicações ativas
applicationSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

// Método estático para encontrar aplicações por período
applicationSchema.statics.findByDateRange = function(startDate, endDate) {
  return this.find({
    applicationDate: {
      $gte: startDate,
      $lte: endDate
    },
    isActive: true
  }).sort({ applicationDate: -1 });
};

// Método estático para encontrar aplicações por cultura
applicationSchema.statics.findByCrop = function(crop) {
  return this.find({ crop, isActive: true }).sort({ applicationDate: -1 });
};

// Método estático para encontrar aplicações por localização
applicationSchema.statics.findByLocation = function(location) {
  return this.find({ 
    location: new RegExp(location, 'i'), 
    isActive: true 
  }).sort({ applicationDate: -1 });
};

// Método estático para encontrar aplicações no período de carência
applicationSchema.statics.findInCarencyPeriod = function() {
  return this.find({
    carencyPeriodEnd: { $gte: new Date() },
    isActive: true
  }).sort({ carencyPeriodEnd: 1 });
};

// Método estático para encontrar aplicações que podem ser repetidas
applicationSchema.statics.findReadyForNextApplication = function() {
  return this.find({
    nextApplicationDate: { $lte: new Date() },
    status: 'concluida',
    isActive: true
  }).sort({ nextApplicationDate: 1 });
};

// Método de instância para marcar como concluída
applicationSchema.methods.complete = function(observations = '') {
  this.status = 'concluida';
  if (observations) this.observations = observations;
  
  return this.save();
};

// Método de instância para cancelar aplicação
applicationSchema.methods.cancel = function(reason = '') {
  this.status = 'cancelada';
  if (reason) this.observations = reason;
  
  return this.save();
};

// Método de instância para avaliar efetividade
applicationSchema.methods.evaluate = function(rating, evaluatedBy, notes = '') {
  this.effectiveness = {
    rating,
    evaluationDate: new Date(),
    evaluatedBy,
    notes
  };
  
  return this.save();
};

// Método de instância para calcular custo dos produtos
applicationSchema.methods.calculateProductsCost = function() {
  if (!this.products || this.products.length === 0) return 0;
  
  return this.products.reduce((total, item) => {
    if (item.product && item.product.cost) {
      return total + (item.totalQuantityUsed * item.product.cost);
    }
    return total;
  }, 0);
};

const Application = mongoose.model('Application', applicationSchema);

export default Application;