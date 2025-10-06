import User from './api/models/User.js';
import mongoose from 'mongoose';

async function testUser() {
  try {
    await mongoose.connect('mongodb://localhost:27017/raspberry-farm');
    
    const user = await User.findOne({ email: 'admin@test.com' });
    console.log('Usuário encontrado:', user ? { 
      email: user.email, 
      hasPassword: !!user.password,
      role: user.role 
    } : 'Não encontrado');
    
    if (user) {
      const isValid = await user.comparePassword('123456');
      console.log('Senha válida:', isValid);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Erro:', error);
    process.exit(1);
  }
}

testUser();