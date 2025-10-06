import User from '../models/User.js';
import Permission from '../models/Permission.js';
import UserPermission from '../models/UserPermission.js';
import Product from '../models/Product.js';
import Client from '../models/Client.js';
import Supplier from '../models/Supplier.js';

/**
 * Initialize default permissions for the system
 */
const initializePermissions = async () => {
  try {
    console.log('Initializing permissions...');
    
    const permissions = [
      // Dashboard permissions
      { name: 'dashboard.view', description: 'Visualizar dashboard', module: 'Dashboard', action: 'view' },
      
      // Production management permissions
      { name: 'production.view', description: 'Visualizar produção', module: 'Produção', action: 'view' },
      { name: 'production.create', description: 'Criar registros de produção', module: 'Produção', action: 'create' },
      { name: 'production.edit', description: 'Editar registros de produção', module: 'Produção', action: 'edit' },
      { name: 'production.delete', description: 'Excluir registros de produção', module: 'Produção', action: 'delete' },
      
      // Stock management permissions
      { name: 'stock.view', description: 'Visualizar estoque', module: 'Estoque', action: 'view' },
      { name: 'stock.edit', description: 'Editar estoque', module: 'Estoque', action: 'edit' },
      { name: 'stock.manage', description: 'Gerenciar estoque', module: 'Estoque', action: 'manage' },
      
      // Order management permissions
      { name: 'orders.view', description: 'Visualizar pedidos', module: 'Pedidos', action: 'view' },
      { name: 'orders.create', description: 'Criar pedidos', module: 'Pedidos', action: 'create' },
      { name: 'orders.edit', description: 'Editar pedidos', module: 'Pedidos', action: 'edit' },
      { name: 'orders.delete', description: 'Excluir pedidos', module: 'Pedidos', action: 'delete' },
      { name: 'orders.print', description: 'Imprimir pedidos', module: 'Pedidos', action: 'print' },
      
      // Reports permissions
      { name: 'reports.view', description: 'Visualizar relatórios', module: 'Relatórios', action: 'view' },
      { name: 'reports.export', description: 'Exportar relatórios', module: 'Relatórios', action: 'export' },
      { name: 'reports.print', description: 'Imprimir relatórios', module: 'Relatórios', action: 'print' },
      
      // User management permissions
      { name: 'users.view', description: 'Visualizar usuários', module: 'Usuários', action: 'view' },
      { name: 'users.create', description: 'Criar usuários', module: 'Usuários', action: 'create' },
      { name: 'users.edit', description: 'Editar usuários', module: 'Usuários', action: 'edit' },
      { name: 'users.delete', description: 'Excluir usuários', module: 'Usuários', action: 'delete' },
      { name: 'users.manage', description: 'Gerenciar usuários', module: 'Usuários', action: 'manage' },
      
      // Registration management permissions (Clients, Suppliers, Products)
      { name: 'cadastros.view', description: 'Visualizar cadastros', module: 'Cadastros', action: 'view' },
      { name: 'cadastros.create', description: 'Criar cadastros', module: 'Cadastros', action: 'create' },
      { name: 'cadastros.edit', description: 'Editar cadastros', module: 'Cadastros', action: 'edit' },
      { name: 'cadastros.delete', description: 'Excluir cadastros', module: 'Cadastros', action: 'delete' },
      { name: 'cadastros.manage', description: 'Gerenciar cadastros', module: 'Cadastros', action: 'manage' },
      
      // Permission management permissions
      { name: 'permissions.view', description: 'Visualizar permissões', module: 'Permissões', action: 'view' },
      { name: 'permissions.create', description: 'Criar permissões', module: 'Permissões', action: 'create' },
      { name: 'permissions.edit', description: 'Editar permissões', module: 'Permissões', action: 'edit' },
      { name: 'permissions.delete', description: 'Excluir permissões', module: 'Permissões', action: 'delete' },
      { name: 'permissions.manage', description: 'Gerenciar permissões', module: 'Permissões', action: 'manage' },
      
      // Applications management permissions
      { name: 'applications.view', description: 'Visualizar aplicações', module: 'Aplicações', action: 'view' },
      { name: 'applications.create', description: 'Criar aplicações', module: 'Aplicações', action: 'create' },
      { name: 'applications.edit', description: 'Editar aplicações', module: 'Aplicações', action: 'edit' },
      { name: 'applications.delete', description: 'Excluir aplicações', module: 'Aplicações', action: 'delete' },
      { name: 'applications.manage', description: 'Gerenciar aplicações', module: 'Aplicações', action: 'manage' },
      { name: 'applications.approve', description: 'Aprovar receitas agronômicas', module: 'Aplicações', action: 'approve' }
    ];
    
    for (const permissionData of permissions) {
      const existingPermission = await Permission.findOne({ name: permissionData.name });
      if (!existingPermission) {
        await Permission.create(permissionData);
        console.log(`Created permission: ${permissionData.name}`);
      }
    }
    
    console.log('Permissions initialized successfully');
  } catch (error) {
    console.error('Error initializing permissions:', error);
    throw error;
  }
};

/**
 * Initialize default admin user
 */
