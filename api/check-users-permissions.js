import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Script para verificar a estrutura de permissões dos usuários
 * Conecta ao banco agro_system e exibe informações detalhadas
 */
async function checkUsersPermissions() {
  try {
    // Conectar ao MongoDB
    console.log('Conectando ao MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado ao banco de dados:', process.env.MONGODB_URI);

    // Buscar todos os usuários
    const users = await User.find({}).select('name email role permissions active createdAt');
    
    console.log('\n=== USUÁRIOS ENCONTRADOS ===');
    console.log(`Total de usuários: ${users.length}\n`);

    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name || 'Sem nome'}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Ativo: ${user.active}`);
      console.log(`   Criado em: ${user.createdAt}`);
      
      // Verificar estrutura de permissões
      if (user.permissions) {
        console.log(`   Tipo de permissões: ${typeof user.permissions}`);
        
        if (Array.isArray(user.permissions)) {
          console.log(`   Permissões (array): ${user.permissions.length} itens`);
          console.log(`   Conteúdo: ${JSON.stringify(user.permissions)}`);
        } else if (typeof user.permissions === 'object') {
          console.log(`   Permissões (objeto):`);
          Object.keys(user.permissions).forEach(module => {
            console.log(`     ${module}: ${JSON.stringify(user.permissions[module])}`);
          });
        }
      } else {
        console.log(`   Permissões: undefined/null`);
      }
      
      console.log('   ---');
    });

    // Fechar conexão
    await mongoose.connection.close();
    console.log('\nConexão fechada.');
    
  } catch (error) {
    console.error('Erro:', error.message);
    process.exit(1);
  }
}

// Executar o script
checkUsersPermissions();