const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Conectar ao MongoDB
mongoose.connect('mongodb://localhost:27017/agro_system', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Schema do usuário (técnico)
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'tecnico', 'cliente'], default: 'tecnico' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Schema do produto químico
const chemicalProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  activeIngredient: { type: String, required: true },
  concentration: { type: String, required: true },
  type: { type: String, enum: ['inseticida', 'fungicida', 'herbicida', 'acaricida', 'nematicida'], required: true },
  manufacturer: { type: String, required: true },
  registrationNumber: { type: String, required: true },
  cost: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  unit: { type: String, enum: ['ml', 'l', 'g', 'kg'], required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Schema do produto na receita
const recipeProductSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'ChemicalProduct', required: true },
  dosage: { type: Number, required: true, min: 0 },
  unit: { type: String, enum: ['ml/ha', 'l/ha', 'g/ha', 'kg/ha', 'ml/100l', 'g/100l'], required: true },
  applicationOrder: { type: Number, default: 1, min: 1 },
  notes: { type: String, trim: true, maxlength: 500 }
}, { _id: false });

// Schema da receita agronômica
const agronomicRecipeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500 },
  targetPest: { type: String, required: true, trim: true, maxlength: 200 },
  crop: { type: String, required: true, trim: true, maxlength: 100 },
  growthStage: { type: String, enum: ['plantio', 'desenvolvimento', 'floração', 'frutificação', 'colheita', 'pós-colheita'], required: true },
  applicationMethod: { type: String, enum: ['pulverização', 'irrigação', 'solo', 'foliar', 'tratamento_sementes'], required: true },
  products: [recipeProductSchema],
  waterVolume: { type: Number, required: true, min: 0 },
  applicationInterval: { type: Number, min: 1 },
  maxApplications: { type: Number, min: 1, default: 1 },
  carencyPeriod: { type: Number, min: 0, default: 0 },
  technician: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvalDate: { type: Date },
  status: { type: String, enum: ['rascunho', 'pendente_aprovacao', 'aprovada', 'rejeitada', 'inativa'], default: 'rascunho' },
  rejectionReason: { type: String, trim: true, maxlength: 500 },
  isActive: { type: Boolean, default: true },
  version: { type: Number, default: 1, min: 1 },
  notes: { type: String, trim: true, maxlength: 1000 }
}, { timestamps: true });

// Modelos
const User = mongoose.model('User', userSchema);
const ChemicalProduct = mongoose.model('ChemicalProduct', chemicalProductSchema);
const AgronomicRecipe = mongoose.model('AgronomicRecipe', agronomicRecipeSchema);

