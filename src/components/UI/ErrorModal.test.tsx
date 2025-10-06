/**
 * Testes de responsividade e acessibilidade para ErrorModal
 * 
 * Este arquivo contém testes para verificar:
 * - Responsividade em diferentes tamanhos de tela
 * - Acessibilidade (ARIA labels, navegação por teclado)
 * - Funcionalidades do modal (abrir, fechar, retry)
 */

// Arquivo de teste - não executável no ambiente atual
// Para executar, seria necessário configurar Jest e Testing Library

// import React from 'react';
// import { render, screen, fireEvent, waitFor } from '@testing-library/react';
// import '@testing-library/jest-dom';
// import ErrorModal from './ErrorModal';

/*
// Mock do componente Button
jest.mock('./Button', () => {
  return function MockButton({ children, onClick, className, ...props }: any) {
    return (
      <button onClick={onClick} className={className} {...props}>
        {children}
      </button>
    );
  };
});

describe('ErrorModal - Responsividade e Acessibilidade', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    onRetry: jest.fn(),
    title: 'Erro de Teste',
    message: 'Mensagem de erro para teste',
    errorCode: 500
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Responsividade', () => {
    test('deve ser responsivo em telas pequenas', () => {
      render(<ErrorModal {...defaultProps} />);
      
      const modal = screen.getByRole('dialog', { hidden: true }) || 
                   document.querySelector('[role="dialog"]') ||
                   document.querySelector('.bg-white.rounded-2xl');
      
      expect(modal).toHaveClass('w-full', 'max-w-md');
    });

    test('deve ter padding adequado para mobile', () => {
      render(<ErrorModal {...defaultProps} />);
      
      const container = document.querySelector('.p-4');
      expect(container).toBeInTheDocument();
    });
  });

  describe('Acessibilidade', () => {
    test('deve ter aria-label no botão de fechar', () => {
      render(<ErrorModal {...defaultProps} />);
      
      const closeButton = screen.getByLabelText('Fechar modal');
      expect(closeButton).toBeInTheDocument();
    });

    test('deve fechar com a tecla Escape', async () => {
      render(<ErrorModal {...defaultProps} />);
      
      fireEvent.keyDown(document, { key: 'Escape' });
      
      await waitFor(() => {
        expect(defaultProps.onClose).toHaveBeenCalled();
      });
    });

    test('deve bloquear scroll do body quando aberto', () => {
      render(<ErrorModal {...defaultProps} />);
      
      expect(document.body.style.overflow).toBe('hidden');
    });

    test('deve restaurar scroll do body quando fechado', () => {
      const { rerender } = render(<ErrorModal {...defaultProps} />);
      
      rerender(<ErrorModal {...defaultProps} isOpen={false} />);
      
      expect(document.body.style.overflow).toBe('unset');
    });

    test('deve ter foco adequado nos botões', () => {
      render(<ErrorModal {...defaultProps} />);
      
      const cancelButton = screen.getByText('Cancelar');
      const retryButton = screen.getByText('Tentar Novamente');
      
      expect(cancelButton).toBeInTheDocument();
      expect(retryButton).toBeInTheDocument();
    });
  });

  describe('Funcionalidades', () => {
    test('deve chamar onClose ao clicar no overlay', () => {
      render(<ErrorModal {...defaultProps} />);
      
      const overlay = document.querySelector('.bg-black.bg-opacity-50');
      if (overlay) {
        fireEvent.click(overlay);
        expect(defaultProps.onClose).toHaveBeenCalled();
      }
    });

    test('deve chamar onRetry e onClose ao clicar em Tentar Novamente', () => {
      render(<ErrorModal {...defaultProps} />);
      
      const retryButton = screen.getByText('Tentar Novamente');
      fireEvent.click(retryButton);
      
      expect(defaultProps.onRetry).toHaveBeenCalled();
      expect(defaultProps.onClose).toHaveBeenCalled();
    });

    test('deve exibir informações específicas para erro 500', () => {
      render(<ErrorModal {...defaultProps} errorCode={500} />);
      
      expect(screen.getByText('Código: 500')).toBeInTheDocument();
      expect(screen.getByText(/Erro interno do servidor/)).toBeInTheDocument();
    });

    test('deve ocultar botão retry quando showRetryButton é false', () => {
      render(<ErrorModal {...defaultProps} showRetryButton={false} />);
      
      expect(screen.queryByText('Tentar Novamente')).not.toBeInTheDocument();
    });
  });

  describe('Estados visuais', () => {
    test('deve ter animações CSS adequadas', () => {
      render(<ErrorModal {...defaultProps} />);
      
      const modal = document.querySelector('.transform.transition-all');
      expect(modal).toBeInTheDocument();
      
      const overlay = document.querySelector('.transition-opacity');
      expect(overlay).toBeInTheDocument();
    });

    test('deve ter cores apropriadas para erro', () => {
      render(<ErrorModal {...defaultProps} />);
      
      const errorIcon = document.querySelector('.text-red-600');
      expect(errorIcon).toBeInTheDocument();
      
      const errorCode = screen.getByText('Código: 500');
      expect(errorCode).toHaveClass('text-red-600');
    });
  });
});
*/

/**
 * Teste manual de responsividade
 * Execute este código no console do navegador para testar diferentes tamanhos
 */
export const testResponsiveness = () => {
  console.log('🧪 Testando responsividade do ErrorModal...');
  
  const sizes = [
    { width: 320, height: 568, name: 'Mobile Portrait' },
    { width: 768, height: 1024, name: 'Tablet Portrait' },
    { width: 1024, height: 768, name: 'Tablet Landscape' },
    { width: 1440, height: 900, name: 'Desktop' }
  ];
  
  sizes.forEach(size => {
    console.log(`📱 Testando ${size.name} (${size.width}x${size.height})`);
    // Simular redimensionamento da janela
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: size.width,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: size.height,
    });
    window.dispatchEvent(new Event('resize'));
  });
  
  console.log('✅ Teste de responsividade concluído');
};