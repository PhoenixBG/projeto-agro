/**
 * Script para criar receitas de teste no banco de dados agro_system
 * Garante que todos os campos obrigatórios sejam preenchidos corretamente
 */

import mongoose from 'mongoose';

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao MongoDB');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
};

// Schema para usuários (técnicos)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: String,
  isActive: { type: Boolean, default: true }
});

// Schema para produtos químicos
const chemicalProductSchema = new mongoose.Schema({
  name: String,
  activeIngredient: String,
  concentration: String,
  type: String,
  isActive: { type: Boolean, default: true }
});

// Schema para receitas agronômicas
const agronomicRecipeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  targetPest: { type: String, required: true },
  crop: { type: String, required: true },
  growthStage: {
    type: String,
    required: true,
    enum: ['germinacao', 'crescimento_vegetativo', 'floracao', 'frutificacao', 'colheita', 'pos_colheita']
  },
  applicationMethod: {
    type: String,
    required: true,
    enum: ['pulverizacao_foliar', 'aplicacao_solo', 'fertirrigacao', 'tratamento_sementes', 'fumigacao']
  },
  products: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'ChemicalProduct', required: true },
    dosage: { type: Number, required: true },
    unit: {
      type: String,
      required: true,
      enum: ['ml/ha', 'l/ha', 'g/ha', 'kg/ha', 'ml/100l', 'g/100l']
    }
  }],
  technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['rascunho', 'pendente_aprovacao', 'aprovada', 'rejeitada', 'inativa'],
    default: 'pendente_aprovacao'
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Modelos
const User = mongoose.model('User', userSchema);
const ChemicalProduct = mongoose.model('ChemicalProduct', chemicalProductSchema);
const AgronomicRecipe = mongoose.model('AgronomicRecipe', agronomicRecipeSchema);

// Função principal
const createTestData = async () => {
  try {
    console.log('🔄 Iniciando criação de dados de teste...');

    // 1. Criar ou buscar usuário técnico
    let technician = await User.findOne({ email: 'tecnico@agro.com' });
    if (!technician) {
      technician = await User.create({
        name: 'João Silva',
        email: 'tecnico@agro.com',
        role: 'tecnico',
        isActive: true
      });
      console.log('✅ Técnico criado:', technician.name);
    } else {
      console.log('✅ Técnico encontrado:', technician.name);
    }

    // 2. Criar ou buscar produtos químicos
    const productsData = [
      {
        name: 'Fungicida Copper',
        activeIngredient: 'Oxicloreto de Cobre',
        concentration: '50%',
        type: 'fungicida'
      },
      {
        name: 'Inseticida Lambda',
        activeIngredient: 'Lambda-cialotrina',
        concentration: '25g/L',
        type: 'inseticida'
      },
      {
        name: 'Acaricida Abamectina',
        activeIngredient: 'Abamectina',
        concentration: '18g/L',
        type: 'acaricida'
      }
    ];

    const products = [];
    for (const productData of productsData) {
      let product = await ChemicalProduct.findOne({ name: productData.name });
      if (!product) {
        product = await ChemicalProduct.create(productData);
        console.log('✅ Produto criado:', product.name);
      } else {
        console.log('✅ Produto encontrado:', product.name);
      }
      products.push(product);
    }

    // 3. Criar receitas agronômicas de teste
    const recipesData = [
      {
        name: 'Controle de Antracnose em Framboesa',
        description: 'Receita para controle preventivo de antracnose durante a floração',
        targetPest: 'Antracnose (Colletotrichum spp.)',
        crop: 'framboesa',
        growthStage: 'floracao',
        applicationMethod: 'pulverizacao_foliar',
        products: [{
          product: products[0]._id, // Fungicida Copper
          dosage: 2.5,
          unit: 'kg/ha'
        }],
        technician: technician._id,
        status: 'pendente_aprovacao'
      },
      {
        name: 'Controle de Pulgões em Framboesa',
        description: 'Receita para controle de pulgões durante o crescimento vegetativo',
        targetPest: 'Pulgões (Aphis spp.)',
        crop: 'framboesa',
        growthStage: 'crescimento_vegetativo',
        applicationMethod: 'pulverizacao_foliar',
        products: [{
          product: products[1]._id, // Inseticida Lambda
          dosage: 200,
          unit: 'ml/ha'
        }],
        technician: technician._id,
        status: 'pendente_aprovacao'
      },
      {
        name: 'Controle de Ácaros em Framboesa',
        description: 'Receita para controle de ácaros durante a frutificação',
        targetPest: 'Ácaro-rajado (Tetranychus urticae)',
        crop: 'framboesa',
        growthStage: 'frutificacao',
        applicationMethod: 'pulverizacao_foliar',
        products: [{
          product: products[2]._id, // Acaricida Abamectina
          dosage: 1.5,
          unit: 'l/ha'
        }],
        technician: technician._id,
        status: 'pendente_aprovacao'
      }
    ];

    // Limpar receitas existentes (opcional)
    await AgronomicRecipe.deleteMany({});
    console.log('🗑️ Receitas antigas removidas');

    // Criar novas receitas
    for (const recipeData of recipesData) {
      const recipe = await AgronomicRecipe.create(recipeData);
      console.log('✅ Receita criada:', recipe.name);
    }

    // 4. Verificar receitas criadas
    const totalRecipes = await AgronomicRecipe.countDocuments();
    const pendingRecipes = await AgronomicRecipe.countDocuments({ status: 'pendente_aprovacao' });
    
    console.log('\n📊 Resumo:');
    console.log(`Total de receitas: ${totalRecipes}`);
    console.log(`Receitas pendentes: ${pendingRecipes}`);

    // Listar receitas criadas
    const recipes = await AgronomicRecipe.find()
      .populate('technician', 'name')
      .populate('products.product', 'name');
    
    console.log('\n📋 Receitas criadas:');
    recipes.forEach((recipe, index) => {
      console.log(`${index + 1}. ${recipe.name} - Status: ${recipe.status}`);
    });

  } catch (error) {
    console.error('❌ Erro ao criar dados de teste:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Conexão com MongoDB fechada');
  }
};

// Executar script
connectDB().then(() => {
  createTestData();
});