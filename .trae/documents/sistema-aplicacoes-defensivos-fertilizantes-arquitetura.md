# Arquitetura Técnica - Sistema de Aplicações de Defensivos e Fertilizantes

## 1. Design da Arquitetura

```mermaid
graph TD
    A[Navegador do Usuário] --> B[Aplicação React Frontend]
    B --> C[API Backend Express]
    C --> D[Banco de Dados MongoDB]
    C --> E[Sistema de Arquivos - Upload]
    C --> F[Serviço de Notificações]
    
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

- Frontend: React@18 + tailwindcss@3 + vite + react-router-dom@6
- Backend: Express@4 + mongoose@7 + multer@1.4 + jsonwebtoken@9
- Banco de Dados: MongoDB (framboesas-db)
- Upload de Arquivos: Multer + Sistema de arquivos local
- Autenticação: JWT + bcryptjs

## 3. Definições de Rotas

| Rota | Propósito |
|------|----------|
| /aplicacoes | Dashboard principal com visão geral das aplicações |
| /aplicacoes/produtos | Cadastro e listagem de defensivos e fertilizantes |
| /aplicacoes/receitas | Criação e gestão de receitas agronômicas |
| /aplicacoes/registro | Registro de aplicações realizadas |
| /aplicacoes/historico | Consulta de histórico e relatórios |
| /aplicacoes/estoque | Controle de estoque de produtos |

## 4. Definições da API

### 4.1 API Principal

**Gestão de Produtos Químicos**
```
POST /api/aplicacoes/produtos
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| nome_comercial | string | true | Nome comercial do produto |
| principio_ativo | string | true | Princípio ativo do produto |
| concentracao | string | true | Concentração do princípio ativo |
| fabricante | string | true | Nome do fabricante |
| registro_mapa | string | true | Número de registro no MAPA |
| tipo | string | true | Tipo: 'defensivo' ou 'fertilizante' |
| dosagem_recomendada | object | true | Dosagens por cultura |
| periodo_carencia | number | true | Período de carência em dias |

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| success | boolean | Status da operação |
| produto | object | Dados do produto criado |
| message | string | Mensagem de retorno |

Exemplo:
```json
{
  "nome_comercial": "Roundup Original",
  "principio_ativo": "Glifosato",
  "concentracao": "480 g/L",
  "fabricante": "Bayer",
  "registro_mapa": "01234567890",
  "tipo": "defensivo",
  "dosagem_recomendada": {
    "soja": "3 L/ha",
    "milho": "2.5 L/ha"
  },
  "periodo_carencia": 7
}
```

**Criação de Receitas Agronômicas**
```
POST /api/aplicacoes/receitas
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| cultura | string | true | Cultura a ser tratada |
| area_id | string | true | ID da área de aplicação |
| problema_fitossanitario | string | true | Problema identificado |
| produtos | array | true | Lista de produtos e dosagens |
| metodo_aplicacao | string | true | Método de aplicação |
| tecnico_responsavel | string | true | ID do técnico responsável |
| data_validade | date | true | Data de validade da receita |
| observacoes | string | false | Observações adicionais |

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| success | boolean | Status da operação |
| receita | object | Dados da receita criada |
| numero_receita | string | Número único da receita |

**Registro de Aplicações**
```
POST /api/aplicacoes/registro
```

Request:
| Nome do Parâmetro | Tipo | Obrigatório | Descrição |
|-------------------|------|-------------|----------|
| receita_id | string | true | ID da receita base |
| data_aplicacao | date | true | Data e hora da aplicação |
| area_aplicada | number | true | Área aplicada em hectares |
| produtos_utilizados | array | true | Produtos e quantidades reais |
| condicoes_climaticas | object | true | Temperatura, umidade, vento |
| equipamento_utilizado | string | true | Equipamento de aplicação |
| operador | string | true | Nome do operador |
| fotos_campo | array | false | URLs das fotos do campo |

Response:
| Nome do Parâmetro | Tipo | Descrição |
|-------------------|------|----------|
| success | boolean | Status da operação |
| aplicacao | object | Dados da aplicação registrada |
| numero_aplicacao | string | Número único da aplicação |

## 5. Arquitetura do Servidor

```mermaid
graph TD
    A[Cliente / Frontend] --> B[Camada de Controle]
    B --> C[Camada de Serviço]
    C --> D[Camada de Repositório]
    D --> E[(MongoDB)]
    
    subgraph Servidor
        B
        C
        D
    end
