import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './api/models/User.js';
import Permission from './api/models/Permission.js';
import UserPermission from './api/models/UserPermission.js';

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado ao MongoDB:', process.env.MONGODB_URI);
    
    // Verificar se admin já existe
    const adminExists = await User.findOne({ email: 'admin@framboesas.com' });
    
    if (!adminExists) {
      console.log('Criando usuário admin...');
      const hashedPassword = await bcrypt.hash('admin123', 12);
      const adminUser = new User({
        name: 'Administrador',
        email: 'admin@framboesas.com',
        password: hashedPassword,
        role: 'Admin',
        isActive: true,
        profile: {
          phone: '(11) 9999-9999',
          department: 'Administração',
          position: 'Administrador do Sistema'
        }
      });
      
      await adminUser.save();
      console.log('✅ Admin criado com sucesso!');
    } else {
      console.log('Admin já existe:', adminExists.email);
    }
    
    // Verificar permissões
    const permissionCount = await Permission.countDocuments();
    console.log('Total de permissões no banco:', permissionCount);
    
    if (permissionCount === 0) {
      console.log('Criando permissões padrão...');
      
      const defaultPermissions = [
        { module: 'dashboard', action: 'view', name: 'Visualizar Dashboard', description: 'Permite visualizar o dashboard principal' },
        { module: 'users', action: 'view', name: 'Visualizar Usuários', description: 'Permite visualizar lista de usuários' },
        { module: 'users', action: 'create', name: 'Criar Usuários', description: 'Permite criar novos usuários' },
        { module: 'users', action: 'edit', name: 'Editar Usuários', description: 'Permite editar usuários existentes' },
        { module: 'users', action: 'delete', name: 'Excluir Usuários', description: 'Permite excluir usuários' },
        { module: 'products', action: 'view', name: 'Visualizar Produtos', description: 'Permite visualizar lista de produtos' },
        { module: 'products', action: 'create', name: 'Criar Produtos', description: 'Permite criar novos produtos' },
        { module: 'products', action: 'edit', name: 'Editar Produtos', description: 'Permite editar produtos existentes' },
        { module: 'products', action: 'delete', name: 'Excluir Produtos', description: 'Permite excluir produtos' },
        { module: 'clients', action: 'view', name: 'Visualizar Clientes', description: 'Permite visualizar lista de clientes' },
        { module: 'clients', action: 'create', name: 'Criar Clientes', description: 'Permite criar novos clientes' },
        { module: 'clients', action: 'edit', name: 'Editar Clientes', description: 'Permite editar clientes existentes' },
        { module: 'clients', action: 'delete', name: 'Excluir Clientes', description: 'Permite excluir clientes' },
        { module: 'suppliers', action: 'view', name: 'Visualizar Fornecedores', description: 'Permite visualizar lista de fornecedores' },
        { module: 'suppliers', action: 'create', name: 'Criar Fornecedores', description: 'Permite criar novos fornecedores' },
        { module: 'suppliers', action: 'edit', name: 'Editar Fornecedores', description: 'Permite editar fornecedores existentes' },
        { module: 'suppliers', action: 'delete', name: 'Excluir Fornecedores', description: 'Permite excluir fornecedores' },
        { module: 'sales', action: 'view', name: 'Visualizar Vendas', description: 'Permite visualizar lista de vendas' },
        { module: 'sales', action: 'create', name: 'Criar Vendas', description: 'Permite criar novas vendas' },
        { module: 'sales', action: 'edit', name: 'Editar Vendas', description: 'Permite editar vendas existentes' },
        { module: 'sales', action: 'delete', name: 'Excluir Vendas', description: 'Permite excluir vendas' },
        { module: 'reports', action: 'view', name: 'Visualizar Relatórios', description: 'Permite visualizar relatórios' },
        { module: 'permissions', action: 'view', name: 'Visualizar Permissões', description: 'Permite visualizar permissões' },
        { module: 'permissions', action: 'manage', name: 'Gerenciar Permissões', description: 'Permite gerenciar permissões de usuários' }
      ];
      
      for (const permissionData of defaultPermissions) {
        const permission = new Permission({
          ...permissionData,
          isActive: true
        });
        await permission.save();
      }
      
      console.log('✅ Permissões criadas com sucesso!');
    }
    
    // Atribuir todas as permissões ao admin
    const admin = await User.findOne({ email: 'admin@framboesas.com' });
    if (admin) {
      const allPermissions = await Permission.find({ isActive: true });
      console.log('Atribuindo', allPermissions.length, 'permissões ao admin...');
      
      // Remover permissões existentes do admin
      await UserPermission.deleteMany({ user: admin._id });
      
      // Criar novas permissões
      for (const permission of allPermissions) {
        const userPermission = new UserPermission({
          user: admin._id,
          permission: permission._id,
          isGranted: true,
          assignedBy: admin._id,
          assignedAt: new Date()
        });
        await userPermission.save();
      }
      
      console.log('✅ Permissões atribuídas ao admin com sucesso!');
    }
    
    console.log('🎉 Configuração concluída!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Erro:', error);
    process.exit(1);
  }
};

createAdmin();