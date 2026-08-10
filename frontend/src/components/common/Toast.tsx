import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

interface ToastProps {
  type: 'success' | 'error' | 'info';
  message: string;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ type, message, onClose }) => {
  const styles = {
    success: 'bg-[#E6F4EA] text-[#137333] border border-[#34A853]/30',
    error: 'bg-[#FCE8E6] text-[#C5221F] border border-[#EA4335]/30',
    info: 'bg-[#E8F0FE] text-[#1A73E8] border border-[#4285F4]/30',
  };

  const Icon = type === 'success' ? CheckCircle2 : type === 'error' ? AlertTriangle : Info;

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-5 py-3.5 rounded-full shadow-2xl backdrop-blur-md animate-toastBounce max-w-md ${styles[type]}`}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span className="text-xs font-bold tracking-wide">{message}</span>
      <button onClick={onClose} className="p-1 rounded-full hover:bg-black/10 active:scale-95 transition-all">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
