# Arquitetura Técnica - Sistema de Gestão de Framboesas Orgânicas

## 1. Design da Arquitetura

```mermaid
graph TD
    A[Navegador do Usuário] --> B[Aplicação Frontend React]
    B --> C[API RESTful Node.js/Express]
    C --> D[Banco de Dados MongoDB]
    C --> E[Sistema de Autenticação JWT]
    C --> F[Gerador de Relatórios PDF]
    
    subgraph "Camada Frontend"
        B
    end
    
    subgraph "Camada Backend"
        C
        E
        F
    end
    
    subgraph "Camada de Dados"
        D
    end
```

## 2. Descrição das Tecnologias

- **Frontend**: React@18 + TailwindCSS@3 + Vite + Chart.js + Axios
- **Backend**: Node.js@18 + Express@4 + Mongoose + JWT + bcrypt + PDFKit
- **Banco de Dados**: MongoDB@6 (com Mongoose ODM)
- **Autenticação**: JSON Web Tokens (JWT) + bcrypt para hash de senhas
- **Relatórios**: PDFKit para geração de documentos de pedidos

## 3. Definições de Rotas

| Rota | Propósito |
|------|----------|
| / | Página inicial - redirecionamento para dashboard ou login |
| /login | Página de autenticação de usuários |
| /dashboard | Dashboard principal com visão geral da produção |
| /production | Lançamento e histórico de produção |
| /inventory | Gestão de estoque e produtos |
| /orders | Criação e gestão de pedidos |
| /reports | Relatórios e análises de produção |
| /users | Gestão de usuários (apenas admin) |
| /clients | Cadastro e gestão de clientes |
| /suppliers | Cadastro e gestão de fornecedores |
| /permissions | Gestão de permissões e controle de acesso (apenas admin) |

## 4. Definições da API

### 4.1 APIs Principais

**Autenticação de usuários**
```
POST /api/auth/login
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| email | string | true | Email do usuário cadastrado |
| password | string | true | Senha em texto plano |

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| success | boolean | Status da autenticação |
| token | string | JWT token para autenticação |
| user | object | Dados do usuário (sem senha) |

Exemplo:
```json
{
  "email": "admin@framboesas.com",
  "password": "123456"
}
```

**Lançamento de Produção**
```
POST /api/production/add
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| employee | ObjectId | true | ID do funcionário responsável |
| plantingArea | string | true | Identificação da área de plantio |
| productionAmount | number | true | Quantidade colhida em kg |
| quality | string | true | Classificação (Classe A, B, C) |
| productionType | string | true | Tipo (Orgânica, Convencional) |

**Criação de Pedidos**
```
POST /api/orders/create
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| client | ObjectId | true | ID do cliente |
| items | array | true | Array de produtos e quantidades |
| items.product | ObjectId | true | ID do produto |
| items.quantity | number | true | Quantidade solicitada |

**Dashboard de Produção**
```
GET /api/production/dashboard/totals
```

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| totalProduction | number | Produção total do período |
| employeeStats | array | Estatísticas por funcionário |
| dailyAverage | number | Média diária de produção |

**Histórico de Produção**
```
GET /api/production/history?startDate=2024-01-01&endDate=2024-01-31
```

Query Parameters:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| startDate | string | false | Data inicial (YYYY-MM-DD) |
| endDate | string | false | Data final (YYYY-MM-DD) |
| employee | ObjectId | false | Filtrar por funcionário |

**Gestão de Permissões**
```
GET /api/permissions
POST /api/permissions
PUT /api/permissions/:id
DELETE /api/permissions/:id
```

**Permissões por Módulo**
```
GET /api/permissions/modules
```

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| modules | array | Lista de módulos com suas permissões |
| modules.name | string | Nome do módulo |
| modules.permissions | array | Permissões disponíveis no módulo |

**Atribuir Permissões a Usuário**
```
PUT /api/users/:id/permissions
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| permissions | array | true | Array de IDs das permissões |
| action | string | true | 'add' ou 'remove' ou 'replace' |

## 5. Arquitetura do Servidor

```mermaid
graph TD
    A[Cliente/Frontend] --> B[Camada de Controle]
    B --> C[Camada de Serviço]
    C --> D[Camada de Repositório]
    D --> E[(MongoDB)]
    
    B --> F[Middleware de Autenticação]
    B --> G[Middleware de Validação]
    
    subgraph Servidor
        B
        C
        D
        F
        G
    end
```

