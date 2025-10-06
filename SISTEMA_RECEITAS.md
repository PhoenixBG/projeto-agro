# Sistema de Receitas Agronômicas

## Visão Geral

O Sistema de Receitas Agronômicas é uma aplicação completa para gerenciamento de receitas fitossanitárias e aplicações agrícolas. O sistema permite criar, gerenciar e acompanhar receitas técnicas para controle de pragas e doenças, bem como agendar e monitorar aplicações em campo.

## Funcionalidades Principais

### 1. Gerenciamento de Receitas
- **Criação de Receitas**: Formulário completo para criação de receitas agronômicas
- **Edição e Versionamento**: Sistema de versões para controle de alterações
- **Aprovação de Receitas**: Fluxo de aprovação com status (pendente, aprovada, rejeitada)
- **Busca e Filtros**: Filtros por cultura, praga/doença, status e técnico responsável

### 2. Agendamento de Aplicações
- **Programação de Aplicações**: Interface para agendar aplicações baseadas em receitas
- **Controle de Estoque**: Verificação automática de disponibilidade de produtos
- **Gestão de Equipes**: Atribuição de aplicadores e supervisores
- **Monitoramento Climático**: Verificação de condições climáticas recomendadas

### 3. Acompanhamento e Relatórios
- **Dashboard Executivo**: Visão geral com métricas e indicadores
- **Histórico de Aplicações**: Registro completo de todas as aplicações realizadas
- **Relatórios Customizados**: Geração de relatórios por período, cultura ou praga
- **Análise de Eficácia**: Acompanhamento da eficácia das aplicações

## Estrutura do Sistema

### Frontend (React + TypeScript)
```
src/
├── components/          # Componentes reutilizáveis
├── pages/              # Páginas principais
│   └── Applications.tsx # Página principal do sistema
├── hooks/              # Custom hooks
├── utils/              # Utilitários e helpers
└── types/              # Definições de tipos TypeScript
```

### Backend (Node.js + Express)
```
api/
├── controllers/        # Controladores da API
│   ├── agronomicRecipeController.js
│   └── applicationController.js
├── models/            # Modelos do banco de dados
│   ├── AgronomicRecipe.js
│   └── Application.js
├── routes/            # Rotas da API
└── middleware/        # Middlewares customizados
```

## Banco de Dados

### Estrutura Principal

#### Receitas Agronômicas (agronomic_recipes)
```javascript
{
  _id: ObjectId,
  name: String,              // Nome da receita
  crop: String,              // Cultura (milho, soja, etc.)
  targetPest: String,        // Praga/doença alvo
  applicationMethod: String, // Método de aplicação
  products: [{              // Produtos utilizados
    product: ObjectId,       // Referência ao produto
    dosage: Number,          // Dosagem
    unit: String            // Unidade (L/ha, kg/ha, etc.)
  }],
  weatherConditions: {      // Condições climáticas
    temperature: { min: Number, max: Number },
    humidity: { min: Number, max: Number },
    windSpeed: { max: Number },
    precipitation: { max: Number }
  },
  technician: ObjectId,     // Técnico responsável
  status: String,           // pendente, aprovada, rejeitada
  version: Number,          // Versão da receita
  createdAt: Date,
  updatedAt: Date
}
```

#### Aplicações (applications)
```javascript
{
  _id: ObjectId,
  recipe: ObjectId,         // Referência à receita
  area: Number,             // Área de aplicação (hectares)
  crop: String,             // Cultura
  targetPest: String,       // Praga/doença
  applicationDate: Date,    // Data programada
  scheduledTime: String,    // Horário programado
  applicator: ObjectId,     // Aplicador responsável
  supervisor: ObjectId,     // Supervisor
  productsUsed: [{          // Produtos utilizados
    product: ObjectId,
    quantity: Number,
    unit: String
  }],
  totalCost: Number,        // Custo total
  status: String,           // pendente, em_andamento, finalizada
  effectiveness: Number,    // Eficácia (0-100)
  observations: String,     // Observações
  photos: [String],         // URLs das fotos
  createdAt: Date,
  updatedAt: Date
}
```

## Fluxos de Trabalho

### 1. Criação de Receita

1. **Acesso ao Formulário**
   - Navegue para a aba "Receitas"
   - Clique em "Nova Receita"

2. **Preenchimento dos Dados**
   - Nome da receita
   - Cultura alvo
   - Praga/doença a ser controlada
   - Método de aplicação
   - Técnico responsável

3. **Adição de Produtos**
   - Selecione produtos do catálogo
   - Defina dosagens e unidades
   - Sistema verifica disponibilidade em estoque

4. **Condições Climáticas**
   - Configure faixas ideais de temperatura
   - Defina limites de umidade
   - Estabeleça velocidade máxima do vento
   - Configure precipitação máxima

5. **Submissão e Aprovação**
   - Receita criada com status "pendente"
   - Aguarda aprovação técnica
   - Pode ser aprovada, rejeitada ou solicitar alterações

### 2. Agendamento de Aplicação

1. **Seleção da Receita**
   - Acesse a aba "Receitas"
   - Localize receita aprovada
   - Clique em "Agendar Aplicação"

2. **Configuração da Aplicação**
   - Defina área de aplicação
   - Selecione data e horário
   - Atribua aplicador e supervisor
   - Sistema calcula quantidade de produtos necessários

3. **Verificações Automáticas**
   - Disponibilidade de produtos em estoque
   - Condições climáticas previstas
   - Disponibilidade da equipe

4. **Confirmação**
   - Aplicação agendada com status "pendente"
   - Produtos reservados no estoque
   - Notificações enviadas à equipe

### 3. Execução e Finalização

