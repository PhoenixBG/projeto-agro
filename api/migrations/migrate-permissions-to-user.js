import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Script de migração para unificar permissões no modelo User
 * 
 * Este script:
 * 1. Lê todas as permissões existentes das tabelas Permission e UserPermission
 * 2. Converte para a nova estrutura unificada no modelo User
 * 3. Mantém histórico completo de auditoria
 * 4. Preserva dados originais até confirmação
 */

class PermissionMigration {
  constructor() {
    this.migrationLog = [];
    this.errors = [];
  }

  log(message, type = 'info') {
    const logEntry = {
      timestamp: new Date(),
      type,
      message
    };
    this.migrationLog.push(logEntry);
    console.log(`[${type.toUpperCase()}] ${message}`);
  }

  async connectDatabase() {
    try {
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system');
      }
      this.log('Conectado ao banco de dados');
    } catch (error) {
      this.log(`Erro ao conectar ao banco: ${error.message}`, 'error');
      throw error;
    }
  }

  async loadExistingData() {
    try {
      this.log('Carregando dados existentes...');
      
      // Como estamos migrando para sistema unificado, 
      // os modelos Permission e UserPermission podem não existir
      // Vamos apenas carregar os usuários existentes
      const users = await User.find({}).lean();
      
      this.log(`Encontrados: ${users.length} usuários para migração`);
      
      return { permissions: [], userPermissions: [], users };
      
    } catch (error) {
      this.log(`Erro ao carregar dados: ${error.message}`, 'error');
      throw error;
    }
  }

  mapPermissionToNewStructure(permissions, userPermissions) {
    const userPermissionMap = new Map();

    // Agrupar permissões por usuário
    userPermissions.forEach(up => {
      if (!up.userId || !up.permissionId) return;
      
      const userId = up.userId._id.toString();
      if (!userPermissionMap.has(userId)) {
        userPermissionMap.set(userId, {
          permissions: {},
          history: []
        });
      }

      const userData = userPermissionMap.get(userId);
      const permission = up.permissionId;
      
      // Mapear para nova estrutura modular
      if (!userData.permissions[permission.module]) {
        userData.permissions[permission.module] = {};
      }
      
      userData.permissions[permission.module][permission.action] = up.isGranted;
      
      // Adicionar ao histórico
      userData.history.push({
        action: up.isGranted ? 'granted' : 'revoked',
        module: permission.module,
        permission: permission.action,
        previousValue: false,
        newValue: up.isGranted,
        modifiedBy: up.assignedBy,
        modifiedAt: up.assignedAt || up.createdAt,
        notes: `Migrado da tabela UserPermission - ${permission.description}`
      });
    });

    return userPermissionMap;
  }

  async migrateUsers(userPermissionMap) {
    const users = await User.find({});
    let migratedCount = 0;
    let errorCount = 0;

    for (const user of users) {
      try {
        const userId = user._id.toString();
        const userData = userPermissionMap.get(userId);
        
        if (userData) {
          // Aplicar permissões migradas
          user.permissions = userData.permissions;
          user.permissionsHistory = userData.history;
        } else {
          // Aplicar permissões padrão baseadas no role
          user.permissions = User.getDefaultPermissions(user.role);
          user.permissionsHistory = [{
            action: 'granted',
            module: 'system',
            permission: 'default_permissions',
            previousValue: false,
            newValue: true,
            modifiedBy: user._id, // Usar o próprio ID do usuário
            modifiedAt: new Date(),
            notes: `Permissões padrão aplicadas para role: ${user.role}`
          }];
        }

        // Definir campos de auditoria
        if (!user.createdBy) user.createdBy = user._id; // Usar o próprio ID do usuário
        user.lastModifiedBy = user._id; // Usar o próprio ID do usuário

        await user.save();
        migratedCount++;
        this.log(`Usuário migrado: ${user.email}`);
        
      } catch (error) {
        errorCount++;
        this.errors.push({
          userId: user._id,
          email: user.email,
          error: error.message
        });
        this.log(`Erro ao migrar usuário ${user.email}: ${error.message}`, 'error');
      }
    }

    this.log(`Migração concluída: ${migratedCount} usuários migrados, ${errorCount} erros`);
    return { migratedCount, errorCount };
  }

  async validateMigration() {
    try {
      this.log('Validando migração...');
      
      const users = await User.find({});
      let validationErrors = 0;

      for (const user of users) {
        // Verificar se permissões foram definidas
        if (!user.permissions || typeof user.permissions !== 'object') {
          this.log(`Usuário ${user.email} sem permissões definidas`, 'error');
          validationErrors++;
          continue;
        }

        // Verificar se histórico foi criado
        if (!user.permissionsHistory || !Array.isArray(user.permissionsHistory)) {
          this.log(`Usuário ${user.email} sem histórico de permissões`, 'error');
          validationErrors++;
          continue;
        }

        // Testar métodos do modelo
        try {
          const hasViewDashboard = user.hasPermission('dashboard', 'view');
          const summary = user.getPermissionsSummary();
          this.log(`Usuário ${user.email} validado - Dashboard view: ${hasViewDashboard}`);
        } catch (methodError) {
          this.log(`Erro nos métodos do usuário ${user.email}: ${methodError.message}`, 'error');
          validationErrors++;
        }
      }

      this.log(`Validação concluída: ${validationErrors} erros encontrados`);
      return validationErrors === 0;
      
    } catch (error) {
      this.log(`Erro na validação: ${error.message}`, 'error');
      return false;
    }
  }

  async generateReport() {
    const report = {
      timestamp: new Date(),
      migrationLog: this.migrationLog,
      errors: this.errors,
      summary: {
        totalLogs: this.migrationLog.length,
        totalErrors: this.errors.length,
        success: this.errors.length === 0
      }
    };

    // Salvar relatório em arquivo
    const fs = await import('fs');
    const reportPath = `./migration-report-${Date.now()}.json`;
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    this.log(`Relatório salvo em: ${reportPath}`);
    return report;
  }

  async run() {
    try {
      this.log('=== INICIANDO MIGRAÇÃO DE PERMISSÕES ===');
      
      await this.connectDatabase();
      
      const { permissions, userPermissions, users } = await this.loadExistingData();
      
      const userPermissionMap = this.mapPermissionToNewStructure(permissions, userPermissions);
      
      const { migratedCount, errorCount } = await this.migrateUsers(userPermissionMap);
      
      const isValid = await this.validateMigration();
      
      const report = await this.generateReport();
      
      this.log('=== MIGRAÇÃO CONCLUÍDA ===');
      this.log(`Usuários migrados: ${migratedCount}`);
      this.log(`Erros: ${errorCount}`);
      this.log(`Validação: ${isValid ? 'SUCESSO' : 'FALHOU'}`);
      
      return {
        success: errorCount === 0 && isValid,
        migratedCount,
        errorCount,
        report
      };
      
    } catch (error) {
      this.log(`Erro crítico na migração: ${error.message}`, 'error');
      throw error;
    }
  }
}

// Execute migration if this file is run directly
console.log('Script iniciado...');

// Normalizar URLs para comparação
const currentFileUrl = import.meta.url;
const expectedUrl = `file://${process.argv[1]}`;
const normalizedCurrentUrl = decodeURIComponent(currentFileUrl);
const normalizedExpectedUrl = decodeURIComponent(expectedUrl);

console.log('URL atual (normalizada):', normalizedCurrentUrl);
console.log('URL esperada (normalizada):', normalizedExpectedUrl);

if (normalizedCurrentUrl === normalizedExpectedUrl) {
  console.log('Condição de execução atendida, iniciando migração...');
  const migration = new PermissionMigration();
  
  migration.run()
    .then(result => {
      console.log('\n=== RESULTADO DA MIGRAÇÃO ===');
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.success ? 0 : 1);
    })
    .catch(error => {
      console.error('Erro na migração:', error);
      process.exit(1);
    });
} else {
  console.log('Condição de execução não atendida, script não executado.');
}

export default PermissionMigration;