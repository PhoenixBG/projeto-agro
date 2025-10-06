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
  console.log('Comparando senhas:');
  console.log('Senha fornecida:', candidatePassword);
  console.log('Hash no banco:', this.password);
  
  const result = await bcrypt.compare(candidatePassword, this.password);
  console.log('Resultado da comparação:', result);
  return result;
};

const User = mongoose.model('User', userSchema);

async function testAuth() {
  try {
    // Buscar o usuário admin
    const user = await User.findOne({ email: 'admin@agro.com' });
    
    if (!user) {
      console.log('Usuário não encontrado!');
      return;
    }
    
    console.log('Usuário encontrado:');
    console.log('Nome:', user.name);
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('IsActive:', user.isActive);
    console.log('Password Hash:', user.password);
    
    // Testar comparação de senha
    console.log('\n--- Testando senha ---');
    const isValid = await user.comparePassword('admin123');
    console.log('Senha válida:', isValid);
    
    // Testar hash manual
    console.log('\n--- Testando hash manual ---');
    const manualHash = await bcrypt.hash('admin123', 10);
    console.log('Hash manual:', manualHash);
    
    const manualCompare = await bcrypt.compare('admin123', user.password);
    console.log('Comparação manual:', manualCompare);
    
  } catch (error) {
    console.error('Erro no teste:', error);
  } finally {
    mongoose.disconnect();
  }
}

testAuth();