# Unificação das Tabelas de Permissões no Sistema Framboesas

## 1. Visão Geral

Este documento apresenta a proposta de unificação das tabelas de permissões do sistema, consolidando a funcionalidade de controle de acesso diretamente no modelo de usuários, eliminando a complexidade das tabelas separadas `Permission` e `UserPermission`.

## 2. Estrutura Atual (3 Tabelas)

### 2.1 Modelo User
```javascript
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  phone: String,
  role: {
    type: String,
    enum: ['Admin', 'Funcionario', 'Supervisor'],
    default: 'Funcionario'
  },
  permissions: {
    type: [String],
    default: []
  },
  isActive: Boolean,
  lastLogin: Date
});
```

### 2.2 Modelo Permission
```javascript
const permissionSchema = new mongoose.Schema({
  name: String,
  description: String,
  module: {
    type: String,
    enum: ['Dashboard', 'Produção', 'Estoque', 'Pedidos', 'Relatórios', 'Usuários', 'Cadastros', 'Permissões']
  },
  action: {
    type: String,
    enum: ['view', 'create', 'edit', 'delete', 'manage', 'export', 'print']
  },
  isActive: Boolean
});
```

### 2.3 Modelo UserPermission
```javascript
const userPermissionSchema = new mongoose.Schema({
  user: { type: ObjectId, ref: 'User' },
  permission: { type: ObjectId, ref: 'Permission' },
  isGranted: Boolean,
  assignedBy: { type: ObjectId, ref: 'User' },
  assignedAt: Date,
  notes: String
});
```

### 2.4 Problemas da Estrutura Atual
- **Complexidade**: Três tabelas para gerenciar permissões
- **Performance**: Múltiplas consultas com JOINs para verificar permissões
- **Manutenção**: Código complexo para gerenciar relacionamentos
- **Escalabilidade**: Crescimento exponencial da tabela UserPermission

## 3. Proposta de Unificação

### 3.1 Novo Modelo User Unificado
```javascript
const userSchema = new mongoose.Schema({
  // Campos básicos do usuário
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome não pode exceder 100 caracteres']
  },
  email: {
    type: String,
    required: [true, 'Email é obrigatório'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Senha é obrigatória'],
    minlength: [6, 'Senha deve ter pelo menos 6 caracteres']
  },
  phone: {
    type: String,
    trim: true,
    maxlength: [20, 'Telefone não pode exceder 20 caracteres'],
    default: ''
  },
  
  // Sistema de permissões unificado
  role: {
    type: String,
    enum: ['Admin', 'Funcionario', 'Supervisor'],
    default: 'Funcionario'
  },
  
  // Permissões específicas por módulo
  permissions: {
    dashboard: {
      view: { type: Boolean, default: false },
      export: { type: Boolean, default: false }
    },
    producao: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false }
    },
    estoque: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    pedidos: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    relatorios: {
      view: { type: Boolean, default: false },
      export: { type: Boolean, default: false },
      print: { type: Boolean, default: false }
    },
    usuarios: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      manage: { type: Boolean, default: false }
    },
    cadastros: {
      view: { type: Boolean, default: false },
      create: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
      delete: { type: Boolean, default: false }
    }
  },
  
  // Auditoria de permissões
  permissionsHistory: [{
    action: {
      type: String,
      enum: ['granted', 'revoked', 'modified']
    },
    module: String,
    permission: String,
    previousValue: Boolean,
    newValue: Boolean,
    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    modifiedAt: {
      type: Date,
      default: Date.now
    },
    notes: String
  }],
  
  // Campos de controle
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  
  // Metadados de auditoria
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});
```

