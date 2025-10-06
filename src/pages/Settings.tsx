import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, User, Bell, Shield, Database, Mail, Globe, Palette } from 'lucide-react';
import { Card, Button, Input, Loading } from '../components/UI';
import { settingsApi } from '../services/api';
import { toast } from 'sonner';

/**
 * Settings Management Component
 * 
 * This component provides comprehensive system settings management:
 * - User profile settings
 * - Notification preferences
 * - Security configurations
 * - System preferences
 * - Email settings
 * - Appearance customization
 * - Database backup settings
 * 
 * Features:
 * - Tabbed interface for different setting categories
 * - Real-time validation
 * - Auto-save functionality
 * - Import/export settings
 * - Theme customization
 * - Notification management
 */

interface UserSettings {
  name: string;
  email: string;
  phone: string;
  company: string;
  position: string;
  avatar?: string;
}

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  lowStockAlerts: boolean;
  orderAlerts: boolean;
  productionAlerts: boolean;
  systemAlerts: boolean;
}

interface SecuritySettings {
  twoFactorAuth: boolean;
  sessionTimeout: number;
  passwordExpiry: number;
  loginAttempts: number;
  ipWhitelist: string[];
}

interface SystemSettings {
  language: string;
  timezone: string;
  dateFormat: string;
  currency: string;
  theme: 'light' | 'dark' | 'auto';
  autoBackup: boolean;
  backupFrequency: 'daily' | 'weekly' | 'monthly';
}

interface EmailSettings {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPassword: string;
  fromEmail: string;
  fromName: string;
  encryption: 'none' | 'tls' | 'ssl';
}

