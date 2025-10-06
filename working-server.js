// Servidor backend funcional com logs detalhados
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system';

console.log('🚀 Iniciando servidor backend...');
console.log('📍 Porta:', PORT);
console.log('🗄️ MongoDB URI:', MONGODB_URI);

// Middleware básico
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware de log
app.use((req, res, next) => {
  console.log(`📝 ${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rota de health check
app.get('/health', (req, res) => {
  console.log('✅ Health check acessado');
  res.json({
    success: true,
    message: 'Servidor funcionando',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'conectado' : 'desconectado'
  });
});

// Rota de login (mock para teste)
app.post('/api/auth/login', (req, res) => {
  console.log('🔐 Tentativa de login:', req.body);
  
  // Mock de login automático
  if (req.body.email === 'admin@agro.com' && req.body.password === 'admin123') {
    res.json({
      success: true,
      token: 'mock-jwt-token',
      user: {
        id: '1',
        name: 'Administrador',
        email: 'admin@agro.com',
        role: 'admin'
      }
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Credenciais inválidas'
    });
  }
});

// Rota para receitas agronômicas
app.get('/api/agronomic-recipes', (req, res) => {
  console.log('📋 Buscando receitas agronômicas...');
  console.log('🔍 Query params:', req.query);
  
  // Mock de receitas pendentes
  const mockRecipes = [
    {
      _id: '1',
      name: 'Receita Teste Fungicida',
      description: 'Receita para controle de fungos em tomate',
      targetPest: 'Míldio',
      crop: 'Tomate',
      status: 'pendente',
      technician: {
        name: 'João Silva',
        email: 'joao@agro.com'
      },
      createdAt: new Date().toISOString()
    },
    {
      _id: '2',
      name: 'Receita Teste Inseticida',
      description: 'Receita para controle de pragas em milho',
      targetPest: 'Lagarta do cartucho',
      crop: 'Milho',
      status: 'pendente',
      technician: {
        name: 'Maria Santos',
        email: 'maria@agro.com'
      },
      createdAt: new Date().toISOString()
    }
  ];
  
  // Filtrar por status se especificado
  let filteredRecipes = mockRecipes;
  if (req.query.status) {
    filteredRecipes = mockRecipes.filter(recipe => recipe.status === req.query.status);
    console.log(`🔍 Filtrando por status '${req.query.status}': ${filteredRecipes.length} receitas encontradas`);
  }
  
  res.json({
    success: true,
    data: filteredRecipes,
    total: filteredRecipes.length
  });
});

// Rota para aprovar receita
app.put('/api/agronomic-recipes/:id/approve', (req, res) => {
  console.log(`✅ Aprovando receita ${req.params.id}`);
  res.json({
    success: true,
    message: 'Receita aprovada com sucesso'
  });
});

// Rota para rejeitar receita
app.put('/api/agronomic-recipes/:id/reject', (req, res) => {
  console.log(`❌ Rejeitando receita ${req.params.id}`);
  res.json({
    success: true,
    message: 'Receita rejeitada com sucesso'
  });
});

// Rota para criar receita
app.post('/api/agronomic-recipes', (req, res) => {
  console.log('📝 Criando nova receita:', req.body);
  res.json({
    success: true,
    message: 'Receita criada com sucesso',
    data: {
      _id: Date.now().toString(),
      ...req.body,
      status: 'pendente',
      createdAt: new Date().toISOString()
    }
  });
});

// Middleware de tratamento de erros
app.use((error, req, res, next) => {
  console.error('❌ Erro no servidor:', error);
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: error.message
  });
});

// Rota 404
app.use('*', (req, res) => {
  console.log(`❓ Rota não encontrada: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada'
  });
});

// Função para conectar ao MongoDB
const connectDB = async () => {
  try {
    console.log('🔄 Conectando ao MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false
    });
    console.log('✅ MongoDB conectado com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao conectar MongoDB:', error.message);
    console.log('⚠️ Continuando sem MongoDB (usando dados mock)');
  }
};

// Iniciar servidor
const startServer = async () => {
  try {
    // Tentar conectar ao MongoDB (opcional)
    await connectDB();
    
    // Iniciar servidor HTTP
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🔐 Login: http://localhost:${PORT}/api/auth/login`);
      console.log(`📋 Receitas: http://localhost:${PORT}/api/agronomic-recipes`);
      console.log('✅ Servidor pronto para receber requisições!');
    });
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

// Tratamento de sinais de encerramento
process.on('SIGINT', () => {
  console.log('\n🛑 Recebido SIGINT, encerrando servidor...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Recebido SIGTERM, encerrando servidor...');
  process.exit(0);
});

// Tratamento de erros não capturados
process.on('uncaughtException', (error) => {
  console.error('❌ Erro não capturado:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Promise rejeitada:', reason);
});

// Iniciar o servidor
startServer();