```

## 6. Modelo de Dados

### 6.1 Definição do Modelo de Dados

```mermaid
erDiagram
    PRODUTOS ||--o{ RECEITA_PRODUTOS : contem
    RECEITAS ||--|{ RECEITA_PRODUTOS : inclui
    RECEITAS ||--o{ APLICACOES : gera
    AREAS ||--o{ RECEITAS : recebe
    AREAS ||--o{ APLICACOES : local
    USUARIOS ||--o{ RECEITAS : cria
    USUARIOS ||--o{ APLICACOES : executa
    PRODUTOS ||--o{ ESTOQUE_MOVIMENTOS : movimenta
    
    PRODUTOS {
        string id PK
        string nome_comercial
        string principio_ativo
        string concentracao
        string fabricante
        string registro_mapa
        string tipo
        object dosagem_recomendada
        number periodo_carencia
        date created_at
        date updated_at
    }
    
    RECEITAS {
        string id PK
        string numero_receita
        string cultura
        string area_id FK
        string problema_fitossanitario
        string metodo_aplicacao
        string tecnico_responsavel FK
        date data_validade
        string status
        string observacoes
        date created_at
        date updated_at
    }
    
    RECEITA_PRODUTOS {
        string id PK
        string receita_id FK
        string produto_id FK
        string dosagem
        string unidade
        number ordem_aplicacao
    }
    
    APLICACOES {
        string id PK
        string numero_aplicacao
        string receita_id FK
        date data_aplicacao
        number area_aplicada
        object condicoes_climaticas
        string equipamento_utilizado
        string operador
        array fotos_campo
        string status
        date created_at
    }
    
    APLICACAO_PRODUTOS {
        string id PK
        string aplicacao_id FK
        string produto_id FK
        number quantidade_utilizada
        string unidade
        number custo_unitario
    }
    
    ESTOQUE_MOVIMENTOS {
        string id PK
        string produto_id FK
        string tipo_movimento
        number quantidade
        string unidade
        date data_movimento
        string documento_referencia
        string observacoes
    }
```

### 6.2 Linguagem de Definição de Dados

**Tabela de Produtos (produtos_quimicos)**
```javascript
// Criar coleção
db.createCollection("produtos_quimicos", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["nome_comercial", "principio_ativo", "concentracao", "fabricante", "registro_mapa", "tipo"],
      properties: {
        nome_comercial: { bsonType: "string" },
        principio_ativo: { bsonType: "string" },
        concentracao: { bsonType: "string" },
        fabricante: { bsonType: "string" },
        registro_mapa: { bsonType: "string" },
        tipo: { enum: ["defensivo", "fertilizante"] },
        dosagem_recomendada: { bsonType: "object" },
        periodo_carencia: { bsonType: "number" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: "date" }
      }
    }
  }
});

// Criar índices
db.produtos_quimicos.createIndex({ "nome_comercial": 1 });
db.produtos_quimicos.createIndex({ "principio_ativo": 1 });
db.produtos_quimicos.createIndex({ "registro_mapa": 1 }, { unique: true });
db.produtos_quimicos.createIndex({ "tipo": 1 });

// Dados iniciais
db.produtos_quimicos.insertMany([
  {
    nome_comercial: "Roundup Original",
    principio_ativo: "Glifosato",
    concentracao: "480 g/L",
    fabricante: "Bayer",
    registro_mapa: "01234567890",
    tipo: "defensivo",
    dosagem_recomendada: {
      "soja": "3 L/ha",
      "milho": "2.5 L/ha",
      "algodao": "4 L/ha"
    },
    periodo_carencia: 7,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    nome_comercial: "Ureia Granulada",
    principio_ativo: "Nitrogênio",
    concentracao: "45% N",
    fabricante: "Yara",
    registro_mapa: "09876543210",
    tipo: "fertilizante",
    dosagem_recomendada: {
      "soja": "200 kg/ha",
      "milho": "300 kg/ha",
      "trigo": "150 kg/ha"
    },
    periodo_carencia: 0,
    created_at: new Date(),
    updated_at: new Date()
  }
]);
```

**Tabela de Receitas (receitas_agronomicas)**
```javascript
// Criar coleção
db.createCollection("receitas_agronomicas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["numero_receita", "cultura", "area_id", "problema_fitossanitario", "tecnico_responsavel"],
      properties: {
        numero_receita: { bsonType: "string" },
        cultura: { bsonType: "string" },
        area_id: { bsonType: "string" },
        problema_fitossanitario: { bsonType: "string" },
        metodo_aplicacao: { bsonType: "string" },
        tecnico_responsavel: { bsonType: "string" },
        data_validade: { bsonType: "date" },
        status: { enum: ["pendente", "aprovada", "aplicada", "vencida"] },
        observacoes: { bsonType: "string" },
        created_at: { bsonType: "date" },
        updated_at: { bsonType: "date" }
      }
    }
  }
});

// Criar índices
db.receitas_agronomicas.createIndex({ "numero_receita": 1 }, { unique: true });
db.receitas_agronomicas.createIndex({ "area_id": 1 });
db.receitas_agronomicas.createIndex({ "tecnico_responsavel": 1 });
db.receitas_agronomicas.createIndex({ "status": 1 });
db.receitas_agronomicas.createIndex({ "data_validade": 1 });
```

**Tabela de Aplicações (aplicacoes_realizadas)**
```javascript
// Criar coleção
db.createCollection("aplicacoes_realizadas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["numero_aplicacao", "receita_id", "data_aplicacao", "area_aplicada"],
      properties: {
        numero_aplicacao: { bsonType: "string" },
        receita_id: { bsonType: "string" },
        data_aplicacao: { bsonType: "date" },
        area_aplicada: { bsonType: "number" },
        condicoes_climaticas: {
          bsonType: "object",
          properties: {
            temperatura: { bsonType: "number" },
            umidade: { bsonType: "number" },
            velocidade_vento: { bsonType: "number" }
          }
        },
        equipamento_utilizado: { bsonType: "string" },
        operador: { bsonType: "string" },
        fotos_campo: { bsonType: "array" },
        status: { enum: ["planejada", "executada", "cancelada"] },
        created_at: { bsonType: "date" }
      }
    }
  }
});

// Criar índices
db.aplicacoes_realizadas.createIndex({ "numero_aplicacao": 1 }, { unique: true });
db.aplicacoes_realizadas.createIndex({ "receita_id": 1 });
db.aplicacoes_realizadas.createIndex({ "data_aplicacao": -1 });
db.aplicacoes_realizadas.createIndex({ "operador": 1 });
```