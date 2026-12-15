import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useScrollLock } from '../../hooks/useScrollLock';

interface WorkspaceModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: ReactNode;
}

export function WorkspaceModal({
  isOpen,
  title,
  onClose,
  maxWidthClass = 'max-w-2xl',
  children,
}: WorkspaceModalProps) {
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[70] bg-[#D8F3FF]/65 backdrop-blur-md flex items-start sm:items-center justify-center p-4 overflow-y-auto"
    >
      <div
        className={`card-aero-glass w-full ${maxWidthClass} p-6 window-glide my-auto space-y-4`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#B8DFF2]">
          <h3 className="text-lg font-semibold text-[#0B253A]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="button-glass-tactile w-8 h-8 p-0 rounded-full text-xs"
          >
            ✕
          </button>
        </div>
        <div className="space-y-4">{children}</div>
      </div>
    </div>,
    document.body
  );
}