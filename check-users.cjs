const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Definir o schema do User diretamente
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Admin', 'Gerente', 'Funcionario'], default: 'Funcionario' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

const checkUsers = async () => {
  try {
    console.log('🔍 Conectando ao MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
    
    console.log('\n📋 Verificando usuários no banco de dados...');
    const users = await User.find({}).select('name email role isActive createdAt');
    
    if (users.length === 0) {
      console.log('❌ Nenhum usuário encontrado no banco de dados');
      
      // Criar usuário admin padrão
      console.log('\n🔧 Criando usuário admin padrão...');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const adminUser = new User({
        name: 'Administrador',
        email: 'admin@admin.com',
        password: hashedPassword,
        role: 'Admin',
        isActive: true
      });
      
      await adminUser.save();
      console.log('✅ Usuário admin criado com sucesso!');
      console.log('📧 Email: admin@admin.com');
      console.log('🔑 Senha: admin123');
    } else {
      console.log(`✅ Encontrados ${users.length} usuários:`);
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. ${user.name}`);
        console.log(`   📧 Email: ${user.email}`);
        console.log(`   👤 Role: ${user.role}`);
        console.log(`   🟢 Ativo: ${user.isActive}`);
        console.log(`   📅 Criado: ${user.createdAt}`);
      });
    }
    
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do MongoDB');
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Erro:', error);
    process.exit(1);
  }
};

checkUsers();