1. **Início da Aplicação**
   - Status alterado para "em_andamento"
   - Registro de início da atividade

2. **Finalização**
   - Registro de eficácia observada (0-100%)
   - Adição de observações técnicas
   - Upload de fotos (opcional)
   - Status alterado para "finalizada"

3. **Atualização de Estoque**
   - Produtos consumidos são baixados do estoque
   - Custos são calculados e registrados

## API Endpoints

### Receitas Agronômicas

```http
# Listar receitas
GET /api/agronomic-recipes
Query params: page, limit, search, crop, status, technician

# Buscar receita por ID
GET /api/agronomic-recipes/:id

# Criar nova receita
POST /api/agronomic-recipes
Body: { name, crop, targetPest, applicationMethod, products, weatherConditions, technician }

# Atualizar receita
PUT /api/agronomic-recipes/:id
Body: { campos a serem atualizados }

# Excluir receita
DELETE /api/agronomic-recipes/:id

# Aprovar receita
PUT /api/agronomic-recipes/:id/approve
Body: { approvedBy, observations }

# Rejeitar receita
PUT /api/agronomic-recipes/:id/reject
Body: { rejectedBy, reason }

# Criar nova versão
POST /api/agronomic-recipes/:id/new-version
Body: { changes, reason }

# Estatísticas de receitas
GET /api/agronomic-recipes/stats

# Receitas por cultura
GET /api/agronomic-recipes/by-crop/:crop
```

### Aplicações

```http
# Listar aplicações
GET /api/applications
Query params: page, limit, search, status, crop, startDate, endDate

# Buscar aplicação por ID
GET /api/applications/:id

# Criar nova aplicação
POST /api/applications
Body: { recipe, area, applicationDate, scheduledTime, applicator, supervisor }

# Atualizar aplicação
PUT /api/applications/:id
Body: { campos a serem atualizados }

# Excluir aplicação
DELETE /api/applications/:id

# Finalizar aplicação
PUT /api/applications/:id/finalize
Body: { effectiveness, observations, photos }

# Aplicações por período
GET /api/applications/by-period
Query params: startDate, endDate

# Aplicações por cultura
GET /api/applications/by-crop/:crop

# Próximas aplicações
GET /api/applications/upcoming
Query params: days (default: 30)

# Aplicações próximas do período de carência
GET /api/applications/near-carency
Query params: days (default: 7)

# Estatísticas de aplicações
GET /api/applications/stats
Query params: startDate, endDate

# Gerar relatório
GET /api/applications/report
Query params: startDate, endDate, crop, targetPest, format
```

## Configuração e Instalação

### Pré-requisitos
- Node.js 18+
- MongoDB 5.0+
- npm ou yarn

### Instalação

1. **Clone o repositório**
```bash
git clone <repository-url>
cd projeto-agro
```

2. **Instale as dependências**
```bash
# Backend
cd api
npm install

# Frontend
cd ..
npm install
```

3. **Configure o banco de dados**
```bash
# Certifique-se de que o MongoDB está rodando
# O sistema usa o banco 'agro_system'
```

4. **Configure variáveis de ambiente**
```bash
# api/.env
MONGODB_URI=mongodb://localhost:27017/agro_system
PORT=3001
JWT_SECRET=your-secret-key
```

5. **Inicie os serviços**
```bash
# Backend (terminal 1)
cd api
npm start

# Frontend (terminal 2)
npm run dev
```

### Acesso ao Sistema
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Recursos Técnicos

### Validações
- **Frontend**: Validação em tempo real com feedback visual
- **Backend**: Validação robusta com Mongoose schemas
- **Produtos**: Verificação de disponibilidade em estoque
- **Datas**: Validação de datas futuras para agendamentos

### Tratamento de Erros
- **API**: Respostas padronizadas com códigos HTTP apropriados
- **Frontend**: Mensagens de erro amigáveis ao usuário
- **Logs**: Sistema de logging para debugging

### Performance
- **Paginação**: Implementada em todas as listagens
- **Índices**: Otimização de consultas no MongoDB
- **Cache**: Estratégias de cache para dados frequentemente acessados

### Segurança
- **Autenticação**: Sistema JWT para controle de acesso
- **Autorização**: Controle de permissões por tipo de usuário
- **Validação**: Sanitização de dados de entrada

## Manutenção e Suporte

### Logs do Sistema
- Logs de aplicação em `api/logs/`
- Logs de erro detalhados para debugging
- Monitoramento de performance

### Backup
- Backup automático do banco de dados
- Versionamento de receitas para auditoria
- Histórico completo de aplicações

### Atualizações
- Sistema de versionamento semântico
- Migrações de banco de dados quando necessário
- Documentação de mudanças (CHANGELOG.md)

## Troubleshooting

### Problemas Comuns

1. **Erro de Conexão com Banco**
   - Verifique se o MongoDB está rodando
   - Confirme a string de conexão no .env
   - Verifique permissões de acesso

2. **Produtos Não Encontrados**
   - Verifique se os produtos estão cadastrados
   - Confirme se há estoque disponível
   - Verifique a integridade dos dados

3. **Erro de Validação**
   - Verifique campos obrigatórios
   - Confirme formatos de data e número
   - Valide referências entre documentos

4. **Performance Lenta**
   - Verifique índices do banco de dados
   - Analise consultas complexas
   - Considere implementar cache

### Contato e Suporte
- Documentação técnica: `/docs`
- Issues: GitHub Issues
- Email: suporte@sistema-receitas.com

---

**Versão do Sistema**: 1.0.0  
**Última Atualização**: Janeiro 2025  
**Desenvolvido por**: Equipe de Desenvolvimento Agrícola