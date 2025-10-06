import mongoose from 'mongoose';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Check admin user credentials and create if needed
 */
const checkAdminUser = async () => {
  try {
    console.log('👤 Verificando usuário administrador...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro-system');
    console.log('✅ Conectado ao MongoDB');
    
    // Find all users
    const users = await User.find({}).select('name email role isActive');
    console.log(`📊 Total de usuários no banco: ${users.length}`);
    
    if (users.length === 0) {
      console.log('⚠️ Nenhum usuário encontrado. Criando usuário administrador...');
      
      // Create admin user
      const hashedPassword = await bcrypt.hash('admin123', 12);
      const adminUser = await User.create({
        name: 'Administrador',
        email: 'admin@sistema.com',
        password: hashedPassword,
        role: 'Admin',
        isActive: true
      });
      
      console.log('✅ Usuário administrador criado:');
      console.log(`📧 Email: ${adminUser.email}`);
      console.log(`🔑 Senha: admin123`);
      console.log(`👑 Role: ${adminUser.role}`);
    } else {
      console.log('📋 Usuários encontrados:');
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.name} (${user.email}) - ${user.role} - ${user.isActive ? 'Ativo' : 'Inativo'}`);
      });
      
      // Check if admin exists
      const adminUser = users.find(u => u.role === 'Admin' && u.isActive);
      
      if (adminUser) {
        console.log('\n✅ Usuário administrador ativo encontrado:');
        console.log(`📧 Email: ${adminUser.email}`);
        console.log(`👑 Role: ${adminUser.role}`);
        
        // Test password verification
        const fullAdminUser = await User.findById(adminUser._id);
        const testPasswords = ['admin123', 'Admin123', '123456', 'password'];
        
        console.log('\n🔍 Testando senhas comuns...');
        for (const testPassword of testPasswords) {
          const isValid = await bcrypt.compare(testPassword, fullAdminUser.password);
          if (isValid) {
            console.log(`✅ Senha correta encontrada: ${testPassword}`);
            break;
          } else {
            console.log(`❌ Senha incorreta: ${testPassword}`);
          }
        }
      } else {
        console.log('⚠️ Nenhum usuário administrador ativo encontrado');
        
        // Check if there's an inactive admin
        const inactiveAdmin = users.find(u => u.role === 'Admin');
        if (inactiveAdmin) {
          console.log('🔄 Ativando usuário administrador existente...');
          await User.findByIdAndUpdate(inactiveAdmin._id, { isActive: true });
          console.log('✅ Usuário administrador ativado');
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar usuário administrador:', error);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('🔌 Conexão com MongoDB fechada');
    process.exit(0);
  }
};

// Run the check
checkAdminUser();