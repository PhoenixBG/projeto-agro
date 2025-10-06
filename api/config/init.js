import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Permission from '../models/Permission.js';
import UserPermission from '../models/UserPermission.js';
import Product from '../models/Product.js';
import Client from '../models/Client.js';
import Supplier from '../models/Supplier.js';

// Default permissions - usando os nomes exatos das rotas do frontend
const defaultPermissions = [
  // Dashboard permission
  { name: 'dashboard', description: 'Permite acessar o dashboard principal', module: 'Dashboard', action: 'view' },
  
  // Route-based permissions (matching App.tsx requiredPermission values)
  { name: 'production', description: 'Permite acessar página de produção', module: 'Produção', action: 'view' },
  { name: 'inventory', description: 'Permite acessar página de estoque', module: 'Estoque', action: 'view' },
  { name: 'orders', description: 'Permite acessar página de pedidos', module: 'Pedidos', action: 'view' },
  { name: 'reports', description: 'Permite acessar página de relatórios', module: 'Relatórios', action: 'view' },
  { name: 'users', description: 'Permite acessar página de usuários', module: 'Usuários', action: 'view' },
  { name: 'clients', description: 'Permite acessar página de clientes', module: 'Cadastros', action: 'view' },
  { name: 'suppliers', description: 'Permite acessar página de fornecedores', module: 'Cadastros', action: 'view' },
  { name: 'permissions', description: 'Permite acessar página de permissões', module: 'Permissões', action: 'view' },
  
  // Additional detailed permissions
  { name: 'Visualizar Usuários', description: 'Permite visualizar lista de usuários', module: 'Usuários', action: 'view' },
  { name: 'Criar Usuários', description: 'Permite criar novos usuários', module: 'Usuários', action: 'create' },
  { name: 'Editar Usuários', description: 'Permite editar usuários existentes', module: 'Usuários', action: 'edit' },
  { name: 'Excluir Usuários', description: 'Permite excluir usuários', module: 'Usuários', action: 'delete' },
  
  { name: 'Visualizar Produtos', description: 'Permite visualizar lista de produtos', module: 'Estoque', action: 'view' },
  { name: 'Criar Produtos', description: 'Permite criar novos produtos', module: 'Estoque', action: 'create' },
  { name: 'Editar Produtos', description: 'Permite editar produtos existentes', module: 'Estoque', action: 'edit' },
  { name: 'Excluir Produtos', description: 'Permite excluir produtos', module: 'Estoque', action: 'delete' },
  
  { name: 'Visualizar Clientes', description: 'Permite visualizar lista de clientes', module: 'Cadastros', action: 'view' },
  { name: 'Criar Clientes', description: 'Permite criar novos clientes', module: 'Cadastros', action: 'create' },
  { name: 'Editar Clientes', description: 'Permite editar clientes existentes', module: 'Cadastros', action: 'edit' },
  { name: 'Excluir Clientes', description: 'Permite excluir clientes', module: 'Cadastros', action: 'delete' },
  
  { name: 'Visualizar Fornecedores', description: 'Permite visualizar lista de fornecedores', module: 'Cadastros', action: 'view' },
  { name: 'Criar Fornecedores', description: 'Permite criar novos fornecedores', module: 'Cadastros', action: 'create' },
  { name: 'Editar Fornecedores', description: 'Permite editar fornecedores existentes', module: 'Cadastros', action: 'edit' },
  { name: 'Excluir Fornecedores', description: 'Permite excluir fornecedores', module: 'Cadastros', action: 'delete' },
  
  { name: 'Visualizar Produção', description: 'Permite visualizar registros de produção', module: 'Produção', action: 'view' },
  { name: 'Registrar Produção', description: 'Permite registrar nova produção', module: 'Produção', action: 'create' },
  { name: 'Editar Produção', description: 'Permite editar registros de produção', module: 'Produção', action: 'edit' },
  { name: 'Excluir Produção', description: 'Permite excluir registros de produção', module: 'Produção', action: 'delete' },
  
  { name: 'Visualizar Pedidos', description: 'Permite visualizar lista de pedidos', module: 'Pedidos', action: 'view' },
  { name: 'Criar Pedidos', description: 'Permite criar novos pedidos', module: 'Pedidos', action: 'create' },
  { name: 'Editar Pedidos', description: 'Permite editar pedidos existentes', module: 'Pedidos', action: 'edit' },
  { name: 'Cancelar Pedidos', description: 'Permite cancelar pedidos', module: 'Pedidos', action: 'delete' },
  
  { name: 'Visualizar Permissões', description: 'Permite visualizar sistema de permissões', module: 'Permissões', action: 'view' },
  { name: 'Gerenciar Permissões', description: 'Permite criar e editar permissões', module: 'Permissões', action: 'manage' },
  { name: 'Atualizar Permissões', description: 'Permite atualizar permissões existentes', module: 'Permissões', action: 'edit' },
  { name: 'Excluir Permissões', description: 'Permite excluir permissões', module: 'Permissões', action: 'delete' },
  
  { name: 'Visualizar Relatórios', description: 'Permite visualizar relatórios do sistema', module: 'Relatórios', action: 'view' },
  { name: 'Exportar Relatórios', description: 'Permite exportar relatórios', module: 'Relatórios', action: 'export' }
];

