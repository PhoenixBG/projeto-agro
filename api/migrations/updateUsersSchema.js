import mongoose from 'mongoose';
import User from '../models/User.js';

/**
 * Migration script to update existing users with new fields
 * Adds phone and permissions fields to existing user documents
 * Sets default permissions based on user role
 */

const rolePermissions = {
  Admin: [
    'dashboard.view', 'production.view', 'production.create', 'production.edit', 'production.delete',
    'inventory.view', 'inventory.create', 'inventory.edit', 'inventory.delete',
    'orders.view', 'orders.create', 'orders.edit', 'orders.delete',
    'reports.view', 'users.view', 'users.create', 'users.edit', 'users.delete',
    'permissions.manage'
  ],
  Supervisor: [
    'dashboard.view', 'production.view', 'production.create', 'production.edit',
    'inventory.view', 'inventory.create', 'inventory.edit',
    'orders.view', 'orders.create', 'orders.edit',
    'reports.view', 'users.view'
  ],
  Funcionario: [
    'dashboard.view', 'production.view', 'production.create',
    'inventory.view', 'orders.view', 'orders.create'
  ]
};

export const updateUsersSchema = async () => {
  try {
    console.log('🔄 Iniciando migração de usuários...');
    
    // Find all users that don't have the new fields
    const usersToUpdate = await User.find({
      $or: [
        { phone: { $exists: false } },
        { permissions: { $exists: false } }
      ]
    });
    
    console.log(`📊 Encontrados ${usersToUpdate.length} usuários para atualizar`);
    
    for (const user of usersToUpdate) {
      const updates = {};
      
      // Add phone field if it doesn't exist
      if (!user.phone) {
        updates.phone = '';
      }
      
      // Add permissions based on role if they don't exist
      if (!user.permissions || user.permissions.length === 0) {
        updates.permissions = rolePermissions[user.role] || rolePermissions.Funcionario;
      }
      
      // Update the user
      await User.findByIdAndUpdate(user._id, updates);
      console.log(`✅ Usuário ${user.name} (${user.email}) atualizado`);
    }
    
    console.log('🎉 Migração concluída com sucesso!');
    return { success: true, updated: usersToUpdate.length };
    
  } catch (error) {
    console.error('❌ Erro na migração:', error);
    return { success: false, error: error.message };
  }
};

// Run migration if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system';
  console.log(`🔗 Conectando ao MongoDB: ${mongoURI}`);
  
  try {
    // Connect to MongoDB
    await mongoose.connect(mongoURI);
    console.log('✅ Conectado ao MongoDB');
    
    // Run migration
    const result = await updateUsersSchema();
    console.log('📊 Resultado da migração:', result);
    
    // Close connection
    await mongoose.connection.close();
    console.log('🔌 Conexão fechada');
    
    process.exit(result.success ? 0 : 1);
  } catch (error) {
    console.error('❌ Erro na execução:', error);
    process.exit(1);
  }
}