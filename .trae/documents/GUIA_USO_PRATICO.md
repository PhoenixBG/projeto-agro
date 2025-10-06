# Guia de Uso Prático - Sistema de Receitas Agronômicas

## Como Iniciar o Sistema

### 1. Pré-requisitos
- Node.js instalado (versão 18 ou superior)
- MongoDB rodando localmente ou conexão com banco remoto
- Git para clonar o repositório

### 2. Configuração Inicial

```bash
# 1. Navegar para o diretório do projeto
cd "Projeto agro"

# 2. Instalar dependências do backend
cd api
npm install

# 3. Instalar dependências do frontend
cd ..
npm install
```

### 3. Iniciar os Servidores

```bash
# Terminal 1 - Backend (API)
cd api
node server.js
# Servidor rodará na porta 5001

# Terminal 2 - Frontend
npm run client:dev
# Servidor rodará na porta 5173
```

## Como Usar o Sistema

### 1. Login no Sistema

**Credenciais de Administrador:**
- Email: `admin@sistema.com`
- Senha: `admin123`

**Via API (curl):**
```bash
curl -X POST "http://localhost:5001/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@sistema.com",
    "password": "admin123"
  }'
```

### 2. Gerenciar Receitas Agronômicas

#### 2.1 Listar Todas as Receitas
```bash
curl -X GET "http://localhost:5001/api/agronomic-recipes" \
  -H "Authorization: Bearer SEU_TOKEN_JWT"
```

#### 2.2 Buscar Receitas por Texto
```bash
curl -X GET "http://localhost:5001/api/agronomic-recipes?search=framboesas" \
  -H "Authorization: Bearer SEU_TOKEN_JWT"
```

#### 2.3 Filtrar Receitas por Status
```bash
# Receitas aprovadas
curl -X GET "http://localhost:5001/api/agronomic-recipes?status=aprovada" \
  -H "Authorization: Bearer SEU_TOKEN_JWT"

# Receitas em rascunho
curl -X GET "http://localhost:5001/api/agronomic-recipes?status=rascunho" \
  -H "Authorization: Bearer SEU_TOKEN_JWT"
```

#### 2.4 Filtrar por Cultura
```bash
curl -X GET "http://localhost:5001/api/agronomic-recipes?crop=framboesas" \
  -H "Authorization: Bearer SEU_TOKEN_JWT"
```

#### 2.5 Criar Nova Receita
```bash
curl -X POST "http://localhost:5001/api/agronomic-recipes" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_JWT" \
  -d '{
    "name": "Receita Exemplo",
    "description": "Descrição da receita",
    "targetPest": "Pulgões",
    "crop": "Framboesas",
    "growthStage": "floração",
    "applicationMethod": "foliar",
    "products": [
      {
        "product": "ID_DO_PRODUTO",
        "dosage": 2.5,
        "unit": "ml/ha",
        "applicationOrder": 1,
        "notes": "Produto principal"
      }
    ],
    "waterVolume": 100,
    "applicationInterval": 7,
    "maxApplications": 3,
    "carencyPeriod": 7,
    "safetyInstructions": "Usar EPI completo",
    "applicationInstructions": "Aplicar nas primeiras horas da manhã",
    "technician": "ID_DO_TECNICO"
  }'
```

### 3. Gerenciar Aplicações

#### 3.1 Agendar Nova Aplicação
```bash
curl -X POST "http://localhost:5001/api/applications" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_JWT" \
  -d '{
    "recipe": "ID_DA_RECEITA",
    "applicationDate": "2025-02-15T08:00:00.000Z",
    "area": 2.5,
    "location": "Setor A - Quadra 1",
    "crop": "Framboesas",
    "growthStage": "floração",
    "targetPest": "Pulgões",
    "applicationMethod": "foliar",
    "equipment": "Pulverizador costal",
    "waterVolume": 250,
    "waterVolumePerHa": 100,
    "weatherConditions": {
      "temperature": 22,
      "humidity": 65,
      "windSpeed": 5,
      "description": "Parcialmente nublado"
    },
    "applicator": "João Silva",
    "technician": "ID_DO_TECNICO",
    "products": [
      {
        "product": "ID_DO_PRODUTO",
        "totalQuantityUsed": 6.25,
        "dosage": 2.5,
        "unit": "ml/ha"
      }
    ]
  }'
```

#### 3.2 Listar Aplicações
```bash
curl -X GET "http://localhost:5001/api/applications" \
  -H "Authorization: Bearer SEU_TOKEN_JWT"
```

