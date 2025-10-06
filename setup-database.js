/**
 * Script para configurar dados iniciais no banco de dados MongoDB
 * Cria usuários técnicos e produtos químicos necessários para o sistema
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Conectar ao MongoDB
const MONGODB_URI = 'mongodb://localhost:27017/agro_system';

// Esquemas simplificados para criação dos dados
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'technician', 'farmer'], default: 'farmer' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const chemicalProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['herbicida', 'inseticida', 'fungicida', 'acaricida', 'nematicida', 'bactericida', 'regulador_crescimento', 'fertilizante'], required: true },
  activeIngredient: { type: String, required: true },
  concentration: { type: String, required: true },
  manufacturer: { type: String, required: true },
  registrationNumber: { type: String, required: true },
  toxicityClass: { type: String, enum: ['I', 'II', 'III', 'IV'], required: true },
  environmentalClass: { type: String, enum: ['I', 'II', 'III', 'IV'], required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const ChemicalProduct = mongoose.model('ChemicalProduct', chemicalProductSchema);

async function setupDatabase() {
  try {
    console.log('🔌 Conectando ao MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado ao MongoDB com sucesso!');

    // Criar usuário técnico
    console.log('👤 Criando usuário técnico...');
    const hashedPassword = await bcrypt.hash('tecnico123', 10);
    
    const existingUser = await User.findOne({ email: 'tecnico@sistema.com' });
    let technicianUser;
    
    if (!existingUser) {
      technicianUser = new User({
        name: 'João Silva',
        email: 'tecnico@sistema.com',
        password: hashedPassword,
        role: 'technician',
        isActive: true
      });
      await technicianUser.save();
      console.log('✅ Usuário técnico criado:', technicianUser._id);
    } else {
      technicianUser = existingUser;
      console.log('ℹ️ Usuário técnico já existe:', technicianUser._id);
    }

    // Criar produtos químicos
    console.log('🧪 Criando produtos químicos...');
    
    const products = [
      {
        name: 'Roundup Original',
        type: 'herbicida',
        activeIngredient: 'Glifosato',
        concentration: '480 g/L',
        manufacturer: 'Bayer',
        registrationNumber: '12345-BR',
        toxicityClass: 'III',
        environmentalClass: 'II'
      },
      {
        name: 'Karate Zeon',
        type: 'inseticida',
        activeIngredient: 'Lambda-cialotrina',
        concentration: '50 g/L',
        manufacturer: 'Syngenta',
        registrationNumber: '67890-BR',
        toxicityClass: 'II',
        environmentalClass: 'III'
      },
      {
        name: 'Comet',
        type: 'fungicida',
        activeIngredient: 'Piraclostrobina',
        concentration: '250 g/L',
        manufacturer: 'BASF',
        registrationNumber: '11111-BR',
        toxicityClass: 'III',
        environmentalClass: 'II'
      }
    ];

    const createdProducts = [];
    
    for (const productData of products) {
      const existingProduct = await ChemicalProduct.findOne({ name: productData.name });
      
      if (!existingProduct) {
        const product = new ChemicalProduct(productData);
        await product.save();
        createdProducts.push(product);
        console.log(`✅ Produto criado: ${product.name} (${product._id})`);
      } else {
        createdProducts.push(existingProduct);
        console.log(`ℹ️ Produto já existe: ${existingProduct.name} (${existingProduct._id})`);
      }
    }

    console.log('\n📊 Resumo da configuração:');
    console.log(`👤 Usuário técnico ID: ${technicianUser._id}`);
    console.log('🧪 Produtos químicos:');
    createdProducts.forEach(product => {
      console.log(`   - ${product.name}: ${product._id}`);
    });

    // Contar documentos existentes
    const userCount = await User.countDocuments();
    const productCount = await ChemicalProduct.countDocuments();
    
    console.log('\n📈 Estatísticas do banco:');
    console.log(`👥 Total de usuários: ${userCount}`);
    console.log(`🧪 Total de produtos: ${productCount}`);

    console.log('\n🎉 Configuração do banco de dados concluída com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao configurar banco de dados:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado do MongoDB');
  }
}

// Executar configuração
setupDatabase();