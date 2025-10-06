# Sistema de Gestão de Produção de Framboesas Orgânicas

## 1. Visão Geral do Produto

Sistema completo de gestão para produção agrícola de framboesas orgânicas, permitindo controle de produção, estoque, pedidos e relatórios.

O sistema resolve problemas de controle manual de produção, oferecendo rastreabilidade completa desde o plantio até a venda, sendo utilizado por produtores rurais, funcionários e administradores.

Objetivo: Digitalizar e otimizar o processo produtivo, aumentando a eficiência operacional e garantindo a qualidade dos produtos orgânicos.

## 2. Funcionalidades Principais

### 2.1 Perfis de Usuário

| Perfil | Método de Cadastro | Permissões Principais |
|--------|-------------------|----------------------|
| Administrador | Cadastro direto no sistema | Acesso completo: gerenciar usuários, visualizar todos os relatórios, configurar sistema |
| Funcionário | Cadastrado pelo administrador | Lançar produção, visualizar próprios dados, consultar estoque |
| Supervisor | Promovido pelo administrador | Visualizar relatórios gerais, gerenciar produção de equipe, aprovar pedidos |

### 2.2 Módulos Funcionais

Nosso sistema de gestão de framboesas orgânicas consiste nas seguintes páginas principais:

1. **Dashboard Principal**: visão geral da produção, indicadores de estoque, gráficos de performance
2. **Lançamento de Produção**: registro de colheita por funcionário, área de plantio, qualidade
3. **Gestão de Estoque**: controle de produtos, níveis de estoque, alertas de reposição
4. **Pedidos e Vendas**: criação de pedidos, gestão de clientes, impressão de documentos
5. **Relatórios**: histórico de produção, análises por período, performance por funcionário
6. **Cadastros**: gestão de usuários, clientes, fornecedores e produtos
7. **Login/Autenticação**: acesso seguro com diferentes níveis de permissão
8. **Gestão de Permissões**: cadastro centralizado de permissões, ativação/desativação de acessos por módulo

### 2.3 Detalhes das Páginas

| Nome da Página | Módulo | Descrição da Funcionalidade |
|----------------|--------|-----------------------------|
| Dashboard Principal | Visão Geral | Exibir totais de produção diária/mensal, gráficos de performance, alertas de estoque baixo, resumo de pedidos pendentes |
| Lançamento de Produção | Registro de Colheita | Cadastrar nova produção com funcionário responsável, área de plantio, quantidade colhida, classificação de qualidade, tipo de produção |
| Gestão de Estoque | Controle de Produtos | Visualizar níveis atuais, histórico de movimentação, cadastrar novos produtos, definir unidades de medida, alertas automáticos |
| Pedidos e Vendas | Gestão Comercial | Criar novos pedidos, selecionar cliente, adicionar itens, calcular totais, atualizar status, descontar automaticamente do estoque |
| Relatórios | Análises | Filtrar produção por data/funcionário/área, exportar dados, gráficos comparativos, relatórios de performance |
| Cadastros | Administração | Gerenciar usuários (CRUD), clientes, fornecedores, definir permissões, configurar perfis de acesso |
| Login/Registro | Autenticação | Autenticar usuários via email/senha, recuperação de senha, controle de sessão com JWT |
| Gestão de Permissões | Controle de Acesso | Cadastrar novas permissões, organizar por módulos, ativar/desativar acessos globalmente, atribuir permissões específicas por usuário |

### 2.4 Sistema de Permissões Detalhado

**Módulos de Permissões:**

| Módulo | Permissões Disponíveis | Descrição |
|--------|------------------------|----------|
| Dashboard | view_dashboard, view_analytics | Visualizar painel principal e métricas analíticas |
| Produção | add_production, edit_production, delete_production, view_production_history | Gerenciar lançamentos de produção e histórico |
| Estoque | view_inventory, manage_products, adjust_stock, view_stock_alerts | Controlar produtos e níveis de estoque |
| Pedidos | create_orders, edit_orders, delete_orders, view_orders, print_orders | Gerenciar pedidos de vendas |
| Relatórios | view_reports, export_data, view_employee_stats, view_financial_reports | Acessar relatórios e exportar dados |
| Usuários | manage_users, view_users, assign_permissions, manage_roles | Administrar usuários e suas permissões |
| Cadastros | manage_clients, manage_suppliers, view_contacts | Gerenciar clientes e fornecedores |
| Permissões | manage_permissions, create_permissions, activate_permissions | Controlar sistema de permissões (apenas Admin) |