## 6. Modelo de Dados

### 6.1 Definição do Modelo de Dados

```mermaid
erDiagram
    USER ||--o{ PRODUCTION_ENTRY : creates
    USER ||--o{ USER_PERMISSION : has
    PERMISSION ||--o{ USER_PERMISSION : assigned_to
    CLIENT ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--|{ ORDER_ITEM : includes
    SUPPLIER ||--o{ PRODUCT : supplies
    
    USER {
        ObjectId id PK
        string name
        string email UK
        string password_hash
        string role
        array permissions
        date created_at
        date updated_at
    }
    
    PRODUCT {
        ObjectId id PK
        string name
        string type
        number stock
        string unit
        date created_at
        date updated_at
    }
    
    CLIENT {
        ObjectId id PK
        string name
        object contactInfo
        string cnpjCpf
        date created_at
    }
    
    SUPPLIER {
        ObjectId id PK
        string name
        object contactInfo
        string cnpjCpf
        date created_at
    }
    
    PRODUCTION_ENTRY {
        ObjectId id PK
        ObjectId employee FK
        string plantingArea
        number productionAmount
        string quality
        string productionType
        date timestamp
    }
    
    ORDER {
        ObjectId id PK
        ObjectId client FK
        string orderNumber UK
        string status
        number totalAmount
        date date
        date created_at
    }
    
    ORDER_ITEM {
        ObjectId id PK
        ObjectId order FK
        ObjectId product FK
        number quantity
        number unitPrice
        number totalPrice
    }
    
    PERMISSION {
        ObjectId id PK
        string name UK
        string description
        string module
        string action
        boolean isActive
        date created_at
        date updated_at
    }
    
    USER_PERMISSION {
        ObjectId id PK
        ObjectId user FK
        ObjectId permission FK
        boolean isGranted
        date assigned_at
        ObjectId assigned_by FK
    }
```

### 6.2 Linguagem de Definição de Dados (DDL)

**Tabela de Usuários (users)**
```javascript
// Schema do Mongoose
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['Admin', 'Funcionario', 'Supervisor'],
    default: 'Funcionario'
  },
  permissions: [{
    type: String,
    enum: ['view_dashboard', 'add_production', 'manage_users', 'create_orders', 'view_reports']
  }]
}, {
  timestamps: true
});

// Índices
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
```

**Tabela de Produtos (products)**
```javascript
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['Produzido', 'Comprado'],
    required: true
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  unit: {
    type: String,
    enum: ['kg', 'unidade', 'litro', 'caixa'],
    required: true
  }
}, {
  timestamps: true
});

// Índices
productSchema.index({ name: 1 });
productSchema.index({ type: 1 });
productSchema.index({ stock: 1 });
```

**Tabela de Lançamentos de Produção (production_entries)**
```javascript
const productionEntrySchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  plantingArea: {
    type: String,
    required: true,
    trim: true
  },
  productionAmount: {
    type: Number,
    required: true,
    min: 0
  },
  quality: {
    type: String,
    enum: ['Classe A', 'Classe B', 'Classe C'],
    required: true
  },
  productionType: {
    type: String,
    enum: ['Orgânica', 'Convencional'],
    default: 'Orgânica'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Índices
productionEntrySchema.index({ employee: 1 });
productionEntrySchema.index({ timestamp: -1 });
productionEntrySchema.index({ plantingArea: 1 });
```

**Tabela de Pedidos (orders)**
```javascript
const orderSchema = new mongoose.Schema({
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  status: {
    type: String,
    enum: ['Pendente', 'Processando', 'Entregue', 'Cancelado'],
    default: 'Pendente'
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Índices
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ client: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ date: -1 });
```

**Tabela de Permissões (permissions)**
```javascript
const permissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  module: {
    type: String,
    enum: ['Dashboard', 'Produção', 'Estoque', 'Pedidos', 'Relatórios', 'Usuários', 'Cadastros', 'Permissões'],
    required: true
  },
  action: {
    type: String,
    enum: ['view', 'create', 'edit', 'delete', 'manage', 'export', 'print'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índices
permissionSchema.index({ name: 1 });
permissionSchema.index({ module: 1 });
permissionSchema.index({ isActive: 1 });
```

