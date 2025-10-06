// Script de teste simplificado para verificar a atualização de usuários
import axios from 'axios';

// Dados de teste no formato que o frontend envia
const testUserData = {
  name: 'João Silva Teste',
  email: 'joao.teste@email.com',
  role: 'admin',
  isActive: true,
  profile: {
    phone: '(11) 99999-9999'
  }
};

async function testUserUpdate() {
  try {
    console.log('Testando atualização de usuário...');
    console.log('Dados enviados:', JSON.stringify(testUserData, null, 2));
    
    // Primeiro, vamos fazer login para obter o token
    console.log('Fazendo login...');
    const loginResponse = await axios.post('http://localhost:5001/api/auth/login', {
      email: 'admin@framboesas.com',
      password: 'admin123'
    });
    
    console.log('Resposta do login:', JSON.stringify(loginResponse.data, null, 2));
    
    const token = loginResponse.data.data.token;
    console.log('Token obtido:', token ? 'OK' : 'ERRO');
    console.log('Token completo:', token);
    
    // Primeiro vamos listar os usuários existentes
     console.log('Listando usuários existentes...');
     const usersResponse = await axios.get('http://localhost:5001/api/users', {
       headers: {
         'Authorization': `Bearer ${token}`
       }
     });
     
     console.log('Resposta da listagem:', JSON.stringify(usersResponse.data, null, 2));
      const users = usersResponse.data.data?.users || usersResponse.data.users || usersResponse.data;
      
      let testUser;
      if (users && users.length > 0) {
        // Usar o primeiro usuário que não seja admin
        testUser = users.find(user => user.role !== 'Admin') || users[0];
        console.log('Usuário selecionado para teste:', testUser.name, '(ID:', testUser.id, ')');
      } else {
       // Se não há usuários, criar um novo com email único
       console.log('Criando usuário de teste...');
       const timestamp = Date.now();
       const createUserData = {
         name: 'Usuário Teste',
         email: `teste${timestamp}@email.com`,
         password: 'teste123',
         role: 'Funcionario',
         phone: '(11) 98765-4321'
       };
       
       const createResponse = await axios.post('http://localhost:5001/api/users', createUserData, {
         headers: {
           'Authorization': `Bearer ${token}`,
           'Content-Type': 'application/json'
         }
       });
       
       testUser = createResponse.data.data || createResponse.data;
       console.log('Usuário criado:', testUser.name, '(ID:', testUser._id, ')');
     }
    
    // Dados que vamos enviar (formato do frontend)
      const updateData = {
        name: 'João Silva Atualizado',
        email: testUser.email, // Mantém o email original para evitar conflitos
        role: 'Admin',
        isActive: true,
        profile: {
          phone: '(11) 99999-9999'
        }
      };
    
    console.log('Dados enviados:', JSON.stringify(updateData, null, 2));
    
    // Agora vamos tentar atualizar este usuário
    console.log('Atualizando usuário...');
    const updateResponse = await axios.put(`http://localhost:5001/api/users/${testUser.id}`, updateData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Usuário atualizado com sucesso!');
    console.log('Resposta:', JSON.stringify(updateResponse.data, null, 2));
    
  } catch (error) {
    console.error('Erro no teste:');
    console.error('Status:', error.response?.status);
    console.error('Data:', error.response?.data);
    console.error('Message:', error.message);
  }
}

testUserUpdate();