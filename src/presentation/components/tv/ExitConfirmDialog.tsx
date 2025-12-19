// Exit confirmation dialog for home page back button
import { memo, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LogOut } from 'lucide-react';

interface ExitConfirmDialogProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ExitConfirmDialog = memo(function ExitConfirmDialog({
  isOpen,
  onConfirm,
  onCancel,
}: ExitConfirmDialogProps) {
  const { t } = useTranslation();

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isOpen) return;
    
    if (e.key === 'Escape' || e.key === 'Backspace' || e.keyCode === 10009) {
      e.preventDefault();
      onCancel();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      // Focus is on confirm by default
      const focused = document.activeElement;
      if (focused?.getAttribute('data-action') === 'cancel') {
        onCancel();
      } else {
        onConfirm();
      }
    }
  }, [isOpen, onConfirm, onCancel]);

  useEffect(() => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      // Focus the confirm button
      const confirmBtn = document.querySelector('[data-action="confirm"]') as HTMLButtonElement;
      confirmBtn?.focus();
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-card rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl border border-border animate-in fade-in zoom-in-95 duration-200">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mb-6">
            <LogOut className="w-8 h-8 text-destructive" />
          </div>
          
          <h2 className="text-2xl font-bold mb-2">
            {t('exit.title', 'Exit App')}
          </h2>
          <p className="text-muted-foreground mb-8">
            {t('exit.message', 'Are you sure you want to exit?')}
          </p>
          
          <div className="flex gap-4 w-full">
            <button
              data-action="cancel"
              onClick={onCancel}
              className="flex-1 px-6 py-4 rounded-xl bg-secondary text-secondary-foreground 
                         hover:bg-secondary/80 transition-colors text-lg font-medium
                         focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {t('exit.cancel', 'No')}
            </button>
            <button
              data-action="confirm"
              onClick={onConfirm}
              className="flex-1 px-6 py-4 rounded-xl bg-destructive text-destructive-foreground 
                         hover:bg-destructive/90 transition-colors text-lg font-medium
                         focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {t('exit.confirm', 'Yes, Exit')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});
