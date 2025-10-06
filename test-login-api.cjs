const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Conectar ao MongoDB
mongoose.connect('mongodb://localhost:27017/agro-system');

// Schema do usuário (copiado do modelo)
const userSchema = new mongoose.Schema({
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
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email inválido']
  },
  password: {
    type: String,
    required: [true, 'Senha é obrigatória'],
    minlength: [6, 'Senha deve ter pelo menos 6 caracteres']
  },
  role: {
    type: String,
    enum: ['Admin', 'Funcionario', 'Supervisor'],
    default: 'Funcionario'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

async function testLogin() {
  try {
    console.log('🔍 Testando login...');
    
    const email = 'admin@agro.com';
    const password = '123456';
    
    // Buscar usuário
    console.log(`📧 Buscando usuário com email: ${email}`);
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      console.log('❌ Usuário não encontrado');
      return;
    }
    
    console.log('✅ Usuário encontrado:');
    console.log(`   Nome: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Ativo: ${user.isActive}`);
    console.log(`   Password hash: ${user.password.substring(0, 20)}...`);
    
    // Verificar se está ativo
    if (!user.isActive) {
      console.log('❌ Usuário não está ativo');
      return;
    }
    
    // Testar senha
    console.log(`\n🔑 Testando senha: ${password}`);
    const isPasswordValid = await user.comparePassword(password);
    
    if (isPasswordValid) {
      console.log('✅ Senha válida! Login deveria funcionar.');
    } else {
      console.log('❌ Senha inválida!');
      
      // Testar hash manual
      console.log('\n🔧 Testando hash manual...');
      const manualHash = await bcrypt.hash(password, 10);
      console.log(`Hash manual: ${manualHash}`);
      
      const manualCompare = await bcrypt.compare(password, user.password);
      console.log(`Comparação manual: ${manualCompare}`);
    }
    
  } catch (error) {
    console.error('❌ Erro no teste:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Conexão fechada.');
  }
}

testLogin();