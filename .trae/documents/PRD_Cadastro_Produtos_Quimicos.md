# Documento de Requisitos do Produto - Cadastro de Produtos Químicos/Agronômicos

## 1. Visão Geral do Produto

Sistema especializado para cadastro e gestão de produtos químicos e agronômicos utilizados no manejo e tratamento de cultivos, separado do cadastro de produtos comerciais existente. O sistema permitirá o controle completo de defensivos agrícolas, fertilizantes, adjuvantes e outros insumos químicos com suas especificações técnicas e regulamentares.

- **Objetivo Principal:** Centralizar informações técnicas de produtos químicos para uso em receitas agronômicas e aplicações de campo
- **Público-Alvo:** Engenheiros agrônomos, técnicos agrícolas e produtores rurais
- **Valor de Mercado:** Compliance regulatório e rastreabilidade de aplicações químicas

## 2. Funcionalidades Principais

### 2.1 Papéis de Usuário

| Papel | Método de Registro | Permissões Principais |
|-------|-------------------|----------------------|
| Administrador | Acesso direto do sistema | Gerenciar todos os produtos químicos, configurações e relatórios |
| Engenheiro Agrônomo | Cadastro com validação de CREA | Criar e editar produtos, visualizar relatórios técnicos |
| Técnico Agrícola | Cadastro com validação | Visualizar produtos, criar aplicações básicas |
| Usuário Padrão | Registro por email | Visualizar produtos autorizados para suas culturas |

### 2.2 Módulos Funcionais

O sistema de produtos químicos consiste nas seguintes páginas principais:

1. **Página de Listagem de Produtos Químicos**: listagem com filtros, busca avançada, classificação por categoria
2. **Página de Cadastro/Edição**: formulário completo com validações específicas, upload de documentos
3. **Página de Detalhes do Produto**: visualização completa, histórico de aplicações, compatibilidades
4. **Página de Estoque Químico**: controle de entrada/saída, alertas de vencimento, rastreabilidade
5. **Página de Relatórios**: consumo por cultura, análise de eficácia, compliance regulatório

### 2.3 Detalhes das Páginas

| Nome da Página | Nome do Módulo | Descrição da Funcionalidade |
|----------------|----------------|-----------------------------|
| Listagem de Produtos Químicos | Lista Principal | Exibir produtos com filtros por categoria, fabricante, cultura autorizada. Busca por princípio ativo, nome comercial ou registro MAPA |
| Cadastro de Produto Químico | Formulário de Cadastro | Criar novo produto com informações básicas, classificação toxicológica, princípios ativos, dosagens, período de carência |
| Edição de Produto Químico | Formulário de Edição | Modificar informações existentes, histórico de alterações, validação de campos obrigatórios |
| Detalhes do Produto | Visualização Completa | Mostrar ficha técnica completa, bula, compatibilidades, histórico de uso, gráficos de eficácia |
| Controle de Estoque | Gestão de Inventário | Registrar entrada/saída, controle de lotes, alertas de vencimento, rastreabilidade por aplicação |
| Relatórios de Uso | Análises e Dashboards | Gerar relatórios de consumo, eficácia por cultura, análise de custos, compliance regulatório |
| Compatibilidades | Matriz de Compatibilidade | Verificar compatibilidade entre produtos, alertas de incompatibilidade, sugestões de tanque |
| Receitas Agronômicas | Integração com Aplicações | Selecionar produtos para receitas, calcular dosagens, validar misturas |

## 3. Processo Principal

### Fluxo do Engenheiro Agrônomo
1. Acessa o sistema e navega para Produtos Químicos
2. Cadastra novo produto com informações técnicas completas
3. Define culturas autorizadas e dosagens recomendadas
4. Configura compatibilidades com outros produtos
5. Produto fica disponível para uso em receitas agronômicas

### Fluxo do Técnico de Campo
1. Acessa listagem de produtos químicos
2. Filtra produtos por cultura específica
3. Seleciona produto para aplicação
4. Verifica compatibilidades e restrições
5. Registra aplicação no sistema de campo

```mermaid
graph TD
    A[Página Inicial] --> B[Produtos Químicos]
    B --> C[Listagem de Produtos]
    C --> D[Cadastrar Novo Produto]
    C --> E[Editar Produto Existente]
    C --> F[Visualizar Detalhes]
    D --> G[Formulário de Cadastro]
    G --> H[Validação e Salvamento]
    F --> I[Ficha Técnica Completa]
    I --> J[Usar em Receita Agronômica]
    E --> K[Controle de Estoque]
    K --> L[Relatórios de Uso]
```

## 4. Design da Interface do Usuário

### 4.1 Estilo de Design

- **Cores Primárias:** Verde #22c55e (agricultura), Azul #3b82f6 (confiabilidade)
- **Cores Secundárias:** Amarelo #eab308 (alertas), Vermelho #ef4444 (perigos)
- **Estilo dos Botões:** Arredondados com ícones, estados hover bem definidos
- **Fonte:** Inter, tamanhos 14px (corpo), 16px (títulos), 12px (legendas)
- **Layout:** Cards com sombras suaves, navegação lateral fixa, breadcrumbs
- **Ícones:** Lucide React com tema agrícola, símbolos de perigo para classificação toxicológica

### 4.2 Visão Geral do Design das Páginas

| Nome da Página | Nome do Módulo | Elementos da UI |
|----------------|----------------|----------------|
| Listagem de Produtos Químicos | Grid Principal | Cards com imagem do produto, nome comercial, fabricante, classificação toxicológica com cores, filtros laterais por categoria |
| Cadastro de Produto | Formulário Multi-etapas | Wizard com 4 etapas: Básico, Técnico, Regulatório, Compatibilidades. Validação em tempo real |
| Detalhes do Produto | Ficha Técnica | Layout em abas: Informações Gerais, Bula, Compatibilidades, Histórico. Botões de ação contextuais |
| Controle de Estoque | Dashboard de Inventário | Gráficos de estoque atual, tabela de movimentações, alertas de vencimento em destaque |
| Relatórios | Painel Analítico | Gráficos interativos, filtros de período, exportação em PDF/Excel, dashboards personalizáveis |

### 4.3 Responsividade

Sistema desktop-first com adaptação para tablets. Interface otimizada para uso em campo com telas touch, botões maiores para facilitar uso com luvas, modo offline para áreas sem conectividade.
