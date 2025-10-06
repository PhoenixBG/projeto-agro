const mongoose = require('mongoose');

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

const activateAdmin = async () => {
  try {
    console.log('🔍 Conectando ao MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
    
    console.log('\n🔧 Ativando usuário admin...');
    const result = await User.updateOne(
      { email: 'admin@sistema.com' },
      { 
        $set: { 
          isActive: true,
          updatedAt: new Date()
        }
      }
    );
    
    if (result.matchedCount === 0) {
      console.log('❌ Usuário admin@sistema.com não encontrado');
    } else if (result.modifiedCount === 0) {
      console.log('ℹ️ Usuário admin@sistema.com já estava ativo');
    } else {
      console.log('✅ Usuário admin@sistema.com ativado com sucesso!');
    }
    
    // Verificar o status atual
    const user = await User.findOne({ email: 'admin@sistema.com' }).select('name email role isActive');
    if (user) {
      console.log('\n📋 Status atual do usuário:');
      console.log(`   👤 Nome: ${user.name}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🎭 Role: ${user.role}`);
      console.log(`   🟢 Ativo: ${user.isActive}`);
    }
    
    await mongoose.disconnect();
    console.log('\n🔌 Desconectado do MongoDB');
    process.exit(0);
    
  } catch (error) {
    console.error('💥 Erro:', error);
    process.exit(1);
  }
};

activateAdmin();