### 4. Visualizar Dashboard

```bash
curl -X GET "http://localhost:5001/api/dashboard/stats" \
  -H "Authorization: Bearer SEU_TOKEN_JWT"
```

## Funcionalidades Principais

### 1. Sistema de Receitas
- ✅ Criar receitas agronômicas
- ✅ Definir produtos e dosagens
- ✅ Configurar intervalos de aplicação
- ✅ Definir períodos de carência
- ✅ Adicionar instruções de segurança
- ✅ Aprovar/reprovar receitas

### 2. Sistema de Aplicações
- ✅ Agendar aplicações baseadas em receitas
- ✅ Controle automático de estoque
- ✅ Registro de condições climáticas
- ✅ Rastreamento de aplicador e técnico
- ✅ Cálculo automático de quantidades

### 3. Controle de Estoque
- ✅ Atualização automática ao agendar aplicações
- ✅ Validação de disponibilidade de produtos
- ✅ Alertas de estoque baixo
- ✅ Histórico de movimentações

### 4. Sistema de Busca e Filtros
- ✅ Busca por texto livre
- ✅ Filtros por status (aprovada, rascunho, rejeitada)
- ✅ Filtros por cultura
- ✅ Filtros por praga alvo
- ✅ Filtros por método de aplicação
- ✅ Paginação de resultados

## Estrutura de Dados

### Receita Agronômica
```json
{
  "name": "Nome da receita",
  "description": "Descrição detalhada",
  "targetPest": "Praga alvo",
  "crop": "Cultura",
  "growthStage": "Estágio de crescimento",
  "applicationMethod": "Método de aplicação",
  "products": [
    {
      "product": "ID do produto",
      "dosage": "Dosagem",
      "unit": "Unidade",
      "applicationOrder": "Ordem de aplicação",
      "notes": "Observações"
    }
  ],
  "waterVolume": "Volume de água",
  "applicationInterval": "Intervalo entre aplicações (dias)",
  "maxApplications": "Número máximo de aplicações",
  "carencyPeriod": "Período de carência (dias)",
  "safetyInstructions": "Instruções de segurança",
  "applicationInstructions": "Instruções de aplicação",
  "technician": "ID do técnico responsável",
  "status": "Status (rascunho/aprovada/rejeitada)"
}
```

### Aplicação
```json
{
  "recipe": "ID da receita",
  "applicationDate": "Data da aplicação",
  "area": "Área em hectares",
  "location": "Localização",
  "crop": "Cultura",
  "growthStage": "Estágio de crescimento",
  "targetPest": "Praga alvo",
  "applicationMethod": "Método de aplicação",
  "equipment": "Equipamento utilizado",
  "waterVolume": "Volume total de água",
  "waterVolumePerHa": "Volume de água por hectare",
  "weatherConditions": {
    "temperature": "Temperatura",
    "humidity": "Umidade",
    "windSpeed": "Velocidade do vento",
    "description": "Descrição do clima"
  },
  "applicator": "Nome do aplicador",
  "technician": "ID do técnico",
  "products": [
    {
      "product": "ID do produto",
      "totalQuantityUsed": "Quantidade total utilizada",
      "dosage": "Dosagem por hectare",
      "unit": "Unidade"
    }
  ]
}
```

## Solução de Problemas Comuns

### 1. Erro de Conexão com Banco
```
Erro: MongoNetworkError
Solução: Verificar se o MongoDB está rodando
```

### 2. Erro de Autenticação
```
Erro: Token inválido
Solução: Fazer login novamente para obter novo token
```

### 3. Erro de Estoque Insuficiente
```
Erro: Estoque insuficiente para o produto X
Solução: Verificar estoque disponível ou ajustar quantidade
```

### 4. Erro de Validação
```
Erro: Dados inválidos
Solução: Verificar se todos os campos obrigatórios estão preenchidos
```

## Dicas de Uso

1. **Sempre faça backup dos dados** antes de fazer alterações importantes
2. **Use filtros** para encontrar receitas específicas rapidamente
3. **Verifique o estoque** antes de agendar aplicações
4. **Mantenha as receitas atualizadas** com as melhores práticas
5. **Documente observações** nas aplicações para histórico
6. **Use paginação** ao listar muitos registros
7. **Monitore o dashboard** para acompanhar estatísticas

## Contato e Suporte

Para dúvidas ou problemas:
- Consulte a documentação técnica
- Verifique os logs do servidor
- Entre em contato com o administrador do sistema

---
*Guia atualizado em: 30 de Janeiro de 2025*
*Vers