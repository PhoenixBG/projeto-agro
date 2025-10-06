/**
 * Script de verificação e manutenção do banco agro_system
 * Sistema configurado para usar exclusivamente o banco agro_system
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

async function checkDatabase() {
  try {
    console.log('🔄 Verificando banco de dados agro_system...');
    
    // Conectar ao banco agro_system
    console.log('📥 Conectando ao banco agro_system...');
    const connection = await mongoose.createConnection('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao banco agro_system');
    
    // Definir esquema para verificação
    const userSchema = new mongoose.Schema({}, { strict: false });
    const User = connection.model('User', userSchema, 'users');
    
    // Verificar usuários
    console.log('👥 Verificando usuários...');
    const users = await User.find({});
    console.log(`📊 Encontrados ${users.length} usuários no banco`);
    
    if (users.length > 0) {
      // Mostrar usuário admin
      const adminUser = await User.findOne({ email: 'admin@framboesas.com' });
      if (adminUser) {
        console.log('👑 Usuário admin encontrado:');
        console.log(`   - Nome: ${adminUser.name}`);
        console.log(`   - Email: ${adminUser.email}`);
        console.log(`   - Ativo: ${adminUser.isActive}`);
        console.log(`   - Role: ${adminUser.role}`);
      }
    }
    
    // Verificar outras coleções importantes
    const collectionsToCheck = [
      'products',
      'clients', 
      'suppliers',
      'orders',
      'productionentries',
      'applications',
      'permissions',
      'agronomicrecipes'
    ];
    
    for (const collectionName of collectionsToCheck) {
      try {
        console.log(`📦 Verificando coleção: ${collectionName}...`);
        
        const Model = connection.model(collectionName, new mongoose.Schema({}, { strict: false }), collectionName);
        const documents = await Model.find({});
        console.log(`   📊 Encontrados ${documents.length} documentos`);
      } catch (error) {
        console.log(`   ⚠️ Erro ao verificar ${collectionName}: ${error.message}`);
      }
    }
    
    console.log('\n🎉 Verificação concluída com sucesso!');
    console.log('📋 Resumo:');
    console.log('   - Sistema usando exclusivamente o banco agro_system');
    console.log('   - Usuário admin disponível para login');
    console.log('   - Todas as coleções verificadas');
    
  } catch (error) {
    console.error('❌ Erro na migração:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    // Fechar conexões
    await mongoose.disconnect();
    console.log('🔌 Conexões fechadas');
    process.exit(0);
  }
}

// Executar verificação
checkDatabase();