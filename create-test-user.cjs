const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Conectar ao MongoDB
mongoose.connect('mongodb://localhost:27017/agro-system')
  .then(() => console.log('Conectado ao MongoDB'))
  .catch(err => console.error('Erro ao conectar:', err));

// Schema do usuário (copiado do modelo)
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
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

// Hash da senha antes de salvar
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const User = mongoose.model('User', userSchema);

async function createTestUsers() {
  try {
    // Limpar usuários existentes
    await User.deleteMany({});
    console.log('Usuários existentes removidos');
    
    // Criar usuários de teste com roles corretos
    const testUsers = [
      {
        name: 'Administrador',
        email: 'admin@agro.com',
        password: 'admin123',
        role: 'Admin',
        isActive: true
      },
      {
        name: 'João Silva',
        email: 'joao@agro.com',
        password: '123456',
        role: 'Supervisor',
        isActive: true
      },
      {
        name: 'Maria Santos',
        email: 'maria@agro.com',
        password: '123456',
        role: 'Funcionario',
        isActive: true
      },
      {
        name: 'Pedro Costa',
        email: 'pedro@agro.com',
        password: '123456',
        role: 'Funcionario',
        isActive: false
      }
    ];
    
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`Usuário criado: ${user.name} (${user.email}) - Role: ${user.role}`);
    }
    
    console.log('\nTodos os usuários de teste foram criados com sucesso!');
    
    // Listar usuários criados
    const users = await User.find({}, { password: 0 });
    console.log('\nUsuários no banco:');
    console.log(JSON.stringify(users, null, 2));
    
  } catch (error) {
    console.error('Erro ao criar usuários:', error);
  } finally {
    mongoose.disconnect();
  }
}

createTestUsers();