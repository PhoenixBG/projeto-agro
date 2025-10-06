import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button, Input } from '../components/UI';
import { toast } from 'sonner';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError('Email é obrigatório');
      return;
    }
    
    if (!validateEmail(email)) {
      setError('Email inválido');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock password reset logic
      console.log('Sending password reset email to:', email);
      
      setEmailSent(true);
      toast.success('Email de recuperação enviado com sucesso!');
    } catch (error: any) {
      setError(error.message || 'Erro ao enviar email de recuperação');
      toast.error('Erro ao enviar email de recuperação');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (error) {
      setError('');
    }
  };

  const handleResendEmail = async () => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Email reenviado com sucesso!');
    } catch (error: any) {
      toast.error('Erro ao reenviar email');
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            
            <div className="flex justify-center mb-4">
              <div className="flex items-center space-x-2">
                <Sprout className="h-8 w-8 text-green-600" />
                <span className="text-xl font-bold text-gray-900">Framboesas</span>
              </div>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Email enviado!
            </h2>
            
            <p className="text-gray-600 mb-6">
              Enviamos um link de recuperação de senha para:
            </p>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="font-medium text-gray-900">{email}</p>
            </div>
            
            <p className="text-sm text-gray-500 mb-8">
              Verifique sua caixa de entrada e spam. O link expira em 24 horas.
            </p>
            
            <div className="space-y-4">
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                onClick={handleResendEmail}
                loading={loading}
                icon={<Mail className="w-5 h-5" />}
              >
                Reenviar email
              </Button>
              
              <Link to="/login">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  icon={<ArrowLeft className="w-5 h-5" />}
                >
                  Voltar ao login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="flex justify-center">
            <div className="flex items-center space-x-2">
              <Sprout className="h-12 w-12 text-green-600" />
              <span className="text-2xl font-bold text-gray-900">Framboesas</span>
            </div>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Recuperar senha
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Digite seu email para receber um link de recuperação
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={handleChange}
              error={error}
              placeholder="Digite seu email"
              required
              icon={<Mail className="w-5 h-5 text-gray-400" />}
            />
          </div>

          <div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              loading={loading}
              icon={<Mail className="w-5 h-5" />}
            >
              {loading ? 'Enviando...' : 'Enviar link de recuperação'}
            </Button>
          </div>
          
          <div className="text-center">
            <Link
              to="/login"
              className="inline-flex items-center text-sm font-medium text-green-600 hover:text-green-500 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Voltar ao login
            </Link>
          </div>
        </form>
        
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gradient-to-br from-green-50 to-blue-50 text-gray-500">
                Não tem uma conta?
              </span>
            </div>
          </div>
          
          <div className="mt-6">
            <Link to="/register">
              <Button
                variant="outline"
                size="lg"
                className="w-full"
              >
                Criar nova conta
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;