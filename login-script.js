// Script para fazer login automático no frontend
// Execute este script no console do navegador na página de login

const loginData = {
  email: 'admin@sistema.com',
  password: 'admin123'
};

// Fazer login via API
fetch('http://localhost:5001/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(loginData)
})
.then(response => response.json())
.then(data => {
  if (data.success) {
    // Salvar dados no localStorage
    localStorage.setItem('authToken', data.data.token);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    
    console.log('Login realizado com sucesso!');
    console.log('Token salvo no localStorage');
    
    // Redirecionar para a página de receitas
    window.location.href = '/recipes';
  } else {
    console.error('Erro no login:', data.message);
  }
})
.catch(error => {
  console.error('Erro na requisição:', error);
});