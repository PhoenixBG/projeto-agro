import dotenv from 'dotenv';
import mongoose from 'mongoose';
import axios from 'axios';
import User from '../models/User.js';

// Carrega variáveis de ambiente
dotenv.config();

/**
 * Script para testar com as credenciais reais que existem no banco
 * admin@sistema.com / admin123
 */
const testRealCredentials = async () => {
  try {
    console.log('🔍 Testando com credenciais reais do banco...');
    
    // Conecta ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB');
    
    // Verifica se o usuário admin@sistema.com existe
    const adminUser = await User.findOne({ email: 'admin@sistema.com' });
    if (!adminUser) {
      console.log('❌ Usuário admin@sistema.com não encontrado');
      return;
    }
    
    console.log('👤 Usuário encontrado:', {
      id: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      isActive: adminUser.isActive
    });
    
    // Testa a senha diretamente
    const isPasswordValid = await adminUser.comparePassword('admin123');
    console.log('🔑 Senha \'admin123\' válida:', isPasswordValid ? 'SIM' : 'NÃO');
    
    if (!isPasswordValid) {
      console.log('❌ Senha inválida no banco de dados');
      return;
    }
    
    // Testa login via API
    console.log('🌐 Testando login via API...');
    
    try {
      const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
        email: 'admin@sistema.com',
        password: 'admin123'
      });
      
      console.log('✅ Login via API bem-sucedido!');
      console.log('🎫 Token obtido:', loginResponse.data.accessToken ? 'SIM' : 'NÃO');
      
      // Se o login funcionou, testa a exclusão de produto
      if (loginResponse.data.accessToken) {
        console.log('\n🧪 Testando exclusão de produto...');
        
        // Primeiro, busca produtos disponíveis
        try {
          const productsResponse = await axios.get('http://localhost:3001/api/products', {
            headers: {
              'Authorization': `Bearer ${loginResponse.data.accessToken}`
            }
          });
          
          console.log('📦 Produtos encontrados:', productsResponse.data.products?.length || 0);
          
          if (productsResponse.data.products && productsResponse.data.products.length > 0) {
            const productToDelete = productsResponse.data.products[0];
            console.log('🎯 Tentando excluir produto:', {
              id: productToDelete._id,
              name: productToDelete.name,
              type: productToDelete.type,
              category: productToDelete.category
            });
            
            try {
              const deleteResponse = await axios.delete(
                `http://localhost:3001/api/products/${productToDelete._id}`,
                {
                  headers: {
                    'Authorization': `Bearer ${loginResponse.data.accessToken}`
                  }
                }
              );
              
              console.log('✅ Exclusão bem-sucedida!');
              console.log('📊 Status:', deleteResponse.status);
              console.log('📄 Resposta:', deleteResponse.data);
              
            } catch (deleteError) {
              console.log('\n💥 ERRO 500 DETECTADO na exclusão!');
              console.log('📊 Status:', deleteError.response?.status);
              console.log('📄 Mensagem:', deleteError.response?.data?.message || deleteError.message);
              console.log('🔍 Detalhes do erro:', deleteError.response?.data);
              console.log('🔍 Stack trace:', deleteError.response?.data?.stack);
              
              // Este é o erro 500 que estamos investigando!
              if (deleteError.response?.status === 500) {
                console.log('\n🚨 CONFIRMADO: Este é o erro 500 que precisamos resolver!');
                console.log('🔧 Próximo passo: Analisar o controller de produtos para identificar a causa.');
              }
            }
          } else {
            console.log('⚠️ Nenhum produto disponível para testar exclusão');
            console.log('📝 Vou criar um produto de teste...');
            
            // Cria um produto de teste
            try {
              const createResponse = await axios.post('http://localhost:3001/api/products', {
                name: 'Produto Teste para Exclusão API',
                description: 'Produto criado especificamente para testar exclusão',
                type: 'outros',
                category: 'processados',
                unit: 'kg',
                stock: 10,
                minStock: 2,
                price: 15.50
              }, {
                headers: {
                  'Authorization': `Bearer ${loginResponse.data.accessToken}`
                }
              });
              
              console.log('✅ Produto de teste criado:', createResponse.data.product.name);
              
              // Agora tenta excluir o produto recém-criado
              const newProductId = createResponse.data.product._id;
              console.log('🎯 Tentando excluir produto recém-criado:', newProductId);
              
              try {
                const deleteResponse = await axios.delete(
                  `http://localhost:3001/api/products/${newProductId}`,
                  {
                    headers: {
                      'Authorization': `Bearer ${loginResponse.data.accessToken}`
                    }
                  }
                );
                
                console.log('✅ Exclusão do produto recém-criado bem-sucedida!');
                console.log('📊 Status:', deleteResponse.status);
                console.log('📄 Resposta:', deleteResponse.data);
                
              } catch (deleteError) {
                console.log('\n💥 ERRO 500 DETECTADO na exclusão do produto recém-criado!');
                console.log('📊 Status:', deleteError.response?.status);
                console.log('📄 Mensagem:', deleteError.response?.data?.message || deleteError.message);
                console.log('🔍 Detalhes completos:', deleteError.response?.data);
              }
              
            } catch (createError) {
              console.log('❌ Erro ao criar produto de teste:', createError.response?.data?.message || createError.message);
            }
          }
          
        } catch (productsError) {
          console.log('❌ Erro ao buscar produtos:', productsError.response?.data?.message || productsError.message);
        }
      }
      
    } catch (apiError) {
      console.log('❌ Erro na API de login:', apiError.response?.data?.message || apiError.message);
    }
    
  } catch (error) {
    console.error('💥 Erro geral:', error.message);
  } finally {
    // Fecha conexão com MongoDB
    await mongoose.connection.close();
    console.log('\n🔌 Conexão com MongoDB fechada');
  }
};

// Executa o teste
testRealCredentials();