async function createTestData() {
  try {
    console.log('🔄 Iniciando criação de dados de teste...');

    // 1. Criar ou buscar técnico
    let technician = await User.findOne({ email: 'tecnico@agro.com' });
    if (!technician) {
      const hashedPassword = await bcrypt.hash('123456', 10);
      technician = await User.create({
        name: 'João Silva',
        email: 'tecnico@agro.com',
        password: hashedPassword,
        role: 'tecnico'
      });
      console.log('✅ Técnico criado:', technician.name);
    } else {
      console.log('✅ Técnico encontrado:', technician.name);
    }

    // 2. Criar ou buscar produtos químicos
    const productsData = [
      {
        name: 'Roundup Original',
        activeIngredient: 'Glifosato',
        concentration: '480 g/L',
        type: 'herbicida',
        manufacturer: 'Bayer',
        registrationNumber: 'MAPA-12345',
        cost: 45.50,
        stock: 100,
        unit: 'l'
      },
      {
        name: 'Karate Zeon',
        activeIngredient: 'Lambda-cialotrina',
        concentration: '50 g/L',
        type: 'inseticida',
        manufacturer: 'Syngenta',
        registrationNumber: 'MAPA-67890',
        cost: 85.00,
        stock: 50,
        unit: 'l'
      },
      {
        name: 'Nativo',
        activeIngredient: 'Tebuconazol + Trifloxistrobina',
        concentration: '200 + 100 g/L',
        type: 'fungicida',
        manufacturer: 'Bayer',
        registrationNumber: 'MAPA-11111',
        cost: 120.00,
        stock: 30,
        unit: 'l'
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
        name: 'Controle de Lagarta na Soja',
        description: 'Receita para controle de lagarta-da-soja em estágio de desenvolvimento',
        targetPest: 'Lagarta-da-soja (Anticarsia gemmatalis)',
        crop: 'Soja',
        growthStage: 'desenvolvimento',
        applicationMethod: 'pulverização',
        products: [
          {
            product: products[1]._id, // Karate Zeon
            dosage: 300,
            unit: 'ml/ha',
            applicationOrder: 1,
            notes: 'Aplicar preferencialmente no final da tarde'
          }
        ],
        waterVolume: 200,
        applicationInterval: 15,
        maxApplications: 2,
        carencyPeriod: 21,
        technician: technician._id,
        status: 'pendente_aprovacao',
        notes: 'Monitorar nível de infestação antes da aplicação'
      },
      {
        name: 'Dessecação Pré-Plantio Milho',
        description: 'Receita para dessecação de plantas daninhas antes do plantio do milho',
        targetPest: 'Plantas daninhas diversas',
        crop: 'Milho',
        growthStage: 'plantio',
        applicationMethod: 'pulverização',
        products: [
          {
            product: products[0]._id, // Roundup
            dosage: 3,
            unit: 'l/ha',
            applicationOrder: 1,
            notes: 'Aplicar com plantas daninhas em pleno desenvolvimento'
          }
        ],
        waterVolume: 150,
        applicationInterval: null,
        maxApplications: 1,
        carencyPeriod: 0,
        technician: technician._id,
        status: 'pendente_aprovacao',
        notes: 'Aguardar 7 dias após aplicação para plantio'
      },
      {
        name: 'Controle de Ferrugem na Soja',
        description: 'Receita preventiva para controle de ferrugem asiática na soja',
        targetPest: 'Ferrugem asiática (Phakopsora pachyrhizi)',
        crop: 'Soja',
        growthStage: 'floração',
        applicationMethod: 'pulverização',
        products: [
          {
            product: products[2]._id, // Nativo
            dosage: 750,
            unit: 'ml/ha',
            applicationOrder: 1,
            notes: 'Aplicar preventivamente ou no início dos sintomas'
          }
        ],
        waterVolume: 200,
        applicationInterval: 21,
        maxApplications: 3,
        carencyPeriod: 28,
        technician: technician._id,
        status: 'pendente_aprovacao',
        notes: 'Alternar com outros fungicidas para evitar resistência'
      },
      {
        name: 'Manejo Integrado Soja R3',
        description: 'Receita combinada para controle de pragas e doenças na soja R3',
        targetPest: 'Complexo de pragas e doenças',
        crop: 'Soja',
        growthStage: 'frutificação',
        applicationMethod: 'pulverização',
        products: [
          {
            product: products[1]._id, // Karate Zeon
            dosage: 250,
            unit: 'ml/ha',
            applicationOrder: 1,
            notes: 'Para controle de lagartas'
          },
          {
            product: products[2]._id, // Nativo
            dosage: 600,
            unit: 'ml/ha',
            applicationOrder: 2,
            notes: 'Para controle preventivo de doenças'
          }
        ],
        waterVolume: 250,
        applicationInterval: 18,
        maxApplications: 2,
        carencyPeriod: 28,
        technician: technician._id,
        status: 'pendente_aprovacao',
        notes: 'Aplicação em tanque mistura - verificar compatibilidade'
      }
    ];

    // Limpar receitas existentes (opcional)
    await AgronomicRecipe.deleteMany({});
    console.log('🗑️ Receitas anteriores removidas');

    // Criar novas receitas
    for (const recipeData of recipesData) {
      const recipe = await AgronomicRecipe.create(recipeData);
      console.log('✅ Receita criada:', recipe.name, '- Status:', recipe.status);
    }

    // 4. Verificar dados criados
    const totalRecipes = await AgronomicRecipe.countDocuments();
    const pendingRecipes = await AgronomicRecipe.countDocuments({ status: 'pendente_aprovacao' });
    
    console.log('\n📊 Resumo dos dados criados:');
    console.log(`- Total de receitas: ${totalRecipes}`);
    console.log(`- Receitas pendentes: ${pendingRecipes}`);
    console.log(`- Produtos químicos: ${products.length}`);
    console.log(`- Técnicos: 1`);

    console.log('\n🎉 Dados de teste criados com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao criar dados de teste:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Executar a função
createTestData();