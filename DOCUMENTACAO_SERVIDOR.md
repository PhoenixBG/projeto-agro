# Documentação do Servidor - Sistema Agronômico

## Visão Geral
O servidor do sistema agronômico é uma aplicação Node.js construída com Express.js que gerencia todas as operações do sistema de gestão de framboesas orgânicas. O servidor utiliza MongoDB como banco de dados principal (banco `agro_system`) e oferece uma API RESTful completa.

## Configuração Principal

### Porta e Ambiente
- **Porta**: 5001 (configurável via variável de ambiente PORT)
- **Ambiente**: development (configurável via NODE_ENV)
- **Banco de dados**: MongoDB - agro_system

### Arquitetura do Código

#### 1. Inicialização do Servidor (`server.js`)
```javascript
// O servidor segue esta sequência de inicialização:
// 1. Carrega variáveis de ambiente (.env)
// 2. Configura middlewares de segurança
// 3. Conecta ao banco de dados MongoDB
// 4. Inicia o servidor HTTP
// 5. Carrega dados padrão (usuário admin, permissões)
```

#### 2. Middlewares de Segurança
- **Helmet**: Proteção contra vulnerabilidades comuns
- **CORS**: Controle de acesso entre origens
- **Rate Limiting**: Limitação de requisições (1000/15min geral, 100/15min para auth)
- **Compression**: Compressão de respostas
- **Morgan**: Logging de requisições

#### 3. Conexão com Banco de Dados
```javascript
// Configuração do MongoDB:
// - URI: mongodb://localhost:27017/agro_system
// - Pool de conexões: máximo 10
// - Timeout: 5 segundos para seleção do servidor
// - Reconexão automática em caso de falha
```

## Endpoints da API

### Endpoints Principais:
- `/health` - Verificação de saúde do servidor
- `/api` - Documentação da API
- `/api/auth` - Autenticação e autorização
- `/api/users` - Gerenciamento de usuários
- `/api/products` - Gestão de produtos
- `/api/clients` - Gerenciamento de clientes
- `/api/suppliers` - Gestão de fornecedores
- `/api/production` - Controle de produção
- `/api/orders` - Gerenciamento de pedidos
- `/api/permissions` - Controle de permissões
- `/api/applications` - Agendamento de aplicações
- `/api/agronomic-recipes` - Receitas agronômicas
- `/api/chemical-products` - Produtos químicos

## Funcionalidades Principais

### 1. Sistema de Autenticação
- JWT (JSON Web Tokens) para autenticação
- Tokens de refresh para renovação automática
- Rate limiting específico para rotas de autenticação
- Middleware de verificação de permissões

### 2. Gestão de Dados
- **Persistência**: Todos os dados são mantidos no banco `agro_system`
- **Inicialização**: Dados padrão são carregados automaticamente
- **Validação**: Validação robusta usando Mongoose schemas
- **Indexação**: Índices otimizados para performance

### 3. Tratamento de Erros
- Handler global de erros com mensagens em português
- Tratamento específico para erros do MongoDB
- Logs detalhados para debugging
- Respostas padronizadas de erro

### 4. Segurança
- Proteção CORS configurável
- Rate limiting por IP
- Validação de entrada de dados
- Sanitização de parâmetros

## Processo de Inicialização

### 1. Carregamento de Configurações
```javascript
// Carrega variáveis do arquivo .env:
// - PORT=5001
// - MONGODB_URI=mongodb://localhost:27017/agro_system
// - JWT_SECRET e outras configurações de segurança
```

### 2. Conexão com MongoDB
```javascript
// Estabelece conexão com o banco agro_system
// Configura eventos de conexão (error, disconnected, reconnected)
// Implementa graceful shutdown
```

### 3. Inicialização de Dados
```javascript
// Executa script de inicialização (config/init.js)
// Cria usuário administrador padrão se não existir
// Configura permissões básicas do sistema
```

### 4. Início do Servidor HTTP
```javascript
// Inicia servidor na porta 5001
// Configura handlers de erro do servidor
// Exibe informações de status no console
```

## Logs e Monitoramento

### Logs do Sistema:
- ✅ Conexão bem-sucedida com MongoDB
- 🚀 Servidor iniciado na porta especificada
- 🌍 Ambiente de execução
- 📊 URL do health check
- 📚 URL da documentação da API
- 🔄 Status da inicialização de dados
- 👤 Informações sobre usuário administrador

### Health Check:
- Endpoint: `GET /health`
- Retorna: status, timestamp, uptime, ambiente
- Usado para monitoramento da aplicação

## Graceful Shutdown

O servidor implementa encerramento gracioso:
- Captura sinais SIGINT e SIGTERM
- Fecha conexões do MongoDB adequadamente
- Finaliza processos pendentes
- Evita perda de dados durante o shutdown

## Estrutura de Arquivos

```
api/
├── server.js              # Arquivo principal do servidor
├── config/
│   ├── database.js        # Configuração do banco de dados
│   └── init.js           # Inicialização de dados padrão
├── routes/               # Definições de rotas da API
├── models/               # Modelos do MongoDB (Mongoose)
├── middleware/           # Middlewares customizados
└── .env                  # Variáveis de ambiente
```

## Variáveis de Ambiente Importantes

```env
PORT=5001                                    # Porta do servidor
NODE_ENV=development                         # Ambiente de execução
MONGODB_URI=mongodb://localhost:27017/agro_system  # URI do MongoDB
JWT_SECRET=framboesas_organicas_jwt_secret_key_2024  # Chave JWT
CORS_ORIGIN=http://localhost:5173          # Origem permitida para CORS
```

## Características Técnicas

- **Framework**: Express.js
- **Banco de Dados**: MongoDB com Mongoose ODM
- **Autenticação**: JWT (JSON Web Tokens)
- **Segurança**: Helmet, CORS, Rate Limiting
- **Logging**: Morgan para requisições HTTP
- **Compressão**: Middleware de compressão ativo
- **Validação**: Mongoose schemas com validação customizada
- **Tratamento de Erros**: Handler global com mensagens localizadas

Este servidor fornece uma base sólida e segura para o sistema de gestão agronômica, com foco em performance, segurança e manutenibilidade.