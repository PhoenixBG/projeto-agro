const mongoose = require('mongoose');

// Conectar ao MongoDB
mongoose.connect('mongodb://localhost:27017/agro_system');

// Schema do usuário
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  isActive: Boolean,
  permissions: Object
});

const User = mongoose.model('User', userSchema);

async function checkUser() {
  try {
    const user = await User.findOne({ email: 'admin@sistema.com' });
    
    if (user) {
      console.log('Usuario encontrado:', !!user);
      console.log('ID:', user._id.toString());
      console.log('Role:', user.role);
      console.log('IsActive:', user.isActive);
      console.log('Email:', user.email);
      
      // Verificar permissões específicas de aplicações
      if (user.permissions && user.permissions.applications) {
        console.log('\n=== PERMISSÕES DE APLICAÇÕES ===');
        console.log('applications.view:', user.permissions.applications.view);
        console.log('applications.create:', user.permissions.applications.create);
        console.log('applications.edit:', user.permissions.applications.edit);
        console.log('applications.delete:', user.permissions.applications.delete);
      } else {
        console.log('\n❌ PROBLEMA: Usuário não possui permissões de aplicações!');
      }
      
      // Gerar token JWT para teste
      const jwt = require('jsonwebtoken');
      const token = jwt.sign(
        { userId: user._id.toString(), email: user.email },
        'framboesas_jwt_secret_key_2024',
        { expiresIn: '24h' }
      );
      console.log('\n=== TOKEN JWT PARA TESTE ===');
      console.log('Token:', token);
    } else {
      console.log('Usuario não encontrado');
    }
  } catch (error) {
    console.error('Erro:', error);
  } finally {
    mongoose.connection.close();
  }
}

checkUser();