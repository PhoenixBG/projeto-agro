# Arquitetura Técnica - Sistema de Produtos Químicos/Agronômicos

## 1. Arquitetura do Sistema

```mermaid
graph TD
    A[Navegador do Usuário] --> B[React Frontend - Produtos Químicos]
    B --> C[API Gateway]
    C --> D[Serviços Backend]
    C --> E[Middleware de Autenticação]
    D --> F[Banco MongoDB - framboesas-db]
    D --> G[Sistema de Arquivos - Documentos]
    D --> H[Serviço de Validação MAPA]
    
    subgraph "Frontend Layer"
        B
    end
    
    subgraph "Backend Layer"
        C
        D
        E
    end
    
    subgraph "Data Layer"
        F
        G
    end
    
    subgraph "External Services"
        H
    end
```

## 2. Descrição das Tecnologias

- **Frontend:** React@18 + TypeScript + TailwindCSS@3 + Vite
- **Backend:** Node.js + Express@4 + TypeScript
- **Banco de Dados:** MongoDB (framboesas-db) via Mongoose
- **Autenticação:** JWT + Supabase Auth
- **Upload de Arquivos:** Multer + Sistema de arquivos local
- **Validações:** Joi + validações customizadas para produtos químicos

## 3. Definições de Rotas

| Rota | Propósito |
|------|----------|
| /produtos-quimicos | Página principal de listagem de produtos químicos |
| /produtos-quimicos/novo | Formulário de cadastro de novo produto químico |
| /produtos-quimicos/:id | Página de detalhes do produto químico |
| /produtos-quimicos/:id/editar | Formulário de edição do produto químico |
| /produtos-quimicos/estoque | Controle de estoque de produtos químicos |
| /produtos-quimicos/relatorios | Relatórios e análises de uso |
| /produtos-quimicos/compatibilidades | Matriz de compatibilidade entre produtos |

## 4. Definições de API

### 4.1 APIs Principais

**Gestão de Produtos Químicos**
```
GET /api/chemical-products
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| page | number | false | Número da página para paginação |
| limit | number | false | Limite de itens por página |
| category | string | false | Filtro por categoria (defensivo, fertilizante, adjuvante) |
| manufacturer | string | false | Filtro por fabricante |
| activeIngredient | string | false | Filtro por princípio ativo |
| authorizedCrop | string | false | Filtro por cultura autorizada |

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| success | boolean | Status da resposta |
| data | array | Lista de produtos químicos |
| pagination | object | Informações de paginação |
| totalCount | number | Total de produtos encontrados |

Exemplo:
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7g8h9i0j1",
      "commercialName": "Roundup Original",
      "manufacturer": "Bayer",
      "category": "herbicida",
      "activeIngredients": [
        {
          "name": "Glifosato",
          "concentration": "480 g/L",
          "unit": "g/L"
        }
      ],
      "mapaRegistration": "01234567890",
      "toxicologicalClass": "III",
      "environmentalClass": "II",
      "authorizedCrops": ["soja", "milho", "algodão"],
      "recommendedDosage": {
        "min": 2.0,
        "max": 4.0,
        "unit": "L/ha"
      },
      "carencyPeriod": 7,
      "modeOfAction": "Sistêmico",
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  },
  "totalCount": 47
}
```

**Criar Produto Químico**
```
POST /api/chemical-products
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| commercialName | string | true | Nome comercial do produto |
| manufacturer | string | true | Fabricante do produto |
| category | string | true | Categoria (herbicida, inseticida, fungicida, etc.) |
| activeIngredients | array | true | Lista de princípios ativos |
| mapaRegistration | string | true | Número de registro no MAPA |
| toxicologicalClass | string | true | Classe toxicológica (I, II, III, IV) |
| environmentalClass | string | true | Classe ambiental (I, II, III, IV) |
| authorizedCrops | array | true | Culturas autorizadas |
| recommendedDosage | object | true | Dosagem recomendada |
| carencyPeriod | number | true | Período de carência em dias |
| modeOfAction | string | true | Modo de ação do produto |

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| success | boolean | Status da operação |
| data | object | Produto químico criado |
| message | string | Mensagem de confirmação |

**Controle de Estoque**
```
GET /api/chemical-products/:id/stock
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| id | string | true | ID do produto químico |

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| success | boolean | Status da resposta |
| data | object | Informações de estoque |

