// Servidor backend mock para testes - Sistema Agronômico
// Usando ES modules conforme configuração do package.json

import express from 'express';
import cors from 'cors';
const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Log de inicialização
console.log('🚀 Iniciando servidor mock...');

// Dados mock para receitas agronômicas
const mockRecipes = [
  {
    _id: '507f1f77bcf86cd799439011',
    name: 'Receita Fungicida Tomate',
    description: 'Controle preventivo de míldio em tomateiro',
    targetPest: 'Míldio',
    crop: 'Tomate',
    growthStage: 'desenvolvimento',
    applicationMethod: 'pulverização',
    products: [{
      product: {
        _id: '507f1f77bcf86cd799439012',
        name: 'Fungicida Sistêmico',
        activeIngredient: 'Metalaxil'
      },
      dosage: 100,
      unit: 'ml/ha',
      applicationOrder: 1,
      notes: 'Aplicar pela manhã'
    }],
    waterVolume: 200,
    applicationInterval: 7,
    maxApplications: 3,
    carencyPeriod: 14,
    safetyInstructions: 'Usar EPI completo',
    applicationInstructions: 'Aplicar com vento calmo',
    technician: {
      _id: '507f1f77bcf86cd799439013',
      name: 'João Silva',
      email: 'joao@agro.com'
    },
    status: 'pendente',
    isActive: true,
    version: 1,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15')
  },
  {
    _id: '507f1f77bcf86cd799439014',
    name: 'Receita Inseticida Milho',
    description: 'Controle de lagarta do cartucho em milho',
    targetPest: 'Lagarta do cartucho',
    crop: 'Milho',
    growthStage: 'desenvolvimento',
    applicationMethod: 'pulverização',
    products: [{
      product: {
        _id: '507f1f77bcf86cd799439015',
        name: 'Inseticida Biológico',
        activeIngredient: 'Bacillus thuringiensis'
      },
      dosage: 150,
      unit: 'ml/ha',
      applicationOrder: 1,
      notes: 'Aplicar no final da tarde'
    }],
    waterVolume: 150,
    applicationInterval: 10,
    maxApplications: 2,
    carencyPeriod: 21,
    safetyInstructions: 'Usar máscara e luvas',
    applicationInstructions: 'Aplicar com temperatura amena',
    technician: {
      _id: '507f1f77bcf86cd799439013',
      name: 'João Silva',
      email: 'joao@agro.com'
    },
    status: 'pendente',
    isActive: true,
    version: 1,
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16')
  },
  {
    _id: '507f1f77bcf86cd799439016',
    name: 'Receita Herbicida Soja',
    description: 'Controle de ervas daninhas em pré-emergência',
    targetPest: 'Ervas daninhas',
    crop: 'Soja',
    growthStage: 'plantio',
    applicationMethod: 'pulverização',
    products: [{
      product: {
        _id: '507f1f77bcf86cd799439017',
        name: 'Herbicida Seletivo',
        activeIngredient: 'Glifosato'
      },
      dosage: 2,
      unit: 'l/ha',
      applicationOrder: 1,
      notes: 'Aplicar em pré-emergência'
    }],
    waterVolume: 100,
    applicationInterval: 0,
    maxApplications: 1,
    carencyPeriod: 30,
    safetyInstructions: 'Evitar deriva',
    applicationInstructions: 'Aplicar com solo úmido',
    technician: {
      _id: '507f1f77bcf86cd799439013',
      name: 'João Silva',
      email: 'joao@agro.com'
    },
    status: 'pendente',
    isActive: true,
    version: 1,
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17')
  }
];

// Dados mock para produtos
const mockProducts = [
  {
    _id: '507f1f77bcf86cd799439012',
    name: 'Fungicida Sistêmico',
    activeIngredient: 'Metalaxil',
    concentration: '25%',
    type: 'fungicida',
    manufacturer: 'AgroTech',
    registrationNumber: 'REG-001'
  },
  {
    _id: '507f1f77bcf86cd799439015',
    name: 'Inseticida Biológico',
    activeIngredient: 'Bacillus thuringiensis',
    concentration: '32%',
    type: 'inseticida',
    manufacturer: 'BioAgro',
    registrationNumber: 'REG-002'
  },
  {
    _id: '507f1f77bcf86cd799439017',
    name: 'Herbicida Seletivo',
    activeIngredient: 'Glifosato',
    concentration: '48%',
    type: 'herbicida',
    manufacturer: 'ChemAgro',
    registrationNumber: 'REG-003'
  }
];

