/**
 * Script para criar receitas de teste com status 'pendente_aprovacao'
 * Conecta diretamente ao MongoDB e insere dados de teste
 */
import mongoose from 'mongoose';

// Conectar ao MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/agro_system');
    console.log('✅ Conectado ao banco agro_system');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error);
    process.exit(1);
  }
};

// Schema simplificado para receitas agronômicas
const agronomicRecipeSchema = new mongoose.Schema({
  name: String,
  description: String,
  targetPest: String,
  crop: String,
  growthStage: String,
  applicationMethod: String,
  products: [{
    product: String,
    dosage: Number,
    unit: String,
    applicationOrder: Number,
    notes: String
  }],
  waterVolume: Number,
  applicationInterval: Number,
  maxApplications: Number,
  carencyPeriod: Number,
  safetyInstructions: String,
  applicationInstructions: String,
  technician: String,
  status: String,
  isActive: Boolean,
  version: Number,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const AgronomicRecipe = mongoose.model('AgronomicRecipe', agronomicRecipeSchema, 'agronomicrecipes');

// Criar receitas de teste
const createTestRecipes = async () => {
  try {
    // Limpar receitas existentes com status pendente_aprovacao
    await AgronomicRecipe.deleteMany({ status: 'pendente_aprovacao' });
    console.log('🧹 Receitas pendentes anteriores removidas');

    const testRecipes = [
      {
        name: "Receita Teste Fungicida - Tomate",
        description: "Receita para controle de míldio em tomate",
        targetPest: "Míldio",
        crop: "Tomate",
        growthStage: "desenvolvimento",
        applicationMethod: "pulverização",
        products: [{
          product: "Fungicida Sistêmico",
          dosage: 100,
          unit: "ml/ha",
          applicationOrder: 1,
          notes: "Aplicar pela manhã"
        }],
        waterVolume: 200,
        applicationInterval: 7,
        maxApplications: 3,
        carencyPeriod: 14,
        safetyInstructions: "Usar EPI completo",
        applicationInstructions: "Aplicar com vento calmo",
        technician: "Técnico Teste",
        status: "pendente_aprovacao",
        isActive: true,
        version: 1
      },
      {
        name: "Receita Teste Inseticida - Milho",
        description: "Receita para controle de lagarta do cartucho em milho",
        targetPest: "Lagarta do cartucho",
        crop: "Milho",
        growthStage: "desenvolvimento",
        applicationMethod: "pulverização",
        products: [{
          product: "Inseticida Biológico",
          dosage: 150,
          unit: "ml/ha",
          applicationOrder: 1,
          notes: "Aplicar no final da tarde"
        }],
        waterVolume: 150,
        applicationInterval: 10,
        maxApplications: 2,
        carencyPeriod: 21,
        safetyInstructions: "Usar máscara e luvas",
        applicationInstructions: "Aplicar com temperatura amena",
        technician: "Técnico Teste",
        status: "pendente_aprovacao",
        isActive: true,
        version: 1
      },
      {
        name: "Receita Teste Herbicida - Soja",
        description: "Receita para controle de ervas daninhas em soja",
        targetPest: "Ervas daninhas",
        crop: "Soja",
        growthStage: "plantio",
        applicationMethod: "pulverização",
        products: [{
          product: "Herbicida Seletivo",
          dosage: 2,
          unit: "l/ha",
          applicationOrder: 1,
          notes: "Aplicar em pré-emergência"
        }],
        waterVolume: 100,
        applicationInterval: 0,
        maxApplications: 1,
        carencyPeriod: 30,
        safetyInstructions: "Evitar deriva",
        applicationInstructions: "Aplicar com solo úmido",
        technician: "Técnico Teste",
        status: "pendente_aprovacao",
        isActive: true,
        version: 1
      }
    ];

    // Inserir receitas de teste
    const result = await AgronomicRecipe.insertMany(testRecipes);
    console.log(`✅ ${result.length} receitas de teste criadas com sucesso!`);
    
    // Verificar se foram criadas
    const count = await AgronomicRecipe.countDocuments({ status: 'pendente_aprovacao' });
    console.log(`📊 Total de receitas pendentes no banco: ${count}`);
    
  } catch (error) {
    console.error('❌ Erro ao criar receitas de teste:', error);
  }
};

// Executar script
const main = async () => {
  await connectDB();
  await createTestRecipes();
  await mongoose.connection.close();
  console.log('🔌 Conexão com MongoDB fechada');
  process.exit(0);
};

main();