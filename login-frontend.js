// Script para fazer login no frontend e salvar no localStorage
// Execute este script no console do navegador na página de receitas

(async function() {
    try {
        console.log('🔄 Iniciando login no frontend...');
        
        // Fazer login via API
        const response = await fetch('http://localhost:5001/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'admin@sistema.com',
                password: 'admin123'
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Salvar dados no localStorage
            localStorage.setItem('authToken', data.data.token);
            localStorage.setItem('refreshToken', data.data.refreshToken);
            localStorage.setItem('userData', JSON.stringify(data.data.user));
            
            console.log('✅ Login realizado com sucesso!');
            console.log('👤 Usuário:', data.data.user.name);
            console.log('📧 Email:', data.data.user.email);
            console.log('🔑 Token salvo no localStorage');
            
            // Recarregar a página para aplicar a autenticação
            console.log('🔄 Recarregando página...');
            window.location.reload();
        } else {
            console.error('❌ Erro no login:', data.message);
        }
    } catch (error) {
        console.error('❌ Erro na requisição:', error);
    }
})();

// Verificar se já está logado
const authToken = localStorage.getItem('authToken');
const userData = localStorage.getItem('userData');

if (authToken && userData) {
    console.log('✅ Usuário já está logado!');
    const user = JSON.parse(userData);
    console.log('👤 Usuário:', user.name);
    console.log('📧 Email:', user.email);
    console.log('🔑 Token presente no localStorage');
} else {
    console.log('❌ Usuário não está logado. Execute o script acima.');
}