**Hierarquia de Permissões:**
- **Admin**: Acesso total a todas as permissões
- **Supervisor**: Permissões de visualização + gestão de produção e pedidos
- **Funcionário**: Permissões básicas de lançamento de produção e consulta

**Funcionalidades do Sistema de Permissões:**
- Cadastro de novas permissões personalizadas
- Ativação/desativação global de permissões
- Atribuição individual por usuário (sobrescreve role padrão)
- Organização visual por módulos com checkboxes
- Herança de permissões do role + permissões específicas
- Log de alterações de permissões para auditoria

## 3. Fluxo Principal de Processos

**Fluxo do Administrador:**
1. Login no sistema → Dashboard Principal
2. Configurar permissões do sistema → Definir acessos por módulo
3. Cadastrar funcionários e atribuir permissões específicas
4. Configurar produtos e áreas de plantio
5. Monitorar produção geral e aprovar pedidos

**Fluxo do Funcionário:**
1. Login no sistema → Dashboard Pessoal
2. Registrar produção diária na área designada
3. Consultar histórico próprio e níveis de estoque
4. Visualizar metas e performance individual

**Fluxo de Vendas:**
1. Cliente solicita pedido → Criar novo pedido
2. Selecionar produtos e quantidades → Verificar estoque
3. Confirmar pedido → Descontar automaticamente do estoque
4. Gerar documento para impressão e assinatura

```mermaid
graph TD
    A[Login] --> B[Dashboard Principal]
    B --> C[Lançamento de Produção]
    B --> D[Gestão de Estoque]
    B --> E[Pedidos e Vendas]
    B --> F[Relatórios]
    B --> G[Cadastros]
    B --> H[Gestão de Permissões]
    
    C --> I[Registrar Colheita]
    I --> J[Atualizar Estoque]
    
    H --> K[Configurar Permissões]
    K --> L[Atribuir a Usuários]
    
    E --> M[Criar Pedido]
    M --> N[Selecionar Cliente]
    N --> O[Adicionar Produtos]
    O --> P[Confirmar e Imprimir]
    P --> Q[Descontar Estoque]
    
    F --> R[Filtrar por Data]
    F --> S[Relatório por Funcionário]
    F --> T[Análise de Performance]
```

## 4. Design da Interface do Usuário

### 4.1 Estilo de Design

- **Cores Primárias**: Verde orgânico (#2E7D32), branco (#FFFFFF)
- **Cores Secundárias**: Verde claro (#4CAF50), cinza (#757575)
- **Estilo de Botões**: Arredondados com sombra sutil, efeito hover
- **Tipografia**: Roboto 16px para texto, 24px para títulos
- **Layout**: Design responsivo baseado em cards, navegação superior fixa
- **Ícones**: Material Design Icons, estilo minimalista e intuitivo

### 4.2 Visão Geral do Design das Páginas

| Nome da Página | Módulo | Elementos da Interface |
|----------------|--------|------------------------|
| Dashboard Principal | Visão Geral | Cards com métricas, gráficos interativos, tabela de últimas atividades, cores verde/branco, layout em grid responsivo |
| Lançamento de Produção | Formulário | Formulário em etapas, campos obrigatórios destacados, botões de ação verde, validação em tempo real |
| Gestão de Estoque | Tabela de Dados | Tabela paginada, filtros laterais, indicadores visuais de estoque baixo (vermelho), botões de ação por linha |
| Pedidos e Vendas | Processo Comercial | Wizard de criação, seletor de cliente com busca, carrinho de produtos, botão de impressão destacado |
| Relatórios | Visualização | Filtros de data no topo, gráficos Chart.js, tabelas exportáveis, cores contrastantes para melhor leitura |
| Cadastros | Administração | Abas para diferentes entidades, formulários modais, confirmações de ação, ícones intuitivos |

### 4.3 Responsividade

Sistema desktop-first com adaptação completa para tablets e smartphones, incluindo otimização para toque em dispositivos móveis e reorganização de layout em telas menores.