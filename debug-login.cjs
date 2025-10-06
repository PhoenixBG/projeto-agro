const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Conectar ao MongoDB
mongoose.connect('mongodb://localhost:27017/agro-system')
  .then(() => console.log('Conectado ao MongoDB'))
  .catch(err => console.error('Erro ao conectar:', err));

// Schema do usuário
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  isActive: Boolean,
  lastLogin: Date
}, {
  timestamps: true
});

// Método para comparar senha
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

async function debugLogin() {
  try {
    const email = 'admin@agro.com';
    const password = 'admin123';
    
    console.log('=== DEBUG LOGIN ===');
    console.log('Email:', email);
    console.log('Password:', password);
    
    // Simular o processo de login do controller
    console.log('\n1. Buscando usuário...');
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log('✅ Usuário encontrado:');
    console.log('   Nome:', user.name);
    console.log('   Email:', user.email);
    console.log('   Role:', user.role);
    console.log('   IsActive:', user.isActive);
    
    console.log('\n2. Verificando se conta está ativa...');
    if (!user.isActive) {
      console.log('❌ Conta desativada!');
      return;
    }
    console.log('✅ Conta ativa');
    
    console.log('\n3. Verificando senha...');
    const isPasswordValid = await user.comparePassword(password);
    console.log('   Resultado:', isPasswordValid);
    
    if (!isPasswordValid) {
      console.log('❌ Senha inválida!');
      return;
    }
    
    console.log('✅ Login seria bem-sucedido!');
    
    // Testar também com diferentes variações
    console.log('\n=== TESTANDO VARIAÇÕES ===');
    const variations = [
      'admin123',
      'Admin123',
      'ADMIN123',
      '123456'
    ];
    
    for (const testPassword of variations) {
      const result = await user.comparePassword(testPassword);
      console.log(`Senha '${testPassword}': ${result ? '✅' : '❌'}`);
    }
    
  } catch (error) {
    console.error('Erro no debug:', error);
  } finally {
    mongoose.disconnect();
  }
}

debugLogin();