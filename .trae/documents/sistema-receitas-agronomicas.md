# Sistema de Receitas Agronômicas

## Visão Geral

O sistema de receitas agronômicas é responsável por gerenciar as receitas fitossanitárias utilizadas nas aplicações agrícolas. Ele controla todo o ciclo de vida das receitas, desde a criação até a aprovação e uso em aplicações.

## Estrutura do Sistema

### Backend (API)

#### Modelo de Dados (AgronomicRecipe.js)

A receita agronômica possui os seguintes campos principais:

- **Informações Básicas:**
  - `name`: Nome da receita
  - `description`: Descrição detalhada
  - `targetPest`: Praga ou doença alvo
  - `crop`: Cultura (framboesa, morango, mirtilo, amora)
  - `growthStage`: Estágio de crescimento da planta

- **Configuração de Aplicação:**
  - `applicationMethod`: Método de aplicação (pulverização, irrigação, etc.)
  - `products`: Array de produtos químicos com dosagem e ordem de aplicação
  - `waterVolume`: Volume de água por hectare
  - `applicationInterval`: Intervalo entre aplicações
  - `maxApplications`: Número máximo de aplicações
  - `carencyPeriod`: Período de carência em dias

- **Condições e Instruções:**
  - `weatherConditions`: Condições climáticas recomendadas
  - `safetyInstructions`: Instruções de segurança
  - `applicationInstructions`: Instruções de aplicação

- **Controle e Aprovação:**
  - `technician`: Técnico responsável pela criação
  - `approvedBy`: Usuário que aprovou a receita
  - `approvalDate`: Data de aprovação
  - `status`: Status da receita (rascunho, pendente_aprovacao, aprovada, rejeitada, inativa)
  - `rejectionReason`: Motivo da rejeição (se aplicável)
  - `version`: Versão da receita
  - `previousVersion`: Referência à versão anterior

#### Controlador (agronomicRecipeController.js)

O controlador possui as seguintes funcionalidades:

1. **Operações CRUD:**
   - `createRecipe`: Criar nova receita
   - `getRecipes`: Listar receitas com filtros e paginação
   - `getRecipeById`: Obter receita específica
   - `updateRecipe`: Atualizar receita existente
   - `deleteRecipe`: Excluir receita

2. **Controle de Aprovação:**
   - `approveRecipe`: Aprovar receita pendente
   - `rejectRecipe`: Rejeitar receita com motivo

3. **Versionamento:**
   - `createNewVersion`: Criar nova versão de receita aprovada

4. **Validações:**
   - `checkProductAvailability`: Verificar disponibilidade dos produtos

### Frontend (React)

#### Página Principal (Recipes.tsx)

A página de receitas oferece uma interface completa para gerenciamento:

1. **Listagem de Receitas:**
   - Tabela com informações principais
   - Filtros por status e cultura
   - Busca por nome, praga ou cultura
   - Paginação

2. **Ações Disponíveis:**
   - **Visualizar** (ícone de olho): Abre modal com detalhes completos
   - **Editar** (ícone de lápis): Abre modal de edição
   - **Aprovar** (ícone de check verde): Disponível apenas para receitas pendentes
   - **Rejeitar** (ícone de X vermelho): Disponível apenas para receitas pendentes
   - **Excluir** (ícone de lixeira): Remove a receita do sistema

3. **Estados das Receitas:**
   - **Rascunho** (cinza): Receita em criação
   - **Pendente** (amarelo): Aguardando aprovação
   - **Aprovada** (verde): Pode ser usada em aplicações
   - **Rejeitada** (vermelho): Não aprovada, precisa de correções
   - **Inativa** (cinza claro): Desabilitada temporariamente

## Fluxo de Trabalho

### 1. Criação de Receita

1. Técnico acessa a página de receitas
2. Clica em "Nova Receita"
3. Preenche informações básicas (nome, descrição, cultura, praga)
4. Configura produtos químicos e dosagens
5. Define condições de aplicação e segurança
6. Salva como "rascunho" ou envia para "pendente_aprovacao"

### 2. Processo de Aprovação

1. Receita fica com status "pendente_aprovacao"
2. Supervisor/Gerente acessa a lista de receitas
3. Filtra por status "pendente"
4. Visualiza detalhes da receita
5. Decide:
   - **Aprovar**: Receita fica "aprovada" e pode ser usada
   - **Rejeitar**: Receita fica "rejeitada" com motivo especificado

### 3. Uso em Aplicações

- Apenas receitas com status "aprovada" aparecem no dropdown de seleção
- No agendamento de aplicações, o sistema valida se a receita está aprovada
- Receitas rejeitadas ou inativas não podem ser utilizadas

### 4. Edição e Versionamento

1. **Receitas em Rascunho/Pendente:**
   - Podem ser editadas diretamente
   - Alterações não afetam aplicações existentes

2. **Receitas Aprovadas:**
   - Edição cria nova versão
   - Versão anterior permanece para histórico
   - Nova versão precisa ser aprovada novamente

### 5. Exclusão

- Receitas podem ser excluídas se não estiverem sendo usadas
- Sistema verifica dependências antes da exclusão
- Exclusão é permanente (não há soft delete)

## Validações e Regras de Negócio

### No Backend:

1. **Produtos Químicos:**
   - Todos os produtos devem existir no sistema
   - Dosagens devem estar dentro dos limites permitidos
   - Ordem de aplicação deve ser sequencial

2. **Aprovação:**
   - Apenas usuários com permissão podem aprovar
   - Receita deve estar em status "pendente_aprovacao"
   - Aprovação registra usuário e data

3. **Uso em Aplicações:**
   - Apenas receitas "aprovadas" podem ser usadas
   - Sistema valida disponibilidade de estoque
   - Calcula automaticamente período de carência

### No Frontend:

1. **Interface Responsiva:**
   - Botões de aprovação/rejeição apenas para receitas pendentes
   - Cores e ícones indicam status claramente
   - Filtros facilitam localização de receitas

2. **Validação de Formulários:**
   - Campos obrigatórios são validados
   - Dosagens devem ser numéricas e positivas
   - Datas devem ser válidas

## Integração com Outros Módulos

### Aplicações:
- Receitas aprovadas são listadas no agendamento
- Dados da receita são copiados para a aplicação
- Alterações na receita não afetam aplicações já realizadas

### Estoque:
- Sistema verifica disponibilidade de produtos
- Aplicações consomem estoque baseado na receita
- Alertas de estoque baixo consideram receitas ativas

### Relatórios:
- Histórico de uso das receitas
- Eficácia das aplicações por receita
- Custos por receita e aplicação

## Considerações Técnicas

### Performance:
- Índices no MongoDB para consultas frequentes
- Paginação para listas grandes
- Cache de receitas aprovadas

### Segurança:
- Validação de permissões para aprovação
- Auditoria de alterações
- Backup de versões anteriores

### Manutenibilidade:
- Código comentado em português
- Estrutura modular
- Testes unitários para validações críticas

Este sistema garante que apenas receitas validadas e aprovadas sejam utilizadas nas aplicações, mantendo a qualidade e segurança dos tratamentos fitossanitários.