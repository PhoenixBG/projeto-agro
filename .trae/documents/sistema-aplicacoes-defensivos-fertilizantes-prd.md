# Sistema de Controle de Aplicações de Defensivos e Fertilizantes

## 1. Visão Geral do Produto

Sistema integrado para controle e gestão de aplicações de defensivos agrícolas e fertilizantes, permitindo o registro completo de receitas agronômicas, aplicações realizadas e acompanhamento da eficácia dos tratamentos.

O sistema resolve problemas de rastreabilidade, conformidade regulatória e otimização do uso de insumos agrícolas, sendo utilizado por produtores rurais, técnicos agrícolas e engenheiros agrônomos.

Objetivo: Aumentar a eficiência produtiva e garantir conformidade com normas ambientais e de segurança alimentar.

## 2. Funcionalidades Principais

### 2.1 Papéis de Usuário

| Papel | Método de Registro | Permissões Principais |
|-------|-------------------|----------------------|
| Técnico Agrícola | Cadastro com CRT/CREA | Criar receitas, registrar aplicações, gerar relatórios |
| Produtor Rural | Cadastro com CPF/CNPJ | Visualizar receitas, registrar aplicações próprias, consultar histórico |
| Administrador | Convite do sistema | Gerenciar usuários, aprovar receitas, configurar sistema |

### 2.2 Módulos Funcionais

Nosso sistema de aplicações consiste nas seguintes páginas principais:

1. **Dashboard de Aplicações**: visão geral das aplicações, alertas de vencimento, indicadores de consumo.
2. **Cadastro de Produtos**: registro de defensivos e fertilizantes, especificações técnicas, dosagens recomendadas.
3. **Receitas Agronômicas**: criação e aprovação de prescrições técnicas, associação com áreas e culturas.
4. **Registro de Aplicações**: lançamento de aplicações realizadas, condições climáticas, equipamentos utilizados.
5. **Histórico e Relatórios**: consulta de aplicações por período, área ou produto, relatórios de eficácia.
6. **Gestão de Estoque**: controle de entrada e saída de produtos, alertas de reposição.

### 2.3 Detalhes das Páginas

| Nome da Página | Nome do Módulo | Descrição da Funcionalidade |
|----------------|----------------|-----------------------------|
| Dashboard de Aplicações | Painel Principal | Exibir resumo de aplicações recentes, próximas aplicações programadas, alertas de vencimento de produtos, gráficos de consumo mensal |
| Dashboard de Aplicações | Alertas e Notificações | Mostrar avisos de carência, condições climáticas inadequadas, produtos próximos ao vencimento |
| Cadastro de Produtos | Formulário de Produto | Registrar nome comercial, princípio ativo, concentração, fabricante, número de registro no MAPA |
| Cadastro de Produtos | Especificações Técnicas | Definir dosagens por cultura, período de carência, intervalo de segurança, modo de ação |
| Receitas Agronômicas | Criação de Receita | Selecionar cultura, problema fitossanitário, produtos recomendados, dosagens, método de aplicação |
| Receitas Agronômicas | Aprovação Técnica | Validar receitas por responsável técnico, assinar digitalmente, definir validade |
| Registro de Aplicações | Formulário de Aplicação | Registrar data, hora, área aplicada, produto utilizado, dosagem real, condições climáticas |
| Registro de Aplicações | Controle de Equipamentos | Selecionar equipamento utilizado, calibração, vazão, pressão de trabalho |
| Histórico e Relatórios | Consulta de Aplicações | Filtrar por período, área, cultura, produto, técnico responsável |
| Histórico e Relatórios | Relatórios de Eficácia | Gerar relatórios de controle de pragas/doenças, produtividade, custo por hectare |
| Gestão de Estoque | Controle de Entrada | Registrar compras, lotes, validade, fornecedor, nota fiscal |
| Gestão de Estoque | Controle de Saída | Baixar estoque por aplicação, calcular saldo disponível, alertar sobre estoque mínimo |

## 3. Processo Principal

**Fluxo do Técnico Agrícola:**
1. Acessa o sistema e visualiza o dashboard com áreas sob sua responsabilidade
2. Cria receita agronômica baseada na inspeção de campo
3. Define produtos, dosagens e método de aplicação
4. Aprova a receita com assinatura digital
5. Programa as aplicações no calendário

**Fluxo do Produtor Rural:**
1. Recebe notificação de receita aprovada
2. Consulta detalhes da aplicação recomendada
3. Registra a aplicação realizada com dados reais
4. Acompanha o histórico de aplicações da propriedade
5. Gera relatórios para órgãos fiscalizadores

```mermaid
graph TD
    A[Dashboard] --> B[Cadastro de Produtos]
    A --> C[Receitas Agronômicas]
    C --> D[Registro de Aplicações]
    D --> E[Histórico e Relatórios]
    A --> F[Gestão de Estoque]
    F --> B
    B --> C
    E --> A
```

## 4. Design da Interface do Usuário

### 4.1 Estilo de Design

- **Cores Primárias**: Verde #2E7D32 (agricultura), Azul #1976D2 (confiabilidade)
- **Cores Secundárias**: Laranja #FF8F00 (alertas), Cinza #424242 (textos)
- **Estilo de Botões**: Arredondados com sombra sutil, ícones integrados
- **Fonte**: Roboto 14px para textos, 16px para títulos, 12px para labels
- **Layout**: Cards com bordas arredondadas, navegação lateral fixa
- **Ícones**: Material Design com tema agrícola (folhas, gotas, calendário)

### 4.2 Visão Geral do Design das Páginas

| Nome da Página | Nome do Módulo | Elementos da UI |
|----------------|----------------|----------------|
| Dashboard de Aplicações | Painel Principal | Cards com métricas, gráficos de linha para consumo, lista de aplicações recentes com status colorido |
| Cadastro de Produtos | Formulário de Produto | Formulário em duas colunas, upload de imagem do produto, campos obrigatórios destacados em vermelho |
| Receitas Agronômicas | Criação de Receita | Wizard em etapas, seletor de cultura com imagens, tabela de produtos com dosagens |
| Registro de Aplicações | Formulário de Aplicação | Formulário responsivo, seletor de data/hora, mapa da área aplicada, fotos do campo |
| Histórico e Relatórios | Consulta de Aplicações | Filtros laterais, tabela paginada, botões de exportação, gráficos de barras |
| Gestão de Estoque | Controle de Entrada | Formulário com scanner de código de barras, validação de lote, alertas de validade |

### 4.3 Responsividade

Sistema desktop-first com adaptação para tablets e smartphones. Otimizado para uso em campo com interface touch-friendly, botões maiores e formulários simplificados na versão mobile.