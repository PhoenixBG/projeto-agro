import React from 'react';
import { AlertTriangle, X, RefreshCw } from 'lucide-react';
import Button from './Button';

interface ErrorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry?: () => void;
  title?: string;
  message?: string;
  errorCode?: string | number;
  showRetryButton?: boolean;
}

/**
 * ErrorModal - Componente modal moderno para exibir erros
 * 
 * Funcionalidades:
 * - Design moderno com animações suaves
 * - Cores apropriadas para erros (vermelho suave)
 * - Ícones informativos
 * - Botões de ação (Tentar novamente, Cancelar)
 * - Responsivo e acessível
 * - Fecha com ESC ou clique no overlay
 * 
 * @param isOpen - Controla se o modal está visível
 * @param onClose - Função chamada ao fechar o modal
 * @param onRetry - Função chamada ao clicar em "Tentar novamente"
 * @param title - Título do erro (padrão: "Erro na Operação")
 * @param message - Mensagem detalhada do erro
 * @param errorCode - Código do erro (ex: 500, 404)
 * @param showRetryButton - Se deve mostrar o botão "Tentar novamente"
 */
const ErrorModal: React.FC<ErrorModalProps> = ({
  isOpen,
  onClose,
  onRetry,
  title = 'Erro na Operação',
  message = 'Ocorreu um erro inesperado. Tente novamente.',
  errorCode,
  showRetryButton = true
}) => {
  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay com animação */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300 ease-out"
        onClick={handleOverlayClick}
      />
      
      {/* Modal com animação */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 ease-out scale-100 animate-in fade-in-0 zoom-in-95">
          
          {/* Header com ícone de erro */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              {/* Ícone de erro com fundo colorido */}
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {title}
                </h3>
                {errorCode && (
                  <p className="text-sm text-red-600 font-medium">
                    Código: {errorCode}
                  </p>
                )}
              </div>
            </div>
            
            {/* Botão fechar */}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1 rounded-full hover:bg-gray-100"
              aria-label="Fechar modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {/* Conteúdo */}
          <div className="p-6">
            <p className="text-gray-700 leading-relaxed">
              {message}
            </p>
            
            {/* Informações adicionais para erro 500 */}
            {errorCode === 500 && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">
                  <strong>Erro interno do servidor:</strong> Nossos serviços estão temporariamente indisponíveis. 
                  Por favor, tente novamente em alguns instantes.
                </p>
              </div>
            )}
          </div>
          
          {/* Footer com botões */}
          <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <Button
              variant="outline"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border-gray-300 hover:bg-gray-100 transition-colors duration-200"
            >
              Cancelar
            </Button>
            
            {showRetryButton && onRetry && (
              <Button
                variant="primary"
                onClick={handleRetry}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white transition-colors duration-200 flex items-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Tentar Novamente</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export { ErrorModal };
export default ErrorModal;