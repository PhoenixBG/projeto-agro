import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Carrega variáveis de ambiente
dotenv.config({ path: './api/.env' });

// Schema do usuário (técnico)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: String
});

// Schema do produto químico
const chemicalProductSchema = new mongoose.Schema({
  name: String,
  activeIngredient: String,
  concentration: String,
  manufacturer: String,
  registrationNumber: String,
  isActive: { type: Boolean, default: true }
});

// Schema do produto na receita
const recipeProductSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'ChemicalProduct' },
  dosage: { type: Number, required: true },
  unit: {
    type: String,
    enum: ['ml/ha', 'l/ha', 'g/ha', 'kg/ha', 'ml/100l', 'g/100l'],
    required: true
  }
});

// Schema da receita agronômica
const agronomicRecipeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  targetPest: { type: String, required: true },
  crop: { type: String, required: true },
  growthStage: {
    type: String,
    enum: ['plantio', 'desenvolvimento', 'floração', 'frutificação', 'colheita', 'pós-colheita'],
    required: true
  },
  applicationMethod: {
    type: String,
    enum: ['pulverização', 'irrigação', 'solo', 'foliar', 'tratamento_sementes'],
    required: true
  },
  products: [recipeProductSchema],
  technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: ['rascunho', 'pendente_aprovacao', 'aprovada', 'rejeitada', 'inativa'],
    default: 'rascunho'
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const ChemicalProduct = mongoose.model('ChemicalProduct', chemicalProductSchema);
const AgronomicRecipe = mongoose.model('AgronomicRecipe', agronomicRecipeSchema);

async function insertTestData() {
  try {
    // Conecta ao MongoDB
    console.log('Conectando ao MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system');
    console.log('Conectado ao MongoDB!');

    // Cria ou busca um técnico
    let technician = await User.findOne({ email: 'tecnico@test.com' });
    if (!technician) {
      technician = new User({
        name: 'João Silva',
        email: 'tecnico@test.com',
        role: 'technician'
      });
      await technician.save();
      console.log('Técnico criado:', technician.name);
    }

    // Cria ou busca produtos químicos
    let product1 = await ChemicalProduct.findOne({ name: 'Fungicida A' });
    if (!product1) {
      product1 = new ChemicalProduct({
        name: 'Fungicida A',
        activeIngredient: 'Tebuconazol',
        concentration: '250 g/L',
        manufacturer: 'Fabricante A',
        registrationNumber: 'REG001'
      });
      await product1.save();
      console.log('Produto 1 criado:', product1.name);
    }

    let product2 = await ChemicalProduct.findOne({ name: 'Inseticida B' });
    if (!product2) {
      product2 = new ChemicalProduct({
        name: 'Inseticida B',
        activeIngredient: 'Imidacloprido',
        concentration: '200 g/L',
        manufacturer: 'Fabricante B',
        registrationNumber: 'REG002'
      });
      await product2.save();
      console.log('Produto 2 criado:', product2.name);
    }

    // Verifica quantas receitas já existem
    const existingRecipes = await AgronomicRecipe.countDocuments();
    console.log(`Receitas existentes: ${existingRecipes}`);

    // Cria receitas de teste com status 'pendente_aprovacao'
    const testRecipes = [
      {
        name: 'Controle de Oídio em Framboesa',
        description: 'Receita para controle preventivo de oídio',
        targetPest: 'Oídio',
        crop: 'framboesa',
        growthStage: 'floração',
        applicationMethod: 'pulverização',
        products: [{
          product: product1._id,
          dosage: 1.5,
          unit: 'l/ha'
        }],
        technician: technician._id,
        status: 'pendente_aprovacao'
      },
      {
        name: 'Controle de Pulgão em Morango',
        description: 'Receita para controle de pulgões',
        targetPest: 'Pulgão',
        crop: 'morango',
        growthStage: 'desenvolvimento',
        applicationMethod: 'foliar',
        products: [{
          product: product2._id,
          dosage: 500,
          unit: 'ml/ha'
        }],
        technician: technician._id,
        status: 'pendente_aprovacao'
      },
      {
        name: 'Tratamento Preventivo Mirtilo',
        description: 'Receita preventiva para múltiplas pragas',
        targetPest: 'Múltiplas pragas',
        crop: 'mirtilo',
        growthStage: 'frutificação',
        applicationMethod: 'pulverização',
        products: [
          {
            product: product1._id,
            dosage: 1.0,
            unit: 'l/ha'
          },
          {
            product: product2._id,
            dosage: 300,
            unit: 'ml/ha'
          }
        ],
        technician: technician._id,
        status: 'pendente_aprovacao'
      }
    ];

    // Insere as receitas
    for (const recipeData of testRecipes) {
      const existingRecipe = await AgronomicRecipe.findOne({ name: recipeData.name });
      if (!existingRecipe) {
        const recipe = new AgronomicRecipe(recipeData);
        await recipe.save();
        console.log(`Receita criada: ${recipe.name}`);
      } else {
        console.log(`Receita já existe: ${recipeData.name}`);
      }
    }

    // Verifica o total de receitas após inserção
    const totalRecipes = await AgronomicRecipe.countDocuments();
    const pendingRecipes = await AgronomicRecipe.countDocuments({ status: 'pendente_aprovacao' });
    
    console.log(`\nTotal de receitas: ${totalRecipes}`);
    console.log(`Receitas pendentes: ${pendingRecipes}`);

    console.log('\nDados de teste inseridos com sucesso!');
    
  } catch (error) {
    console.error('Erro ao inserir dados de teste:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Conexão com MongoDB fechada.');
  }
}

// Executa o script
insertTestData();