// Default products
const defaultProducts = [
  {
    name: 'Framboesa Orgânica Premium',
    type: 'framboesa',
    description: 'Framboesas orgânicas de alta qualidade, cultivadas sem pesticidas',
    unit: 'kg',
    stock: 50,
    minStock: 10,
    price: 45.00,
    cost: 25.00,
    category: 'framboesas',
    isActive: true
  },
  {
    name: 'Framboesa Orgânica Standard',
    type: 'framboesa',
    description: 'Framboesas orgânicas para consumo geral',
    unit: 'kg',
    stock: 100,
    minStock: 20,
    price: 35.00,
    cost: 20.00,
    category: 'framboesas',
    isActive: true
  },
  {
    name: 'Composto Orgânico',
    type: 'insumo',
    description: 'Composto orgânico para fertilização do solo',
    unit: 'kg',
    stock: 200,
    minStock: 50,
    price: 8.00,
    cost: 4.00,
    category: 'insumos',
    isActive: true
  }
];

// Default clients
const defaultClients = [
  {
    name: 'Mercado Orgânico São Paulo',
    email: 'contato@mercadoorganico.com.br',
    phone: '(11) 3456-7890',
    document: '12.345.678/0001-90',
    address: {
      street: 'Rua das Flores, 123',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01234-567',
      country: 'Brasil'
    },
    type: 'Pessoa Jurídica',
    isActive: true,
    notes: 'Cliente premium, compras mensais regulares'
  },
  {
    name: 'João Silva',
    email: 'joao.silva@email.com',
    phone: '(11) 9876-5432',
    document: '123.456.789-01',
    address: {
      street: 'Av. Paulista, 456',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01310-100',
      country: 'Brasil'
    },
    type: 'Pessoa Física',
    isActive: true,
    notes: 'Cliente fidelizado, prefere produtos premium'
  }
];

// Default suppliers
const defaultSuppliers = [
  {
    name: 'Insumos Orgânicos Ltda',
    email: 'vendas@insumosorganicos.com.br',
    phone: '(11) 2345-6789',
    document: '98.765.432/0001-10',
    address: {
      street: 'Rua dos Insumos, 789',
      city: 'Campinas',
      state: 'SP',
      zipCode: '13000-000',
      country: 'Brasil'
    },
    contact: {
      name: 'Maria Santos',
      phone: '(11) 9999-8888',
      email: 'maria@insumosorganicos.com.br'
    },
    category: 'Insumos',
    paymentTerms: '30 dias',
    status: 'ativo',
    rating: 4.5,
    notes: 'Fornecedor confiável de insumos orgânicos'
  }
];

// Initialize default data
const initializeDefaultData = async () => {
  try {
    console.log('🔄 Inicializando dados padrão...');
    
    // Check if admin user already exists
    let adminUser = await User.findOne({ email: 'admin@sistema.com' });
    
    if (!adminUser) {
      console.log('👤 Criando usuário administrador...');
      
      // Create admin user (password will be hashed by the User model middleware)
      adminUser = new User({
        name: 'Administrador',
        email: 'admin@sistema.com',
        password: 'admin123', // Will be hashed by pre('save') middleware
        role: 'Admin',
        isActive: true,
        profile: {
          phone: '(11) 9999-9999',
          department: 'Administração',
          position: 'Administrador do Sistema'
        }
      });
      
      await adminUser.save();
      console.log('✅ Usuário administrador criado com sucesso');
    } else {
      console.log('👤 Usuário administrador já existe:', adminUser._id.toString());
    }
    
    // Initialize permissions
    const permissionCount = await Permission.countDocuments();
    if (permissionCount === 0) {
      console.log('🔐 Criando permissões padrão...');
      
      for (const permissionData of defaultPermissions) {
        const existingPermission = await Permission.findOne({
          module: permissionData.module,
          action: permissionData.action
        });
        
        if (!existingPermission) {
          const permission = new Permission(permissionData);
          await permission.save();
        }
      }
      
      console.log('✅ Permissões padrão criadas com sucesso');
      
      // Assign all permissions to admin user
      if (adminUser) {
        const allPermissions = await Permission.find({ isActive: true });
        const existingPermissions = await UserPermission.find({ user: adminUser._id, isGranted: true });
        
        if (existingPermissions.length === 0) {
          console.log('🔐 Atribuindo permissões ao administrador...');
          const permissionIds = allPermissions.map(p => p._id);
          
          // Assign all permissions to admin user using grantPermission method
          for (const permissionId of permissionIds) {
            await UserPermission.grantPermission(adminUser._id, permissionId, adminUser._id, 'Permissão inicial do administrador');
          }
          console.log('✅ Permissões atribuídas ao administrador');
        } else {
          console.log('🔐 Administrador já possui', existingPermissions.length, 'permissões');
        }
      }
    }
    
    // Initialize products
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log('📦 Criando produtos padrão...');
      
      for (const productData of defaultProducts) {
        const product = new Product(productData);
        await product.save();
      }
      
      console.log('✅ Produtos padrão criados com sucesso');
    }
    
    // Initialize clients
    const clientCount = await Client.countDocuments();
    if (clientCount === 0) {
      console.log('👥 Criando clientes padrão...');
      
      for (const clientData of defaultClients) {
        const client = new Client(clientData);
        await client.save();
      }
      
      console.log('✅ Clientes padrão criados com sucesso');
    }
    
    // Initialize suppliers
    const supplierCount = await Supplier.countDocuments();
    if (supplierCount === 0) {
      console.log('🏭 Criando fornecedores padrão...');
      
      for (const supplierData of defaultSuppliers) {
        const supplier = new Supplier(supplierData);
        await supplier.save();
      }
      
      console.log('✅ Fornecedores padrão criados com sucesso');
    }
    
    console.log('🎉 Inicialização de dados padrão concluída!');
    
  } catch (error) {
    console.error('❌ Erro na inicialização de dados padrão:', error);
  }
};

// Wait for MongoDB connection before initializing
mongoose.connection.once('open', () => {
  // Add a small delay to ensure all models are loaded
  setTimeout(() => {
    initializeDefaultData();
  }, 1000);
});

export default initializeDefaultData;