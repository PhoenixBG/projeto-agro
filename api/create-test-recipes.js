import mongoose from 'mongoose';
import AgronomicRecipe from './models/AgronomicRecipe.js';
import User from './models/User.js';
import ChemicalProduct from './models/ChemicalProduct.js';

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

// Criar receitas de teste
const createTestRecipes = async () => {
  try {
    // Buscar um usuário técnico existente
    let technician = await User.findOne({ role: 'tecnico' });
    if (!technician) {
      // Se não existir, buscar qualquer usuário
      technician = await User.findOne();
      if (!technician) {
        console.log('⚠️ Nenhum usuário encontrado, criando usuário técnico...');
        technician = new User({
          name: 'Técnico Teste',
          email: 'tecnico@teste.com',
          password: 'senha123',
          role: 'tecnico'
        });
        await technician.save();
      }
    }

    // Buscar produtos químicos existentes
    let products = await ChemicalProduct.find().limit(3);
    if (products.length === 0) {
      console.log('⚠️ Nenhum produto químico encontrado, criando produtos de teste...');
      const testProducts = [
        {
          name: 'Fungicida Teste A',
          activeIngredient: 'Tebuconazole',
          concentration: 250,
          type: 'fungicida',
          manufacturer: 'Fabricante A',
          registrationNumber: 'REG001',
          cost: 45.50,
          stock: 100
        },
        {
          name: 'Inseticida Teste B',
          activeIngredient: 'Imidacloprido',
          concentration: 200,
          type: 'inseticida',
          manufacturer: 'Fabricante B',
          registrationNumber: 'REG002',
          cost: 38.75,
          stock: 150
        },
        {
          name: 'Acaricida Teste C',
          activeIngredient: 'Abamectina',
          concentration: 18,
          type: 'acaricida',
          manufacturer: 'Fabricante C',
          registrationNumber: 'REG003',
          cost: 52.30,
          stock: 80
        }
      ];
      
      products = await ChemicalProduct.insertMany(testProducts);
      console.log('✅ Produtos químicos de teste criados');
    }

    // Criar receitas agronômicas de teste
    const testRecipes = [
      {
        name: 'Controle de Fungos em Framboesa',
        description: 'Receita para controle preventivo de fungos em framboesas durante a floração',
        targetPest: 'Botrytis cinerea (Mofo Cinzento)',
        crop: 'framboesa',
        growthStage: 'floração',
        applicationMethod: 'pulverização',
        products: [{
          product: products[0]._id,
          dosage: 2.5,
          unit: 'l/ha',
          applicationOrder: 1,
          notes: 'Aplicar preferencialmente no final da tarde'
        }],
        waterVolume: 300,
        applicationInterval: 14,
        maxApplications: 2,
        carencyPeriod: 7,
        weatherConditions: {
          temperature: { min: 15, max: 25 },
          humidity: { min: 60, max: 85 },
          windSpeed: { max: 10 },
          avoidRain: true,
          rainFreeHours: 6
        },
        safetyInstructions: 'Usar EPI completo. Evitar contato com pele e olhos.',
        applicationInstructions: 'Aplicar com pulverizador costal ou tratorizado. Cobertura uniforme.',
        technician: technician._id,
        status: 'pendente_aprovacao',
        isActive: true
      },
      {
        name: 'Controle de Ácaros em Framboesa',
        description: 'Receita para controle de ácaros em framboesas durante o desenvolvimento',
        targetPest: 'Tetranychus urticae (Ácaro Rajado)',
        crop: 'framboesa',
        growthStage: 'desenvolvimento',
        applicationMethod: 'pulverização',
        products: [{
          product: products[2]._id,
          dosage: 1500,
          unit: 'ml/ha',
          applicationOrder: 1,
          notes: 'Adicionar adjuvante para melhor aderência'
        }],
        waterVolume: 400,
        applicationInterval: 10,
        maxApplications: 3,
        carencyPeriod: 3,
        weatherConditions: {
          temperature: { min: 18, max: 28 },
          humidity: { min: 50, max: 80 },
          windSpeed: { max: 8 },
          avoidRain: true,
          rainFreeHours: 4
        },
        safetyInstructions: 'Usar máscara respiratória e luvas. Não aplicar contra o vento.',
        applicationInstructions: 'Dirigir aplicação para a face inferior das folhas.',
        technician: technician._id,
        status: 'pendente_aprovacao',
        isActive: true
      },
      {
        name: 'Controle de Pulgões em Framboesa',
        description: 'Receita para controle de pulgões em framboesas durante a frutificação',
        targetPest: 'Aphis gossypii (Pulgão do Algodoeiro)',
        crop: 'framboesa',
        growthStage: 'frutificação',
        applicationMethod: 'pulverização',
        products: [{
          product: products[1]._id,
          dosage: 800,
          unit: 'g/ha',
          applicationOrder: 1,
          notes: 'Monitorar população antes da aplicação'
        }],
        waterVolume: 350,
        applicationInterval: 7,
        maxApplications: 2,
        carencyPeriod: 14,
        weatherConditions: {
          temperature: { min: 16, max: 26 },
          humidity: { min: 55, max: 75 },
          windSpeed: { max: 12 },
          avoidRain: true,
          rainFreeHours: 8
        },
        safetyInstructions: 'EPI obrigatório. Respeitar período de carência.',
        applicationInstructions: 'Aplicação localizada nos focos de infestação.',
        technician: technician._id,
        status: 'pendente_aprovacao',
        isActive: true
      }
    ];

    // Inserir receitas no banco
    const insertedRecipes = await AgronomicRecipe.insertMany(testRecipes);
    console.log(`✅ ${insertedRecipes.length} receitas de teste criadas com sucesso!`);

    // Verificar quantas receitas pendentes existem
    const pendingCount = await AgronomicRecipe.countDocuments({ status: 'pendente_aprovacao' });
    console.log(`📊 Total de receitas pendentes de aprovação: ${pendingCount}`);

    // Listar as receitas criadas
    console.log('\n📋 Receitas criadas:');
    insertedRecipes.forEach((recipe, index) => {
      console.log(`${index + 1}. ${recipe.name} - ${recipe.targetPest}`);
    });

  } catch (error) {
    console.error('❌ Erro ao criar receitas de teste:', error);
  }
};

// Executar script
const main = async () => {
  await connectDB();
  await createTestRecipes();
  await mongoose.connection.close();
  console.log('\n🔚 Script finalizado. Conexão com MongoDB encerrada.');
};

main().catch(console.error);