### 3.2 Métodos do Modelo Unificado
```javascript
// Método para verificar permissão específica
userSchema.methods.hasPermission = function(module, action) {
  // Admin tem todas as permissões
  if (this.role === 'Admin') return true;
  
  // Verificar permissão específica
  return this.permissions[module] && this.permissions[module][action] === true;
};

// Método para conceder permissão
userSchema.methods.grantPermission = function(module, action, grantedBy, notes = '') {
  if (!this.permissions[module]) {
    this.permissions[module] = {};
  }
  
  const previousValue = this.permissions[module][action] || false;
  this.permissions[module][action] = true;
  
  // Registrar no histórico
  this.permissionsHistory.push({
    action: 'granted',
    module,
    permission: action,
    previousValue,
    newValue: true,
    modifiedBy: grantedBy,
    notes
  });
  
  this.lastModifiedBy = grantedBy;
  return this.save();
};

// Método para revogar permissão
userSchema.methods.revokePermission = function(module, action, revokedBy, notes = '') {
  if (!this.permissions[module]) return this;
  
  const previousValue = this.permissions[module][action] || false;
  this.permissions[module][action] = false;
  
  // Registrar no histórico
  this.permissionsHistory.push({
    action: 'revoked',
    module,
    permission: action,
    previousValue,
    newValue: false,
    modifiedBy: revokedBy,
    notes
  });
  
  this.lastModifiedBy = revokedBy;
  return this.save();
};

// Método para obter resumo de permissões
userSchema.methods.getPermissionsSummary = function() {
  const summary = {};
  
  Object.keys(this.permissions).forEach(module => {
    summary[module] = [];
    Object.keys(this.permissions[module]).forEach(action => {
      if (this.permissions[module][action]) {
        summary[module].push(action);
      }
    });
  });
  
  return summary;
};

// Método estático para aplicar permissões padrão por role
userSchema.statics.getDefaultPermissions = function(role) {
  const defaults = {
    Admin: {
      // Admin tem todas as permissões por padrão (verificado no hasPermission)
    },
    Supervisor: {
      dashboard: { view: true, export: true },
      producao: { view: true, create: true, edit: true },
      estoque: { view: true, create: true, edit: true },
      pedidos: { view: true, create: true, edit: true },
      relatorios: { view: true, export: true, print: true },
      cadastros: { view: true, create: true, edit: true }
    },
    Funcionario: {
      dashboard: { view: true },
      producao: { view: true, create: true },
      estoque: { view: true },
      pedidos: { view: true },
      cadastros: { view: true }
    }
  };
  
  return defaults[role] || defaults.Funcionario;
};
```

## 4. Vantagens da Unificação

### 4.1 Simplicidade
- **Uma única tabela**: Elimina a complexidade de relacionamentos
- **Código mais limpo**: Menos consultas e JOINs
- **Manutenção facilitada**: Estrutura mais intuitiva

### 4.2 Performance
- **Consultas mais rápidas**: Uma única query para verificar permissões
- **Menos overhead**: Elimina JOINs desnecessários
- **Cache eficiente**: Dados de permissão junto com dados do usuário

### 4.3 Escalabilidade
- **Crescimento linear**: Não há tabela intermediária crescendo exponencialmente
- **Índices otimizados**: Índices diretos nos campos de permissão
- **Memória eficiente**: Menos objetos em memória

### 4.4 Auditoria Mantida
- **Histórico completo**: Array de histórico de mudanças
- **Rastreabilidade**: Quem modificou, quando e por quê
- **Compliance**: Atende requisitos de auditoria

## 5. Plano de Migração