Exemplo:
```json
{
  "success": true,
  "data": {
    "productId": "64f1a2b3c4d5e6f7g8h9i0j1",
    "currentStock": 150.5,
    "unit": "L",
    "minimumStock": 50.0,
    "batches": [
      {
        "batchNumber": "LOT2024001",
        "quantity": 100.0,
        "expirationDate": "2025-12-31",
        "entryDate": "2024-01-15"
      }
    ],
    "lastMovements": [
      {
        "type": "saida",
        "quantity": 25.0,
        "date": "2024-01-20",
        "applicationId": "app123",
        "reason": "Aplicação em soja"
      }
    ]
  }
}
```

## 5. Arquitetura do Servidor

```mermaid
graph TD
    A[Cliente / Frontend] --> B[Controller Layer]
    B --> C[Service Layer]
    C --> D[Repository Layer]
    D --> E[(MongoDB - framboesas-db)]
    
    B --> F[Middleware de Validação]
    B --> G[Middleware de Autenticação]
    C --> H[Serviço de Upload]
    C --> I[Serviço de Validação MAPA]
    
    subgraph Servidor
        B
        C
        D
        F
        G
        H
        I
    end
```

## 6. Modelo de Dados

### 6.1 Definição do Modelo de Dados

```mermaid
erDiagram
    CHEMICAL_PRODUCT ||--o{ STOCK_MOVEMENT : has
    CHEMICAL_PRODUCT ||--o{ PRODUCT_COMPATIBILITY : relates_to
    CHEMICAL_PRODUCT ||--o{ APPLICATION_PRODUCT : used_in
    APPLICATION ||--o{ APPLICATION_PRODUCT : contains
    CHEMICAL_PRODUCT ||--o{ STOCK_BATCH : has_batches
    
    CHEMICAL_PRODUCT {
        ObjectId _id PK
        string commercialName
        string manufacturer
        string category
        array activeIngredients
        string mapaRegistration
        string toxicologicalClass
        string environmentalClass
        array authorizedCrops
        object recommendedDosage
        number carencyPeriod
        string modeOfAction
        array compatibleProducts
        array incompatibleProducts
        string dataSheetUrl
        string labelUrl
        boolean isActive
        date createdAt
        date updatedAt
    }
    
    STOCK_MOVEMENT {
        ObjectId _id PK
        ObjectId productId FK
        string type
        number quantity
        string unit
        string batchNumber
        date movementDate
        ObjectId applicationId FK
        string reason
        ObjectId userId FK
        date createdAt
    }
    
    STOCK_BATCH {
        ObjectId _id PK
        ObjectId productId FK
        string batchNumber
        number quantity
        string unit
        date expirationDate
        date entryDate
        number costPerUnit
        string supplier
        boolean isActive
    }
    
    PRODUCT_COMPATIBILITY {
        ObjectId _id PK
        ObjectId productA FK
        ObjectId productB FK
        string compatibilityType
        string notes
        boolean isCompatible
        date verifiedAt
    }
    
    APPLICATION_PRODUCT {
        ObjectId _id PK
        ObjectId applicationId FK
        ObjectId productId FK
        number dosage
        string unit
        string applicationMethod
        string notes
    }
```

### 6.2 Linguagem de Definição de Dados (DDL)

