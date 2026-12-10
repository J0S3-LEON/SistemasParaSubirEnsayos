import React, { useEffect } from 'react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-popup-title"
        aria-describedby="confirm-popup-body"
        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl p-gutter-xl max-w-sm w-full text-center"
      >
        <header className="flex flex-col items-center gap-gutter-sm mb-gutter-md">
          <span
            className="material-symbols-outlined text-headline-lg text-on-accent-olive-soft"
            aria-hidden="true"
          >
            check_circle
          </span>
          <h2 id="confirm-popup-title" className="font-headline text-title-lg text-light-primary">
            {title}
          </h2>
        </header>
        <div id="confirm-popup-body" className="mb-gutter-lg">
          <p className="font-body text-body-md text-light-on-surface-variant">{message}</p>
        </div>
        <footer className="flex justify-center">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-xl py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 cursor-pointer"
          >
            Aceptar
          </button>
        </footer>
      </div>
    </div>
  );
};