### 5.1 Script de Migração
```javascript
// migration-unify-permissions.js
import mongoose from 'mongoose';
import User from '../models/User.js';
import Permission from '../models/Permission.js';
import UserPermission from '../models/UserPermission.js';

/**
 * Script de migração para unificar permissões no modelo User
 * Migra dados das tabelas Permission e UserPermission para o novo formato
 */
async function migratePermissions() {
  try {
    console.log('🚀 Iniciando migração de permissões...');
    
    // 1. Buscar todos os usuários
    const users = await User.find({});
    console.log(`📊 Encontrados ${users.length} usuários para migrar`);
    
    // 2. Para cada usuário, buscar suas permissões atuais
    for (const user of users) {
      console.log(`👤 Migrando usuário: ${user.name} (${user.email})`);
      
      // Buscar permissões do usuário
      const userPermissions = await UserPermission.find({ 
        user: user._id, 
        isGranted: true 
      }).populate('permission');
      
      // Inicializar estrutura de permissões
      const newPermissions = {
        dashboard: {},
        producao: {},
        estoque: {},
        pedidos: {},
        relatorios: {},
        usuarios: {},
        cadastros: {}
      };
      
      // Inicializar histórico
      const permissionsHistory = [];
      
      // Mapear permissões antigas para nova estrutura
      for (const up of userPermissions) {
        const perm = up.permission;
        if (!perm || !perm.isActive) continue;
        
        const moduleMap = {
          'Dashboard': 'dashboard',
          'Produção': 'producao',
          'Estoque': 'estoque',
          'Pedidos': 'pedidos',
          'Relatórios': 'relatorios',
          'Usuários': 'usuarios',
          'Cadastros': 'cadastros'
        };
        
        const module = moduleMap[perm.module];
        if (module) {
          newPermissions[module][perm.action] = true;
          
          // Adicionar ao histórico
          permissionsHistory.push({
            action: 'granted',
            module,
            permission: perm.action,
            previousValue: false,
            newValue: true,
            modifiedBy: up.assignedBy,
            modifiedAt: up.assignedAt,
            notes: `Migrado do sistema anterior: ${perm.name}`
          });
        }
      }
      
      // Aplicar permissões padrão baseadas no role
      const defaultPermissions = User.getDefaultPermissions(user.role);
      Object.keys(defaultPermissions).forEach(module => {
        Object.keys(defaultPermissions[module]).forEach(action => {
          if (defaultPermissions[module][action] && !newPermissions[module][action]) {
            newPermissions[module][action] = true;
            
            permissionsHistory.push({
              action: 'granted',
              module,
              permission: action,
              previousValue: false,
              newValue: true,
              modifiedBy: user._id, // Sistema
              modifiedAt: new Date(),
              notes: `Permissão padrão aplicada para role ${user.role}`
            });
          }
        });
      });
      
      // Atualizar usuário
      await User.findByIdAndUpdate(user._id, {
        permissions: newPermissions,
        permissionsHistory,
        lastModifiedBy: user._id
      });
      
      console.log(`✅ Usuário ${user.name} migrado com sucesso`);
    }
    
    console.log('🎉 Migração concluída com sucesso!');
    console.log('⚠️  IMPORTANTE: Verifique os dados antes de remover as tabelas antigas');
    
  } catch (error) {
    console.error('❌ Erro durante a migração:', error);
    throw error;
  }
}

// Função para validar migração
async function validateMigration() {
  try {
    console.log('🔍 Validando migração...');
    
    const users = await User.find({});
    let validationErrors = [];
    
    for (const user of users) {
      // Verificar se tem estrutura de permissões
      if (!user.permissions) {
        validationErrors.push(`Usuário ${user.name} não tem estrutura de permissões`);
        continue;
      }
      
      // Verificar se Admin tem acesso total
      if (user.role === 'Admin') {
        console.log(`✅ Admin ${user.name} - acesso total por role`);
      } else {
        // Verificar se tem pelo menos uma permissão
        const hasAnyPermission = Object.keys(user.permissions).some(module => 
          Object.keys(user.permissions[module]).some(action => 
            user.permissions[module][action] === true
          )
        );
        
        if (!hasAnyPermission) {
          validationErrors.push(`Usuário ${user.name} não tem nenhuma permissão ativa`);
        } else {
          console.log(`✅ Usuário ${user.name} - permissões migradas`);
        }
      }
    }
    
    if (validationErrors.length > 0) {
      console.log('❌ Erros de validação encontrados:');
      validationErrors.forEach(error => console.log(`  - ${error}`));
      return false;
    }
    
    console.log('✅ Validação concluída - migração bem-sucedida!');
    return true;
    
  } catch (error) {
    console.error('❌ Erro durante validação:', error);
    return false;
  }
}

// Executar migração
if (import.meta.url === `file://${process.argv[1]}`) {
  mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/framboesas-db')
    .then(async () => {
      await migratePermissions();
      const isValid = await validateMigration();
      
      if (isValid) {
        console.log('\n🎯 Próximos passos:');
        console.log('1. Testar o sistema com as novas permissões');
        console.log('2. Atualizar controllers e middleware');
        console.log('3. Remover modelos Permission e UserPermission');
        console.log('4. Limpar tabelas antigas do banco');
      }
      
      process.exit(0);
    })
    .catch(error => {
      console.error('Erro de conexão:', error);
      process.exit(1);
    });
}

export { migratePermissions, validateMigration };
```

### 5.2 Passos da Migração
1. **Backup do banco**: Criar backup completo antes da migração
2. **Executar script**: Rodar o script de migração em ambiente de teste
3. **Validar dados**: Verificar se todas as permissões foram migradas corretamente
4. **Atualizar código**: Modificar controllers e middleware
5. **Testar sistema**: Validar funcionalidades de autenticação e autorização
6. **Deploy produção**: Aplicar em produção após validação completa
7. **Limpeza**: Remover tabelas antigas após confirmação

## 6. Mudanças nos Controllers

### 6.1 Middleware de Autenticação Atualizado
```javascript
// middleware/auth.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware para verificar permissões específicas
 * Agora usa o sistema unificado de permissões
 */
