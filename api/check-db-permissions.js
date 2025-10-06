/**
 * Script para verificar diretamente as permissões no banco de dados
 * Verifica se as permissões de applications estão salvas corretamente
 */

import mongoose from 'mongoose';
import User from './models/User.js';

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
};

const checkPermissions = async () => {
  try {
    console.log('🔍 Verificando permissões no banco de dados...');
    
    // Buscar o usuário administrador (por role)
    const admin = await User.findOne({ role: 'Admin' });
    
    // Se não encontrar por role, buscar todos os usuários para debug
    if (!admin) {
      console.log('🔍 Buscando todos os usuários para debug...');
      const allUsers = await User.find({}, 'name email role');
      console.log('👥 Usuários encontrados:', allUsers.length);
      allUsers.forEach(user => {
        console.log(`   - ${user.name} (${user.email}) - Role: ${user.role}`);
      });
      return;
    }
    
    if (!admin) {
      console.log('❌ Usuário administrador não encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', admin.name);
    console.log('📧 Email:', admin.email);
    console.log('🔑 Role:', admin.role);
    
    console.log('\n📋 Estrutura completa de permissões:');
    console.log(JSON.stringify(admin.permissions, null, 2));
    
    // Verificar especificamente as permissões de applications
    if (admin.permissions && admin.permissions.applications) {
      console.log('\n✅ Permissões de applications encontradas:');
      console.log('   - view:', admin.permissions.applications.view);
      console.log('   - create:', admin.permissions.applications.create);
      console.log('   - edit:', admin.permissions.applications.edit);
      console.log('   - delete:', admin.permissions.applications.delete);
    } else {
      console.log('\n❌ Permissões de applications NÃO encontradas');
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar permissões:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Conexão com MongoDB fechada');
  }
};

// Executar verificação
const main = async () => {
  await connectDB();
  await checkPermissions();
};

main();