// Rota de health check
app.get('/health', (req, res) => {
  console.log('✅ Health check solicitado');
  res.json({ status: 'OK', message: 'Servidor mock funcionando', timestamp: new Date() });
});

// Rota de login automático (mock)
app.post('/api/auth/login', (req, res) => {
  console.log('🔐 Login automático solicitado');
  
  // Simular login automático bem-sucedido
  const mockUser = {
    _id: '507f1f77bcf86cd799439013',
    name: 'João Silva',
    email: 'joao@agro.com',
    role: 'tecnico',
    permissions: ['read_recipes', 'create_recipes', 'approve_recipes']
  };
  
  const mockToken = 'mock-jwt-token-12345';
  
  res.json({
    success: true,
    message: 'Login automático realizado com sucesso',
    user: mockUser,
    token: mockToken
  });
});

// Rota para listar receitas agronômicas
app.get('/api/recipes', (req, res) => {
  console.log('📋 Listagem de receitas solicitada');
  
  const { status } = req.query;
  
  let filteredRecipes = mockRecipes;
  
  // Filtrar por status se especificado
  if (status) {
    filteredRecipes = mockRecipes.filter(recipe => recipe.status === status);
    console.log(`🔍 Filtrando receitas por status: ${status} - ${filteredRecipes.length} encontradas`);
  }
  
  res.json({
    success: true,
    recipes: filteredRecipes,
    total: filteredRecipes.length
  });
});

// Rota para aprovar receita
app.patch('/api/recipes/:id/approve', (req, res) => {
  const { id } = req.params;
  console.log(`✅ Aprovação de receita solicitada: ${id}`);
  
  const recipe = mockRecipes.find(r => r._id === id);
  
  if (!recipe) {
    return res.status(404).json({
      success: false,
      message: 'Receita não encontrada'
    });
  }
  
  // Simular aprovação
  recipe.status = 'aprovada';
  recipe.updatedAt = new Date();
  
  res.json({
    success: true,
    message: 'Receita aprovada com sucesso',
    recipe: recipe
  });
});

// Rota para rejeitar receita
app.patch('/api/recipes/:id/reject', (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  console.log(`❌ Rejeição de receita solicitada: ${id}`);
  
  const recipe = mockRecipes.find(r => r._id === id);
  
  if (!recipe) {
    return res.status(404).json({
      success: false,
      message: 'Receita não encontrada'
    });
  }
  
  // Simular rejeição
  recipe.status = 'rejeitada';
  recipe.rejectionReason = reason || 'Não especificado';
  recipe.updatedAt = new Date();
  
  res.json({
    success: true,
    message: 'Receita rejeitada com sucesso',
    recipe: recipe
  });
});

// Rota para criar nova receita
app.post('/api/recipes', (req, res) => {
  console.log('📝 Criação de nova receita solicitada');
  console.log('Dados recebidos:', JSON.stringify(req.body, null, 2));
  
  const newRecipe = {
    _id: `507f1f77bcf86cd79943${Date.now().toString().slice(-4)}`,
    ...req.body,
    status: 'pendente',
    isActive: true,
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  // Adicionar à lista mock
  mockRecipes.push(newRecipe);
  
  res.status(201).json({
    success: true,
    message: 'Receita criada com sucesso',
    recipe: newRecipe
  });
});

// Rota para listar produtos
app.get('/api/products', (req, res) => {
  console.log('🧪 Listagem de produtos solicitada');
  
  res.json({
    success: true,
    products: mockProducts,
    total: mockProducts.length
  });
});

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
  console.error('❌ Erro no servidor:', err);
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: err.message
  });
});

// Middleware para rotas não encontradas
app.use('*', (req, res) => {
  console.log(`❓ Rota não encontrada: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada'
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor mock rodando na porta ${PORT}`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
  console.log(`📋 Receitas: http://localhost:${PORT}/api/recipes`);
  console.log(`🔍 Receitas pendentes: http://localhost:${PORT}/api/recipes?status=pendente`);
  console.log('🎯 Servidor pronto para receber requisições!');
});

// Tratamento de sinais para encerramento gracioso
process.on('SIGINT', () => {
  console.log('\n🛑 Recebido SIGINT, encerrando servidor...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Recebido SIGTERM, encerrando servidor...');
  process.exit(0);
});

// Tratamento de erros não capturados
process.on('uncaughtException', (err) => {
  console.error('❌ Erro não capturado:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promise rejeitada não tratada:', reason);
  process.exit(1);
});