**Tabela de Produtos Químicos (chemical_products)**
```javascript
// Modelo Mongoose para Produtos Químicos
const chemicalProductSchema = new mongoose.Schema({
  commercialName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  manufacturer: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  category: {
    type: String,
    required: true,
    enum: ['herbicida', 'inseticida', 'fungicida', 'acaricida', 'fertilizante', 'adjuvante', 'regulador_crescimento']
  },
  activeIngredients: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    concentration: {
      type: String,
      required: true
    },
    unit: {
      type: String,
      required: true,
      enum: ['g/L', 'g/kg', '%', 'ppm']
    }
  }],
  mapaRegistration: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: function(v) {
        return /^\d{11}$/.test(v); // Validação para 11 dígitos
      },
      message: 'Registro MAPA deve conter 11 dígitos'
    }
  },
  toxicologicalClass: {
    type: String,
    required: true,
    enum: ['I', 'II', 'III', 'IV']
  },
  environmentalClass: {
    type: String,
    required: true,
    enum: ['I', 'II', 'III', 'IV']
  },
  authorizedCrops: [{
    type: String,
    required: true,
    trim: true
  }],
  recommendedDosage: {
    min: {
      type: Number,
      required: true,
      min: 0
    },
    max: {
      type: Number,
      required: true,
      min: 0
    },
    unit: {
      type: String,
      required: true,
      enum: ['L/ha', 'kg/ha', 'g/ha', 'mL/L']
    }
  },
  carencyPeriod: {
    type: Number,
    required: true,
    min: 0,
    max: 365
  },
  modeOfAction: {
    type: String,
    required: true,
    enum: ['contato', 'sistemico', 'translaminar', 'fumigante']
  },
  compatibleProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChemicalProduct'
  }],
  incompatibleProducts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChemicalProduct'
  }],
  dataSheetUrl: {
    type: String,
    trim: true
  },
  labelUrl: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índices para otimização de consultas
chemicalProductSchema.index({ commercialName: 1 });
chemicalProductSchema.index({ manufacturer: 1 });
chemicalProductSchema.index({ category: 1 });
chemicalProductSchema.index({ 'activeIngredients.name': 1 });
chemicalProductSchema.index({ mapaRegistration: 1 }, { unique: true });
chemicalProductSchema.index({ authorizedCrops: 1 });
chemicalProductSchema.index({ isActive: 1 });

// Dados iniciais para teste
const initialChemicalProducts = [
  {
    commercialName: "Roundup Original",
    manufacturer: "Bayer",
    category: "herbicida",
    activeIngredients: [{
      name: "Glifosato",
      concentration: "480",
      unit: "g/L"
    }],
    mapaRegistration: "01234567890",
    toxicologicalClass: "III",
    environmentalClass: "II",
    authorizedCrops: ["soja", "milho", "algodão"],
    recommendedDosage: {
      min: 2.0,
      max: 4.0,
      unit: "L/ha"
    },
    carencyPeriod: 7,
    modeOfAction: "sistemico"
  },
  {
    commercialName: "Engeo Pleno",
    manufacturer: "Syngenta",
    category: "inseticida",
    activeIngredients: [
      {
        name: "Tiametoxam",
        concentration: "141",
        unit: "g/L"
      },
      {
        name: "Lambda-cialotrina",
        concentration: "106",
        unit: "g/L"
      }
    ],
    mapaRegistration: "09876543210",
    toxicologicalClass: "II",
    environmentalClass: "I",
    authorizedCrops: ["soja", "milho", "algodão", "feijão"],
    recommendedDosage: {
      min: 0.25,
      max: 0.30,
      unit: "L/ha"
    },
    carencyPeriod: 14,
    modeOfAction: "contato"
  }
];
```

**Tabela de Movimentações de Estoque (stock_movements)**
```javascript
const stockMovementSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChemicalProduct',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['entrada', 'saida', 'ajuste', 'perda']
  },
  quantity: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    required: true,
    enum: ['L', 'kg', 'g', 'mL']
  },
  batchNumber: {
    type: String,
    required: true,
    trim: true
  },
  movementDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  },
  reason: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Índices para consultas de estoque
stockMovementSchema.index({ productId: 1, movementDate: -1 });
stockMovementSchema.index({ batchNumber: 1 });
stockMovementSchema.index({ type: 1 });
```

**Tabela de Lotes de Estoque (stock_batches)**
```javascript
const stockBatchSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ChemicalProduct',
    required: true
  },
  batchNumber: {
    type: String,
    required: true,
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    required: true,
    enum: ['L', 'kg', 'g', 'mL']
  },
  expirationDate: {
    type: Date,
    required: true
  },
  entryDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  costPerUnit: {
    type: Number,
    min: 0
  },
  supplier: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Índice composto para evitar lotes duplicados
stockBatchSchema.index({ productId: 1, batchNumber: 1 }, { unique: true });
stockBatchSchema.index({ expirationDate: 1 });
stockBatchSchema.index({ isActive: 1 });
```
