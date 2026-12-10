import React, { useEffect, useState } from 'react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoogleLogin: (emailHint?: string) => Promise<void>;
  onGoToLoginPage: () => void;
  isSigningIn: boolean;
  authError: string | null;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onGoogleLogin,
  onGoToLoginPage,
  isSigningIn,
  authError,
}) => {
  const [emailHint, setEmailHint] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void onGoogleLogin(emailHint.trim() || undefined);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-inverse-surface/60 flex items-center justify-center p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-modal-title"
        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl p-0 max-w-md w-full overflow-hidden"
      >
        <header className="flex items-start justify-between gap-gutter-md p-gutter-lg border-b border-light-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="login-modal-title" className="font-headline text-title-lg text-light-primary">
              Inicio de sesión estudiantil
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Exclusivo para que cada estudiante publique y administre sus ensayos.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar inicio de sesión"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container hover:opacity-90 shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-accent-teal">
              AUTENTICACIÓN VERIFICADA DE ESTUDIANTES
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Ingresa con tu cuenta de Google institucional o personal para publicar y administrar tus propios ensayos.
            </p>
            <button
              type="button"
              disabled={isSigningIn}
              onClick={() => void onGoogleLogin(emailHint.trim() || undefined)}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                login
              </span>
              <span>{isSigningIn ? 'Conectando...' : 'Ingresar con Google'}</span>
            </button>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-lg text-light-on-surface">
              Correo institucional (opcional como sugerencia)
            </span>
            <input
              type="email"
              value={emailHint}
              onChange={(e) => setEmailHint(e.target.value)}
              placeholder="nombre@universidad.edu"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
            />
          </label>

          {authError && (
            <p className="font-body text-body-md text-light-error" role="alert">
              {authError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToLoginPage();
              }}
              className="font-body text-body-md text-accent-teal hover:underline underline-offset-4 cursor-pointer"
            >
              Ir a página completa de acceso
            </button>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSigningIn}
                className="px-gutter-lg py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                Ingresar al panel
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