**Tabela de Permissões de Usuário (user_permissions)**
```javascript
const userPermissionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  permission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission',
    required: true
  },
  isGranted: {
    type: Boolean,
    default: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Índices compostos para evitar duplicatas
userPermissionSchema.index({ user: 1, permission: 1 }, { unique: true });
userPermissionSchema.index({ user: 1 });
userPermissionSchema.index({ permission: 1 });
```

**Dados Iniciais**
```javascript
// Usuário administrador padrão
const defaultAdmin = {
  name: 'Administrador',
  email: 'admin@framboesas.com',
  password: await bcrypt.hash('admin123', 10),
  role: 'Admin',
  permissions: [] // Permissões serão atribuídas via UserPermission
};

// Produtos iniciais
const defaultProducts = [
  {
    name: 'Framboesa Orgânica',
    type: 'Produzido',
    stock: 0,
    unit: 'kg'
  },
  {
    name: 'Adubo Orgânico',
    type: 'Comprado',
    stock: 100,
    unit: 'kg'
  }
];

// Permissões padrão do sistema
const defaultPermissions = [
  // Dashboard
  { name: 'view_dashboard', description: 'Visualizar painel principal', module: 'Dashboard', action: 'view', isActive: true },
  { name: 'view_analytics', description: 'Visualizar métricas analíticas', module: 'Dashboard', action: 'view', isActive: true },
  
  // Produção
  { name: 'add_production', description: 'Adicionar lançamento de produção', module: 'Produção', action: 'create', isActive: true },
  { name: 'edit_production', description: 'Editar lançamento de produção', module: 'Produção', action: 'edit', isActive: true },
  { name: 'delete_production', description: 'Excluir lançamento de produção', module: 'Produção', action: 'delete', isActive: true },
  { name: 'view_production_history', description: 'Visualizar histórico de produção', module: 'Produção', action: 'view', isActive: true },
  
  // Estoque
  { name: 'view_inventory', description: 'Visualizar estoque', module: 'Estoque', action: 'view', isActive: true },
  { name: 'manage_products', description: 'Gerenciar produtos', module: 'Estoque', action: 'manage', isActive: true },
  { name: 'adjust_stock', description: 'Ajustar níveis de estoque', module: 'Estoque', action: 'edit', isActive: true },
  
  // Pedidos
  { name: 'create_orders', description: 'Criar novos pedidos', module: 'Pedidos', action: 'create', isActive: true },
  { name: 'edit_orders', description: 'Editar pedidos existentes', module: 'Pedidos', action: 'edit', isActive: true },
  { name: 'delete_orders', description: 'Excluir pedidos', module: 'Pedidos', action: 'delete', isActive: true },
  { name: 'view_orders', description: 'Visualizar pedidos', module: 'Pedidos', action: 'view', isActive: true },
  { name: 'print_orders', description: 'Imprimir pedidos', module: 'Pedidos', action: 'print', isActive: true },
  
  // Relatórios
  { name: 'view_reports', description: 'Visualizar relatórios', module: 'Relatórios', action: 'view', isActive: true },
  { name: 'export_data', description: 'Exportar dados', module: 'Relatórios', action: 'export', isActive: true },
  
  // Usuários
  { name: 'manage_users', description: 'Gerenciar usuários', module: 'Usuários', action: 'manage', isActive: true },
  { name: 'view_users', description: 'Visualizar usuários', module: 'Usuários', action: 'view', isActive: true },
  { name: 'assign_permissions', description: 'Atribuir permissões', module: 'Usuários', action: 'edit', isActive: true },
  
  // Cadastros
  { name: 'manage_clients', description: 'Gerenciar clientes', module: 'Cadastros', action: 'manage', isActive: true },
  { name: 'manage_suppliers', description: 'Gerenciar fornecedores', module: 'Cadastros', action: 'manage', isActive: true },
  
  // Permissões (apenas Admin)
  { name: 'manage_permissions', description: 'Gerenciar sistema de permissões', module: 'Permissões', action: 'manage', isActive: true },
  { name: 'create_permissions', description: 'Criar novas permissões', module: 'Permissões', action: 'create', isActive: true },
  { name: 'activate_permissions', description: 'Ativar/desativar permissões', module: 'Permissões', action: 'edit', isActive: true }
];
```