import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

// Esquemas simplificados para criar receitas de teste
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: String
});

const chemicalProductSchema = new mongoose.Schema({
  name: String,
  type: String,
  activeIngredient: String,
  concentration: String,
  unit: String,
  isActive: Boolean
});

const agronomicRecipeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  targetPest: { type: String, required: true },
  crop: { type: String, required: true },
  applicationMethod: { type: String, required: true },
  growthStage: { type: String, required: true },
  products: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'ChemicalProduct', required: true },
    dosage: { type: Number, required: true },
    unit: { type: String, required: true }
  }],
  technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pendente_aprovacao', 'aprovada', 'rejeitada'], default: 'pendente_aprovacao' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const ChemicalProduct = mongoose.model('ChemicalProduct', chemicalProductSchema);
const AgronomicRecipe = mongoose.model('AgronomicRecipe', agronomicRecipeSchema);

async function createTestRecipes() {
  try {
    // Conectar ao MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agro_system';
    await mongoose.connect(mongoURI);
    console.log('✅ Conectado ao MongoDB (agro_system)');

    // Buscar usuário técnico existente
    let technician = await User.findOne({ role: 'Técnico' });
    if (!technician) {
      // Criar usuário técnico se não existir
      technician = new User({
        name: 'Dr. João Técnico',
        email: 'tecnico@agro.com',
        role: 'Técnico'
      });
      await technician.save();
      console.log('✅ Usuário técnico criado:', technician._id);
    } else {
      console.log('✅ Usuário técnico encontrado:', technician._id);
    }

    // Buscar produtos químicos existentes
    let products = await ChemicalProduct.find({ isActive: true }).limit(3);
    
    if (products.length === 0) {
      // Criar produtos químicos se não existirem
      const testProducts = [
        {
          name: 'Herbicida Glifosato',
          type: 'herbicida',
          activeIngredient: 'Glifosato',
          concentration: '48%',
          unit: 'L',
          isActive: true
        },
        {
          name: 'Inseticida Deltametrina',
          type: 'inseticida', 
          activeIngredient: 'Deltametrina',
          concentration: '2.5%',
          unit: 'L',
          isActive: true
        },
        {
          name: 'Fungicida Tebuconazol',
          type: 'fungicida',
          activeIngredient: 'Tebuconazol',
          concentration: '20%',
          unit: 'L',
          isActive: true
        }
      ];
      
      products = await ChemicalProduct.insertMany(testProducts);
      console.log('✅ Produtos químicos criados:', products.length);
    } else {
      console.log('✅ Produtos químicos encontrados:', products.length);
    }

    // Verificar se já existem receitas
    const existingRecipes = await AgronomicRecipe.countDocuments();
    console.log(`📋 Receitas existentes: ${existingRecipes}`);

    // Criar receitas de teste
    const testRecipes = [
      {
        name: 'Controle de Pragas em Milho',
        targetPest: 'Lagarta-do-cartucho',
        crop: 'Milho',
        applicationMethod: 'Pulverização foliar',
        growthStage: 'V6-V8',
        products: [{
          product: products[1]._id, // Inseticida
          dosage: 0.5,
          unit: 'L/ha'
        }],
        technician: technician._id,
        status: 'pendente_aprovacao'
      },
      {
        name: 'Controle de Ervas Daninhas em Soja',
        targetPest: 'Ervas daninhas de folha larga',
        crop: 'Soja',
        applicationMethod: 'Pulverização dirigida',
        growthStage: 'V2-V4',
        products: [{
          product: products[0]._id, // Herbicida
          dosage: 2.0,
          unit: 'L/ha'
        }],
        technician: technician._id,
        status: 'pendente_aprovacao'
      },
      {
        name: 'Prevenção de Doenças Fúngicas em Tomate',
        targetPest: 'Requeima',
        crop: 'Tomate',
        applicationMethod: 'Pulverização preventiva',
        growthStage: 'Floração',
        products: [{
          product: products[2]._id, // Fungicida
          dosage: 1.0,
          unit: 'L/ha'
        }],
        technician: technician._id,
        status: 'pendente_aprovacao'
      }
    ];

    // Inserir receitas apenas se não existirem muitas
    if (existingRecipes < 5) {
      const createdRecipes = await AgronomicRecipe.insertMany(testRecipes);
      console.log(`✅ ${createdRecipes.length} receitas de teste criadas com sucesso!`);
      
      // Listar receitas criadas
      createdRecipes.forEach((recipe, index) => {
        console.log(`   ${index + 1}. ${recipe.name} - Status: ${recipe.status}`);
      });
    } else {
      console.log('⚠️ Já existem receitas suficientes no banco');
    }

    // Verificar total de receitas pendentes
    const pendingRecipes = await AgronomicRecipe.countDocuments({ status: 'pendente_aprovacao' });
    console.log(`📋 Total de receitas pendentes: ${pendingRecipes}`);

    console.log('\n🎉 Processo concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao criar receitas de teste:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado do MongoDB');
  }
}

// Executar o script
createTestRecipes();