export const requirePermission = (module, action) => {
  return async (req, res, next) => {
    try {
      // Verificar se usuário está autenticado
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Token de acesso requerido'
        });
      }

      // Verificar token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (!user || !user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Usuário não encontrado ou inativo'
        });
      }

      // Verificar permissão usando método do modelo
      if (!user.hasPermission(module, action)) {
        return res.status(403).json({
          success: false,
          message: `Acesso negado. Permissão necessária: ${module}.${action}`
        });
      }

      // Adicionar usuário ao request
      req.user = user;
      next();
      
    } catch (error) {
      console.error('Erro no middleware de permissão:', error);
      return res.status(401).json({
        success: false,
        message: 'Token inválido'
      });
    }
  };
};

/**
 * Middleware simplificado para verificar apenas autenticação
 */
export const authenticateToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acesso requerido'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não encontrado ou inativo'
      });
    }

    req.user = user;
    next();
    
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido'
    });
  }
};
```

### 6.2 Controller de Usuários Atualizado
```javascript
// controllers/userController.js
import User from '../models/User.js';

/**
 * Atualizar permissões de usuário
 * Usa o novo sistema unificado
 */
export const updateUserPermissions = async (req, res) => {
  try {
    const { id } = req.params;
    const { permissions, notes } = req.body;
    const modifiedBy = req.user._id;

    // Buscar usuário
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    // Verificar se o usuário atual pode modificar permissões
    if (!req.user.hasPermission('usuarios', 'manage')) {
      return res.status(403).json({
        success: false,
        message: 'Sem permissão para gerenciar usuários'
      });
    }

    // Atualizar permissões módulo por módulo
    Object.keys(permissions).forEach(module => {
      Object.keys(permissions[module]).forEach(action => {
        const newValue = permissions[module][action];
        const currentValue = user.permissions[module]?.[action] || false;
        
        if (newValue !== currentValue) {
          if (newValue) {
            user.grantPermission(module, action, modifiedBy, notes);
          } else {
            user.revokePermission(module, action, modifiedBy, notes);
          }
        }
      });
    });

    await user.save();

    res.json({
      success: true,
      message: 'Permissões atualizadas com sucesso',
      data: {
        user: user.toJSON(),
        permissions: user.getPermissionsSummary()
      }
    });

  } catch (error) {
    console.error('Erro ao atualizar permissões:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};

/**
 * Obter histórico de permissões de um usuário
 */
export const getUserPermissionsHistory = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id)
      .populate('permissionsHistory.modifiedBy', 'name email')
      .select('name email permissionsHistory');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    res.json({
      success: true,
      data: {
        user: {
          name: user.name,
          email: user.email
        },
        history: user.permissionsHistory.sort((a, b) => 
          new Date(b.modifiedAt) - new Date(a.modifiedAt)
        )
      }
    });

  } catch (error) {
    console.error('Erro ao buscar histórico:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
};
```

## 7. Estrutura de Permissões Simplificada

### 7.1 Mapeamento de Módulos e Ações
```javascript
// config/permissions.js

/**
 * Configuração centralizada de permissões
 * Define módulos disponíveis e ações possíveis
 */
export const PERMISSION_MODULES = {
  dashboard: {
    name: 'Dashboard',
    description: 'Painel principal do sistema',
    actions: {
      view: 'Visualizar dashboard',
      export: 'Exportar dados do dashboard'
    }
  },
  producao: {
    name: 'Produção',
    description: 'Gestão de produção e colheitas',
    actions: {
      view: 'Visualizar produções',
      create: 'Criar registros de produção',
      edit: 'Editar registros de produção',
      delete: 'Excluir registros de produção'
    }
  },
  estoque: {
    name: 'Estoque',
    description: 'Controle de inventário',
    actions: {
      view: 'Visualizar estoque',
      create: 'Adicionar produtos ao estoque',
      edit: 'Editar informações de estoque',
      delete: 'Remover produtos do estoque',
      manage: 'Gerenciar movimentações de estoque'
    }
  },
  pedidos: {
    name: 'Pedidos',
    description: 'Gestão de pedidos e vendas',
    actions: {
      view: 'Visualizar pedidos',
      create: 'Criar novos pedidos',
      edit: 'Editar pedidos existentes',
      delete: 'Cancelar pedidos',
      manage: 'Gerenciar status dos pedidos'
    }
  },
  relatorios: {
    name: 'Relatórios',
    description: 'Relatórios e análises',
    actions: {
      view: 'Visualizar relatórios',
      export: 'Exportar relatórios',
      print: 'Imprimir relatórios'
    }
  },
  usuarios: {
    name: 'Usuários',
    description: 'Gestão de usuários do sistema',
    actions: {
      view: 'Visualizar usuários',
      create: 'Criar novos usuários',
      edit: 'Editar informações de usuários',
      delete: 'Desativar usuários',
      manage: 'Gerenciar permissões de usuários'
    }
  },
  cadastros: {
    name: 'Cadastros',
    description: 'Cadastros auxiliares (clientes, fornecedores)',
    actions: {
      view: 'Visualizar cadastros',
      create: 'Criar novos cadastros',
      edit: 'Editar cadastros existentes',
      delete: 'Excluir cadastros'
    }
  }
};

/**
 * Permissões padrão por role
 */
export const DEFAULT_PERMISSIONS = {
  Admin: {
    // Admin tem todas as permissões (verificado dinamicamente)
    description: 'Acesso total ao sistema'
  },
  Supervisor: {
    dashboard: { view: true, export: true },
    producao: { view: true, create: true, edit: true },
    estoque: { view: true, create: true, edit: true, manage: true },
    pedidos: { view: true, create: true, edit: true, manage: true },
    relatorios: { view: true, export: true, print: true },
    usuarios: { view: true },
    cadastros: { view: true, create: true, edit: true }
  },
  Funcionario: {
    dashboard: { view: true },
    producao: { view: true, create: true },
    estoque: { view: true },
    pedidos: { view: true, create: true },
    relatorios: { view: true },
    cadastros: { view: true }
  }
};

/**
 * Função para validar se uma permissão existe
 */
export function isValidPermission(module, action) {
  return PERMISSION_MODULES[module] && 
         PERMISSION_MODULES[module].actions[action];
}

/**
 * Função para obter todas as permissões disponíveis
 */
export function getAllPermissions() {
  const permissions = [];
  
  Object.keys(PERMISSION_MODULES).forEach(module => {
    Object.keys(PERMISSION_MODULES[module].actions).forEach(action => {
      permissions.push({
        module,
        action,
        name: `${module}.${action}`,
        description: PERMISSION_MODULES[module].actions[action],
        moduleDescription: PERMISSION_MODULES[module].description
      });
    });
  });
  
  return permissions;
}
```

## 8. Cronograma de Implementação

### Fase 1: Preparação (1-2 dias)
- [ ] Backup completo do banco de dados
- [ ] Criação do ambiente de teste
- [ ] Desenvolvimento do script de migração
- [ ] Testes do script em ambiente isolado

### Fase 2: Migração (1 dia)
- [ ] Execução da migração em ambiente de teste
- [ ] Validação dos dados migrados
- [ ] Testes de funcionalidade
- [ ] Correções se necessário

### Fase 3: Atualização do Código (2-3 dias)
- [ ] Atualização do modelo User
- [ ] Modificação dos controllers
- [ ] Atualização do middleware de autenticação
- [ ] Ajustes no frontend para nova estrutura

### Fase 4: Testes (2 dias)
- [ ] Testes unitários dos novos métodos
- [ ] Testes de integração
- [ ] Testes de performance
- [ ] Validação de segurança

### Fase 5: Deploy (1 dia)
- [ ] Deploy em ambiente de produção
- [ ] Monitoramento pós-deploy
- [ ] Limpeza das tabelas antigas
- [ ] Documentação final

## 9. Considerações de Segurança

### 9.1 Validações
- **Entrada de dados**: Validar todas as permissões antes de salvar
- **Autorização**: Verificar se usuário pode modificar permissões
- **Auditoria**: Manter log completo de todas as mudanças

### 9.2 Backup e Recuperação
- **Backup automático**: Antes de qualquer migração
- **Rollback**: Plano para reverter mudanças se necessário
- **Monitoramento**: Alertas para falhas de autenticação

## 10. Conclusão

A unificação das tabelas de permissões trará benefícios significativos:

- **Simplicidade**: Redução de 3 para 1 tabela
- **Performance**: Consultas mais rápidas e eficientes
- **Manutenibilidade**: Código mais limpo e fácil de manter
- **Escalabilidade**: Melhor performance com crescimento da base de usuários
- **Auditoria**: Histórico completo mantido no próprio usuário

A migração deve ser executada com cuidado, seguindo todas as fases do cronograma e mantendo backups de segurança em todas as etapas.

---

**Documento criado em:** $(date)
**Versão:** 1.0
**Autor:** Sistema de Documentação Técnica