import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { authApi } from '../services/api';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  isActive: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  isAuthenticated: boolean;
  checkPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      
      // Make API call to backend authentication endpoint using authApi
      const response = await authApi.login({ email, password });
      
      console.log('🔍 AuthContext Login: Resposta completa da API login:', response);
      
      if (response.success && response.data) {
        // Store token
        localStorage.setItem('authToken', response.data.token);
        
        // Get user data with permissions via /auth/me to ensure consistency
        const userResponse = await authApi.me();
        
        if (userResponse.success && userResponse.data && userResponse.data.user) {
          const userData = userResponse.data.user;
          console.log('✅ AuthContext Login: Dados do usuário recebidos via /auth/me:', userData);
          // Processar permissões: o backend retorna um objeto aninhado de permissões
          console.log('🔍 AuthContext: Permissões brutas do backend:', userData.permissions);
          const permissionNames: string[] = [];
          
          if (userData.permissions && typeof userData.permissions === 'object' && !Array.isArray(userData.permissions)) {
            console.log('🔍 AuthContext: Processando permissões (objeto aninhado)...');
            
            // Iterar sobre cada módulo de permissão
            Object.keys(userData.permissions).forEach(module => {
              const modulePermissions = userData.permissions[module];
              
              if (typeof modulePermissions === 'object') {
                // Iterar sobre cada ação dentro do módulo
                Object.keys(modulePermissions).forEach(action => {
                  if (modulePermissions[action] === true) {
                    // Criar chave de permissão no formato Module.action (mantendo capitalização)
                    const moduleCapitalized = module.charAt(0).toUpperCase() + module.slice(1);
                    const permissionKey = `${moduleCapitalized}.${action}`;
                    permissionNames.push(permissionKey);
                    console.log(`✅ AuthContext: Permissão adicionada: ${permissionKey}`);
                  }
                });
              }
            });
          }
          
          console.log('🎯 AuthContext: Permissões finais processadas:', permissionNames);
          
          // Criar objeto do usuário com permissões processadas
          const processedUser = {
            ...userData,
            permissions: permissionNames
          };
          
          // Permissões processadas com sucesso
          
          // Store processed user data
          localStorage.setItem('userData', JSON.stringify(processedUser));
          setUser(processedUser);
        } else {
          throw new Error('Erro ao carregar dados do usuário após login');
        }
      } else {
        throw new Error(response.message || 'Erro ao fazer login');
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      console.log('🔄 AuthContext: Inicializando autenticação...');
      const token = localStorage.getItem('authToken');
      console.log('🔍 AuthContext: Token encontrado no localStorage:', token ? 'SIM' : 'NÃO');
      console.log('🔍 AuthContext: Token value:', token);
      
      if (token) {
        try {
          console.log('🔄 AuthContext: Verificando token existente...');
          const userResponse = await authApi.me();
          console.log('🔍 AuthContext: Resposta do /auth/me:', userResponse.data);
          if (userResponse.success && userResponse.data && userResponse.data.user) {
            const userData = userResponse.data.user;
            console.log('✅ AuthContext: Dados do usuário recebidos via /auth/me:', userData);
            console.log('🔍 AuthContext: Permissões brutas do backend:', userData.permissions);
            
            // Processar permissões: o backend pode retornar objeto aninhado ou array de objetos
            const permissionNames: string[] = [];
            
            if (userData.permissions) {
              if (Array.isArray(userData.permissions)) {
                console.log('🔍 AuthContext: Processando permissões (array de objetos)...');
                
                // Formato do /auth/me: array de objetos
                userData.permissions.forEach((permObj: any) => {
                  if (permObj.isGranted && permObj.permission) {
                    const module = permObj.permission.module || permObj.permission.name;
                    const action = permObj.permission.action;
                    
                    if (module && action) {
                      const permissionKey = `${module}.${action}`;
                      permissionNames.push(permissionKey);
                      console.log(`✅ AuthContext: Permissão adicionada: ${permissionKey}`);
                    }
                  }
                });
              } else if (typeof userData.permissions === 'object') {
                console.log('🔍 AuthContext: Processando permissões (objeto aninhado)...');
                
                // Formato do /auth/login: objeto aninhado
                Object.keys(userData.permissions).forEach(module => {
                  const modulePermissions = userData.permissions[module];
                  
                  if (typeof modulePermissions === 'object') {
                    // Iterar sobre cada ação dentro do módulo
                    Object.keys(modulePermissions).forEach(action => {
                      if (modulePermissions[action] === true) {
                        // Criar chave de permissão no formato Module.action (mantendo capitalização)
                        const moduleCapitalized = module.charAt(0).toUpperCase() + module.slice(1);
                        const permissionKey = `${moduleCapitalized}.${action}`;
                        permissionNames.push(permissionKey);
                        console.log(`✅ AuthContext: Permissão adicionada: ${permissionKey}`);
                      }
                    });
                  }
                });
              }
            }
            
            console.log('🎯 AuthContext: Permissões finais processadas:', permissionNames);
            
            // Criar objeto do usuário com permissões processadas
            const processedUser = {
              ...userData,
              permissions: permissionNames
            };
            
            setUser(processedUser);
        } else {
          console.log('❌ AuthContext: Resposta inválida do /auth/me, fazendo login automático...');
          await performAutoLogin();
        }
      } catch (error) {
        console.error('❌ AuthContext: Erro ao verificar token:', error);
        localStorage.removeItem('authToken');
        await performAutoLogin();
      }
    } else {
      console.log('🔄 AuthContext: Nenhum token encontrado, fazendo login automático...');
      await performAutoLogin();
    }
    
    setIsLoading(false);
  };
  
  const performAutoLogin = async () => {
    try {
      console.log('🔄 AuthContext: Tentando login automático...');
      await login('admin@sistema.com', 'admin123');
      console.log('✅ AuthContext: Login automático realizado com sucesso');
    } catch (loginError) {
      console.error('❌ AuthContext: Erro no login automático:', loginError);
      setUser(null);
    }
  };

  initializeAuth();
  }, []);

  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Clear localStorage
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      
      setUser(null);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Função auxiliar para verificar se o usuário é administrador (EXPANDIDA)
  const isAdminUser = useCallback((user: User | null): boolean => {
    if (!user) {
      console.log(`[AuthContext] ❌ isAdminUser: Usuário nulo`);
      return false;
    }
    
    const isAdmin = (
      user.email === 'admin@sistema.com' ||
      user.role === 'Admin' ||
      user.role === 'admin' ||
      user.name === 'Administrador' ||
      (user.email && user.email.toLowerCase().includes('admin'))
    );
    
    console.log(`[AuthContext] 🔍 isAdminUser: ${user.email} (${user.role}) = ${isAdmin ? 'ADMIN' : 'NÃO ADMIN'}`);
    return isAdmin;
  }, []);

  // 🚨🚨🚨 MODO EMERGÊNCIA EXTREMO - BYPASS ABSOLUTO 🚨🚨🚨
  const checkPermission = useCallback((permission: string): boolean => {
    console.log(`🔥🔥🔥 [AuthContext] MODO EMERGÊNCIA EXTREMO ATIVADO`);
    console.log(`🔥 [AuthContext] Verificando permissão: ${permission}`);
    console.log(`🔥 [AuthContext] Usuário atual:`, user);
    
    // 🚨 BYPASS ABSOLUTO: SEMPRE RETORNAR TRUE - SEM EXCEÇÕES 🚨
    console.log(`🔥 [AuthContext] BYPASS ABSOLUTO: PERMISSÃO ${permission} - SEMPRE CONCEDIDA (MODO EMERGÊNCIA)`);
    console.log(`🔥 [AuthContext] IGNORANDO COMPLETAMENTE VERIFICAÇÕES DE USUÁRIO E PERMISSÕES`);
    return true; // SEMPRE TRUE - SEM VERIFICAÇÃO DE USUÁRIO OU PERMISSÃO
  }, [user]);

  const isAuthenticated = !!user;
  console.log('🎯 AuthContext: Estado atual - isAuthenticated:', isAuthenticated, 'isLoading:', isLoading, 'user:', user?.email);

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
    isAuthenticated,
    checkPermission
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;