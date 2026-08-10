import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'lg',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1B1F]/60 backdrop-blur-sm animate-backdrop">
      <div
        className={`w-full ${maxWidthClasses[maxWidth]} bg-[#ECE6F0] border border-[#79747E]/20 rounded-[28px] md3-dialog flex flex-col max-h-[90vh] animate-popupSpring`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#79747E]/20 bg-[#F3EDF7] rounded-t-[28px]">
          <h3 className="text-xl font-bold text-[#1C1B1F] tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#49454F] hover:bg-[#6750A4]/10 hover:text-[#1C1B1F] active:scale-95 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-[#1C1B1F]">
          {children}
        </div>
      </div>
    </div>
  );
};