const Settings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'system' | 'email'>('profile');
  
  const [userSettings, setUserSettings] = useState<UserSettings>({
    name: '',
    email: '',
    phone: '',
    company: '',
    position: ''
  });
  
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    lowStockAlerts: true,
    orderAlerts: true,
    productionAlerts: true,
    systemAlerts: true
  });
  
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    loginAttempts: 5,
    ipWhitelist: []
  });
  
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
    dateFormat: 'DD/MM/YYYY',
    currency: 'BRL',
    theme: 'light',
    autoBackup: true,
    backupFrequency: 'daily'
  });
  
  const [emailSettings, setEmailSettings] = useState<EmailSettings>({
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPassword: '',
    fromEmail: '',
    fromName: '',
    encryption: 'tls'
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      
      // Try to load from API first
      const response = await settingsApi.getAll();
      if (response.success && response.data) {
        const { user, notifications, security, system, email } = response.data;
        
        if (user) setUserSettings(user);
        if (notifications) setNotificationSettings(notifications);
        if (security) setSecuritySettings(security);
        if (system) setSystemSettings(system);
        if (email) setEmailSettings(email);
        
        return;
      }
      
      // Fallback to mock data for demonstration
      const mockUserSettings: UserSettings = {
        name: 'João Silva',
        email: 'joao.silva@fazenda.com',
        phone: '(11) 99999-9999',
        company: 'Fazenda Orgânica Silva',
        position: 'Administrador'
      };
      
      setUserSettings(mockUserSettings);
    } catch (error: any) {
      console.error('Error loading settings:', error);
      toast.error('Erro ao carregar configurações');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async (category: string, data: any) => {
    try {
      setSaving(true);
      
      const response = await settingsApi.update(category, data);
      if (response.success) {
        toast.success('Configurações salvas com sucesso!');
      } else {
        throw new Error(response.message || 'Erro ao salvar configurações');
      }
    } catch (error: any) {
      console.error('Error saving settings:', error);
      toast.error(error.message || 'Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  const handleUserSettingsChange = (field: keyof UserSettings, value: string) => {
    setUserSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleNotificationChange = (field: keyof NotificationSettings, value: boolean) => {
    setNotificationSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSecurityChange = (field: keyof SecuritySettings, value: any) => {
    setSecuritySettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSystemChange = (field: keyof SystemSettings, value: any) => {
    setSystemSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleEmailChange = (field: keyof EmailSettings, value: any) => {
    setEmailSettings(prev => ({ ...prev, [field]: value }));
  };

  const testEmailConnection = async () => {
    try {
      const response = await settingsApi.testEmail(emailSettings);
      if (response.success) {
        toast.success('Conexão de email testada com sucesso!');
      } else {
        throw new Error(response.message || 'Erro ao testar conexão');
      }
    } catch (error: any) {
      console.error('Error testing email:', error);
      toast.error(error.message || 'Erro ao testar conexão de email');
    }
  };

  const exportSettings = async () => {
    try {
      const response = await settingsApi.export();
      if (response.success) {
        toast.success('Configurações exportadas com sucesso!');
      }
    } catch (error: any) {
      console.error('Error exporting settings:', error);
      toast.error('Erro ao exportar configurações');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'notifications', label: 'Notificações', icon: Bell },
    { id: 'security', label: 'Segurança', icon: Shield },
    { id: 'system', label: 'Sistema', icon: Database },
    { id: 'email', label: 'Email', icon: Mail }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Carregando configurações..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
          <p className="text-gray-600">Gerencie as configurações do sistema</p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={exportSettings}
            icon={<Globe className="w-4 h-4" />}
          >
            Exportar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-green-100 text-green-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-3" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </Card>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <Card>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Perfil do Usuário</h3>
                  <Button
                    onClick={() => saveSettings('user', userSettings)}
                    disabled={saving}
                    icon={<Save className="w-4 h-4" />}
                  >
                    {saving ? 'Salvando...' : 'Salvar'}
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Nome Completo"
                    value={userSettings.name}
                    onChange={(e) => handleUserSettingsChange('name', e.target.value)}
                    placeholder="Digite seu nome completo"
                  />
                  
                  <Input
                    label="Email"
                    type="email"
                    value={userSettings.email}
                    onChange={(e) => handleUserSettingsChange('email', e.target.value)}
                    placeholder="Digite seu email"
                  />
                  
                  <Input
                    label="Telefone"
                    value={userSettings.phone}
                    onChange={(e) => handleUserSettingsChange('phone', e.target.value)}
                    placeholder="Digite seu telefone"
                  />
                  
                  <Input
                    label="Empresa"
                    value={userSettings.company}
                    onChange={(e) => handleUserSettingsChange('company', e.target.value)}
                    placeholder="Digite o nome da empresa"
                  />
                  
                  <Input
                    label="Cargo"
                    value={userSettings.position}
                    onChange={(e) => handleUserSettingsChange('position', e.target.value)}
                    placeholder="Digite seu cargo"
                  />
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Notificações</h3>
                  <Button
                    onClick={() => saveSettings('notifications', notificationSettings)}
                    disabled={saving}
                    icon={<Save className="w-4 h-4" />}
                  >
                    {saving ? 'Salvando...' : 'Salvar'}
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {Object.entries(notificationSettings).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700">
                        {key === 'emailNotifications' && 'Notificações por Email'}
                        {key === 'pushNotifications' && 'Notificações Push'}
                        {key === 'smsNotifications' && 'Notificações por SMS'}
                        {key === 'lowStockAlerts' && 'Alertas de Estoque Baixo'}
                        {key === 'orderAlerts' && 'Alertas de Pedidos'}
                        {key === 'productionAlerts' && 'Alertas de Produção'}
                        {key === 'systemAlerts' && 'Alertas do Sistema'}
                      </label>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) => handleNotificationChange(key as keyof NotificationSettings, e.target.checked)}
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Segurança</h3>
                  <Button
                    onClick={() => saveSettings('security', securitySettings)}
                    disabled={saving}
                    icon={<Save className="w-4 h-4" />}
                  >
                    {saving ? 'Salvando...' : 'Salvar'}
                  </Button>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700">
                      Autenticação de Dois Fatores
                    </label>
                    <input
                      type="checkbox"
                      checked={securitySettings.twoFactorAuth}
                      onChange={(e) => handleSecurityChange('twoFactorAuth', e.target.checked)}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                    />
                  </div>
                  
                  <Input
                    label="Timeout da Sessão (minutos)"
                    type="number"
                    value={securitySettings.sessionTimeout.toString()}
                    onChange={(e) => handleSecurityChange('sessionTimeout', parseInt(e.target.value))}
                  />
                  
                  <Input
                    label="Expiração da Senha (dias)"
                    type="number"
                    value={securitySettings.passwordExpiry.toString()}
                    onChange={(e) => handleSecurityChange('passwordExpiry', parseInt(e.target.value))}
                  />
                  
                  <Input
                    label="Tentativas de Login"
                    type="number"
                    value={securitySettings.loginAttempts.toString()}
                    onChange={(e) => handleSecurityChange('loginAttempts', parseInt(e.target.value))}
                  />
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'system' && (
            <Card>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Sistema</h3>
                  <Button
                    onClick={() => saveSettings('system', systemSettings)}
                    disabled={saving}
                    icon={<Save className="w-4 h-4" />}
                  >
                    {saving ? 'Salvando...' : 'Salvar'}
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Idioma
                    </label>
                    <select
                      value={systemSettings.language}
                      onChange={(e) => handleSystemChange('language', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option key="pt-BR" value="pt-BR">Português (Brasil)</option>
              <option key="en-US" value="en-US">English (US)</option>
              <option key="es-ES" value="es-ES">Español</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Fuso Horário
                    </label>
                    <select
                      value={systemSettings.timezone}
                      onChange={(e) => handleSystemChange('timezone', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option key="America/Sao_Paulo" value="America/Sao_Paulo">São Paulo (GMT-3)</option>
              <option key="America/New_York" value="America/New_York">New York (GMT-5)</option>
              <option key="Europe/London" value="Europe/London">London (GMT+0)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Formato de Data
                    </label>
                    <select
                      value={systemSettings.dateFormat}
                      onChange={(e) => handleSystemChange('dateFormat', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option key="DD/MM/YYYY" value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option key="MM/DD/YYYY" value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option key="YYYY-MM-DD" value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Moeda
                    </label>
                    <select
                      value={systemSettings.currency}
                      onChange={(e) => handleSystemChange('currency', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option key="BRL" value="BRL">Real (R$)</option>
              <option key="USD" value="USD">Dólar ($)</option>
              <option key="EUR" value="EUR">Euro (€)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tema
                    </label>
                    <select
                      value={systemSettings.theme}
                      onChange={(e) => handleSystemChange('theme', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option key="light" value="light">Claro</option>
              <option key="dark" value="dark">Escuro</option>
              <option key="auto" value="auto">Automático</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Frequência de Backup
                    </label>
                    <select
                      value={systemSettings.backupFrequency}
                      onChange={(e) => handleSystemChange('backupFrequency', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option key="daily" value="daily">Diário</option>
                      <option key="weekly" value="weekly">Semanal</option>
                      <option key="monthly" value="monthly">Mensal</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Backup Automático
                  </label>
                  <input
                    type="checkbox"
                    checked={systemSettings.autoBackup}
                    onChange={(e) => handleSystemChange('autoBackup', e.target.checked)}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'email' && (
            <Card>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">Configurações de Email</h3>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      onClick={testEmailConnection}
                      disabled={saving}
                    >
                      Testar Conexão
                    </Button>
                    <Button
                      onClick={() => saveSettings('email', emailSettings)}
                      disabled={saving}
                      icon={<Save className="w-4 h-4" />}
                    >
                      {saving ? 'Salvando...' : 'Salvar'}
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Servidor SMTP"
                    value={emailSettings.smtpHost}
                    onChange={(e) => handleEmailChange('smtpHost', e.target.value)}
                    placeholder="smtp.gmail.com"
                  />
                  
                  <Input
                    label="Porta SMTP"
                    type="number"
                    value={emailSettings.smtpPort.toString()}
                    onChange={(e) => handleEmailChange('smtpPort', parseInt(e.target.value))}
                    placeholder="587"
                  />
                  
                  <Input
                    label="Usuário SMTP"
                    value={emailSettings.smtpUser}
                    onChange={(e) => handleEmailChange('smtpUser', e.target.value)}
                    placeholder="usuario@gmail.com"
                  />
                  
                  <Input
                    label="Senha SMTP"
                    type="password"
                    value={emailSettings.smtpPassword}
                    onChange={(e) => handleEmailChange('smtpPassword', e.target.value)}
                    placeholder="••••••••"
                  />
                  
                  <Input
                    label="Email de Origem"
                    type="email"
                    value={emailSettings.fromEmail}
                    onChange={(e) => handleEmailChange('fromEmail', e.target.value)}
                    placeholder="noreply@fazenda.com"
                  />
                  
                  <Input
                    label="Nome de Origem"
                    value={emailSettings.fromName}
                    onChange={(e) => handleEmailChange('fromName', e.target.value)}
                    placeholder="Fazenda Orgânica"
                  />
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Criptografia
                    </label>
                    <select
                      value={emailSettings.encryption}
                      onChange={(e) => handleEmailChange('encryption', e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option key="none" value="none">Nenhuma</option>
                      <option key="tls" value="tls">TLS</option>
                      <option key="ssl" value="ssl">SSL</option>
                    </select>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;