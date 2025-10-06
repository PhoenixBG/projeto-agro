import React from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';
import Button from './Button';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}

/**
 * ConfirmationModal - Componente modal moderno para confirmações
 * 
 * Funcionalidades:
 * - Design moderno com animações suaves (consistente com ErrorModal)
 * - Cores apropriadas para diferentes tipos de confirmação
 * - Ícones informativos
 * - Botões de ação customizáveis
 * - Responsivo e acessível
 * - Fecha com ESC ou clique no overlay
 * 
 * @param isOpen - Controla se o modal está visível
 * @param onClose - Função chamada ao fechar o modal
 * @param onConfirm - Função chamada ao confirmar a ação
 * @param title - Título da confirmação (padrão: "Confirmar Exclusão")
 * @param message - Mensagem detalhada da confirmação
 * @param confirmText - Texto do botão de confirmação (padrão: "Confirmar")
 * @param cancelText - Texto do botão de cancelar (padrão: "Cancelar")
 * @param variant - Tipo de confirmação que define as cores (padrão: 'danger')
 */
const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar Exclusão',
  message = 'Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger'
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

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  // Define cores baseadas no variant
  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return {
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          confirmBg: 'bg-red-600 hover:bg-red-700',
          infoBg: 'bg-red-50',
          infoBorder: 'border-red-200',
          infoText: 'text-red-800'
        };
      case 'warning':
        return {
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          confirmBg: 'bg-yellow-600 hover:bg-yellow-700',
          infoBg: 'bg-yellow-50',
          infoBorder: 'border-yellow-200',
          infoText: 'text-yellow-800'
        };
      case 'info':
        return {
          iconBg: 'bg-blue-100',
          iconColor: 'text-blue-600',
          confirmBg: 'bg-blue-600 hover:bg-blue-700',
          infoBg: 'bg-blue-50',
          infoBorder: 'border-blue-200',
          infoText: 'text-blue-800'
        };
      default:
        return {
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          confirmBg: 'bg-red-600 hover:bg-red-700',
          infoBg: 'bg-red-50',
          infoBorder: 'border-red-200',
          infoText: 'text-red-800'
        };
    }
  };

  const styles = getVariantStyles();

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
          
          {/* Header com ícone de aviso */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              {/* Ícone de aviso com fundo colorido */}
              <div className={`flex-shrink-0 w-10 h-10 ${styles.iconBg} rounded-full flex items-center justify-center`}>
                <AlertTriangle className={`w-5 h-5 ${styles.iconColor}`} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {title}
                </h3>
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
            
            {/* Informações adicionais para exclusão */}
            {variant === 'danger' && (
              <div className={`mt-4 p-4 ${styles.infoBg} border ${styles.infoBorder} rounded-lg`}>
                <p className={`text-sm ${styles.infoText}`}>
                  <strong>Atenção:</strong> Esta ação é irreversível. O produto será removido permanentemente do sistema.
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
              {cancelText}
            </Button>
            
            <Button
              variant="primary"
              onClick={handleConfirm}
              className={`px-4 py-2 ${styles.confirmBg} text-white transition-colors duration-200 flex items-center space-x-2`}
            >
              <Trash2 className="w-4 h-4" />
              <span>{confirmText}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export { ConfirmationModal };
export default ConfirmationModal;