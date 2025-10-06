import mongoose from 'mongoose';
import User from '../models/User.js';

console.log('🚀 Iniciando script de correção de permissões...');

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    console.log('🔌 Tentando conectar ao MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
    console.log('🔍 Banco de dados:', mongoose.connection.name);
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
};

// Função para atualizar permissões do administrador
const updateAdminPermissions = async () => {
  try {
    console.log('🔍 Buscando usuário administrador...');
    // Buscar o usuário administrador
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    
    if (!adminUser) {
      console.log('❌ Usuário administrador não encontrado');
      console.log('📋 Criando usuário administrador...');
      
      // Criar usuário administrador se não existir
      const newAdmin = new User({
        name: 'Administrador',
        email: 'admin@sistema.com',
        password: 'admin123',
        role: 'Admin',
        phone: ''
      });
      
      await newAdmin.save();
      console.log('✅ Usuário administrador criado!');
      return;
    }

    console.log('👤 Usuário encontrado:', adminUser.email);
    console.log('📊 Role atual:', adminUser.role);
    console.log('🔧 Atualizando permissões...');

    // Definir todas as permissões como true para o administrador
    const allPermissions = {
      dashboard: {
        view: true,
        export: true
      },
      producao: {
        view: true,
        create: true,
        edit: true,
        delete: true
      },
      estoque: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      pedidos: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      relatorios: {
        view: true,
        export: true,
        print: true
      },
      usuarios: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      cadastros: {
        view: true,
        create: true,
        edit: true,
        delete: true
      },
      applications: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      receitas: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      fornecedores: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      },
      permissoes: {
        view: true,
        create: true,
        edit: true,
        delete: true,
        manage: true
      }
    };

    // Atualizar as permissões do usuário
    adminUser.permissions = allPermissions;
    adminUser.role = 'Admin';
    
    console.log('💾 Salvando usuário...');
    await adminUser.save();
    
    console.log('✅ Permissões do administrador atualizadas com sucesso!');
    console.log('📋 Total de módulos configurados:', Object.keys(allPermissions).length);
    
    Object.keys(allPermissions).forEach(module => {
      const actions = Object.keys(allPermissions[module]).length;
      console.log(`   📁 ${module}: ${actions} ações`);
    });
    
  } catch (error) {
    console.error('❌ Erro ao atualizar permissões:', error);
  }
};

// Executar o script
const main = async () => {
  try {
    await connectDB();
    await updateAdminPermissions();
    
    console.log('\n🔄 Fechando conexão com o banco de dados...');
    await mongoose.connection.close();
    console.log('✅ Script executado com sucesso!');
  } catch (error) {
    console.error('❌ Erro fatal:', error);
  } finally {
    process.exit(0);
  }
};

// Executar
main();