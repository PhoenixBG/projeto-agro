# Documentação do Sistema Agro - Migração para Banco agro_system

## Visão Geral

Este documento descreve o funcionamento do sistema após a migração do banco de dados `framboesas-db` para `agro_system`. O sistema mantém todas as funcionalidades originais, mas agora opera exclusivamente com o novo banco de dados.

## Configurações de Banco de Dados

### Arquivo de Configuração Principal
**Localização:** `api/config/database.js`

```javascript
// Database configuration for agro_system
// This configuration connects to the agro_system MongoDB database
// and maintains data persistence across server restarts
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Connect to agro_system database with persistence enabled
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log(`MongoDB Connected to agro_system: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};
```

### Variáveis de Ambiente
**Localização:** `.env`

```bash
# Database connection string for agro_system
MONGODB_URI=mongodb://localhost:27017/agro_system
```

## Estrutura do Banco de Dados agro_system

### Coleções Principais

1. **users** - Gerenciamento de usuários do sistema
   - Contém usuários administrativos e operacionais
   - Usuário padrão: `admin@framboesas.com` (senha: `admin123`)

2. **products** - Catálogo de produtos agrícolas
   - 6 produtos cadastrados com informações de estoque
   - Controle de estoque baixo integrado

3. **clients** - Base de clientes
   - Informações de contato e histórico

4. **suppliers** - Fornecedores
   - Dados de fornecedores e relacionamentos

5. **orders** - Pedidos e vendas
   - Histórico de transações
   - Integração com relatórios financeiros

## Funcionalidades do Sistema

### 1. Autenticação e Autorização

**Endpoint:** `/api/auth/login`
- Autentica usuários contra o banco agro_system
- Retorna JWT token para acesso às APIs
- Mantém sessões persistentes

```javascript
// Authentication flow with agro_system
// Validates user credentials against agro_system database
// Returns JWT token for API access
const login = async (req, res) => {
  // User validation logic
  const user = await User.findOne({ email }).select('+password');
  // Token generation and response
};
```

### 2. Dashboard e Relatórios

**Endpoints Principais:**
- `/api/dashboard/stats` - Estatísticas gerais
- `/api/dashboard/reports` - Relatórios detalhados
- `/api/dashboard/recent-activity` - Atividades recentes

**Funcionalidades dos Relatórios:**

```javascript
// Dashboard statistics from agro_system
// Aggregates data from multiple collections for comprehensive reporting
const getDashboardOverview = async (req, res) => {
  // Production statistics
  const totalProduction = await ProductionEntry.aggregate([...]);
  
  // Sales and revenue data
  const monthlyRevenue = await Order.aggregate([...]);
  
  // Inventory management
  const lowStockProducts = await Product.find({ stock: { $lt: 10 } });
};
```

### 3. Gestão de Produtos

**Características:**
- Controle de estoque em tempo real
- Alertas de estoque baixo (< 10 unidades)
- Integração com sistema de produção

### 4. Sistema de Pedidos

**Fluxo de Pedidos:**
1. Criação de pedidos vinculados a clientes
2. Cálculo automático de valores
3. Atualização de estoque
4. Geração de relatórios financeiros

## Configurações de Servidor

### Inicialização com Tempo de Espera Estendido

**Localização:** `api/server.js`

```javascript
// Server initialization with extended startup time
// Allows proper database connection and data loading
const startServer = async () => {
  try {
    // Connect to agro_system database
    await connectDB();
    
    // Load existing data from agro_system (no data clearing)
    await initializeDefaultData();
    
    // Start server with extended timeout
    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
    
    // Extended server timeout for proper initialization
    server.timeout = 30000; // 30 seconds
  } catch (error) {
    console.error('Server startup error:', error);
  }
};
```

### Persistência de Dados

**Características:**
- **Não limpa dados** ao reiniciar o servidor
- **Carrega dados existentes** do banco agro_system
- **Mantém integridade** das informações entre reinicializações

```javascript
// Data persistence configuration
// Ensures data integrity across server restarts
const initializeDefaultData = async () => {
  // Check if data already exists in agro_system
  const existingUsers = await User.countDocuments();
  
  if (existingUsers === 0) {
    // Only create default data if database is empty
    await createDefaultAdmin();
  } else {
    // Load existing data from agro_system
    console.log('Loading existing data from agro_system database');
  }
};
```

## Testes e Validação

### Scripts de Teste Criados

1. **test-agro-system-connection.cjs**
   - Verifica conectividade com banco agro_system
   - Lista coleções e documentos
   - Valida usuários administrativos

2. **test-dashboard.cjs**
   - Testa endpoints de relatórios
   - Valida autenticação
   - Verifica integridade dos dados

### Resultados dos Testes

**Conectividade:** ✅ Sucesso
- Conexão estabelecida com agro_system
- Todas as coleções acessíveis
- Dados íntegros e disponíveis

**Autenticação:** ✅ Sucesso
- Login funcional com admin@framboesas.com
- Tokens JWT gerados corretamente
- Sessões mantidas adequadamente

**Relatórios:** ✅ Sucesso
- Dashboard stats carregando dados do agro_system
- Relatórios detalhados funcionais
- Métricas calculadas corretamente

## Benefícios da Migração

1. **Isolamento de Dados:** Sistema opera exclusivamente com agro_system
2. **Persistência Garantida:** Dados mantidos entre reinicializações
3. **Performance Otimizada:** Banco dedicado para operações agrícolas
4. **Escalabilidade:** Estrutura preparada para crescimento
5. **Manutenibilidade:** Configuração centralizada e documentada

## Comandos de Manutenção

### Iniciar Servidor
```bash
cd api
node server.js
```

### Verificar Status do Banco
```bash
node test-agro-system-connection.cjs
```

### Testar Relatórios
```bash
node test-dashboard.cjs
```

## Considerações Técnicas

- **MongoDB Version:** Compatible com versões 4.0+
- **Node.js:** Requer versão 14.0+
- **Mongoose:** ODM para interação com MongoDB
- **JWT:** Autenticação baseada em tokens
- **Express.js:** Framework web para APIs REST

---

**Data da Migração:** 29 de Setembro de 2025
**Status:** ✅ Concluída com Sucesso
**Banco Anterior:** framboesas-db (descontinuado)
**Banco Atual:** agro_system (ativo)