const initializeAdminUser = async () => {
  try {
    console.log('Initializing admin user...');
    
    const adminEmail = 'admin@sistema.com';
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (!existingAdmin) {
      const adminUser = await User.create({
        name: 'Administrador',
        email: adminEmail,
        password: 'admin123', // Will be hashed by the model
        role: 'Admin',
        isActive: true
      });
      
      console.log('Admin user created successfully');
      console.log(`Email: ${adminEmail}`);
      console.log('Password: admin123');
      
      return adminUser;
    } else {
      console.log('Admin user already exists');
      return existingAdmin;
    }
  } catch (error) {
    console.error('Error initializing admin user:', error);
    throw error;
  }
};

/**
 * Initialize sample products
 */
const initializeSampleProducts = async () => {
  try {
    console.log('Initializing sample products...');
    
    const products = [
      {
        name: 'Framboesa Orgânica Premium',
        description: 'Framboesas orgânicas de alta qualidade, cultivadas sem pesticidas',
        type: 'framboesa',
        category: 'framboesas',
        unit: 'kg',
        stock: 50,
        minStock: 10,
        price: 25.00,
        isActive: true
      },
      {
        name: 'Framboesa Orgânica Standard',
        description: 'Framboesas orgânicas para consumo geral',
        type: 'framboesa',
        category: 'framboesas',
        unit: 'kg',
        stock: 75,
        minStock: 15,
        price: 18.00,
        isActive: true
      },
      {
        name: 'Adubo Orgânico',
        description: 'Adubo orgânico para cultivo de framboesas',
        type: 'insumo',
        category: 'insumos',
        unit: 'saco',
        stock: 20,
        minStock: 5,
        price: 45.00,
        isActive: true
      }
    ];
    
    for (const productData of products) {
      const existingProduct = await Product.findOne({ 
        name: productData.name,
        category: productData.category 
      });
      
      if (!existingProduct) {
        await Product.create(productData);
        console.log(`Created product: ${productData.name}`);
      }
    }
    
    console.log('Sample products initialized successfully');
  } catch (error) {
    console.error('Error initializing sample products:', error);
    throw error;
  }
};

/**
 * Initialize sample clients
 */
const initializeSampleClients = async () => {
  try {
    console.log('Initializing sample clients...');
    
    const clients = [
      {
        name: 'Mercado Orgânico Central',
        email: 'compras@mercadoorganico.com',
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
        notes: 'Cliente preferencial - pagamento à vista'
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
        notes: 'Cliente regular'
      }
    ];
    
    for (const clientData of clients) {
      const existingClient = await Client.findOne({ 
        $or: [
          { email: clientData.email },
          { document: clientData.document }
        ]
      });
      
      if (!existingClient) {
        await Client.create(clientData);
        console.log(`Created client: ${clientData.name}`);
      }
    }
    
    console.log('Sample clients initialized successfully');
  } catch (error) {
    console.error('Error initializing sample clients:', error);
    throw error;
  }
};

/**
 * Initialize sample suppliers
 */
const initializeSampleSuppliers = async () => {
  try {
    console.log('Initializing sample suppliers...');
    
    const suppliers = [
      {
        name: 'Fazenda Orgânica Silva',
        email: 'contato@fazendaorganica.com',
        phone: '(11) 2345-6789',
        document: '98.765.432/0001-10',
        address: {
          street: 'Estrada Rural, Km 15',
          city: 'Ibiúna',
          state: 'SP',
          zipCode: '18150-000',
          country: 'Brasil'
        },
        contact: {
          name: 'Maria Silva',
          phone: '(11) 9876-5432',
          email: 'maria@fazendaorganica.com'
        },
        category: 'Insumos',
        paymentTerms: '30 dias',
        isActive: true,
        notes: 'Fornecedor principal de mudas orgânicas',
        rating: 5
      },
      {
        name: 'Insumos Verdes Ltda',
        email: 'vendas@insumosverdes.com',
        phone: '(11) 3456-7890',
        document: '11.222.333/0001-44',
        address: {
          street: 'Rua dos Insumos, 789',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '04567-890',
          country: 'Brasil'
        },
        contact: {
          name: 'Carlos Santos',
          phone: '(11) 9999-8888',
          email: 'carlos@insumosverdes.com'
        },
        category: 'Insumos',
        paymentTerms: '30 dias',
        isActive: true,
        notes: 'Especializado em produtos orgânicos',
        rating: 4
      }
    ];
    
    for (const supplierData of suppliers) {
      const existingSupplier = await Supplier.findOne({ 
        $or: [
          { email: supplierData.email },
          { document: supplierData.document }
        ]
      });
      
      if (!existingSupplier) {
        await Supplier.create(supplierData);
        console.log(`Created supplier: ${supplierData.name}`);
      }
    }
    
    console.log('Sample suppliers initialized successfully');
  } catch (error) {
    console.error('Error initializing sample suppliers:', error);
    throw error;
  }
};

/**
 * Main seed function
 */
const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');
    
    // Initialize in order of dependencies
    await initializePermissions();
    await initializeAdminUser();
    await initializeSampleProducts();
    await initializeSampleClients();
    await initializeSampleSuppliers();
    
    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
};

export default seedDatabase;
export {
  initializePermissions,
  initializeAdminUser,
  initializeSampleProducts,
  initializeSampleClients,
  initializeSampleSuppliers
};