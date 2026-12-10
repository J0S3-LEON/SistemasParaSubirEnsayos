import React, { useState } from 'react';

interface LoginPageProps {
  onGoogleLogin: (emailHint?: string) => Promise<void>;
  isSigningIn: boolean;
  authError: string | null;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onGoogleLogin,
  isSigningIn,
  authError,
}) => {
  const [emailHint, setEmailHint] = useState('');
  const [showHelp, setShowHelp] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void onGoogleLogin(emailHint.trim() || undefined);
  };

  return (
    <main className="flex-1 flex items-center justify-center px-gutter-lg py-section">
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm max-w-md w-full flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="inline-flex items-center gap-gutter-xs self-start px-gutter-sm py-gutter-xs rounded bg-accent-teal-soft text-on-accent-teal-soft font-label text-label-sm">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              lock
            </span>
            <span>ACCESO PARA AUTORES</span>
          </span>
          <h1 className="font-headline text-headline-lg text-light-primary">Iniciar sesión</h1>
          <div className="flex items-center">
            <span className="w-10 h-1 bg-accent-teal rounded-l-full" />
            <span className="w-10 h-1 bg-accent-olive rounded-r-full" />
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant pt-gutter-xs">
            Ingresa con tu cuenta de Google institucional o personal para subir y administrar tus ensayos académicos. El público puede leer y descargar sin iniciar sesión.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-lg text-light-on-surface">
              Correo electrónico institucional (opcional)
            </span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined absolute left-gutter-md text-light-outline pointer-events-none"
                aria-hidden="true"
              >
                mail
              </span>
              <input
                type="email"
                value={emailHint}
                onChange={(e) => setEmailHint(e.target.value)}
                placeholder="nombre@correo.com"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
              />
            </div>
          </label>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowHelp((prev) => !prev)}
              className="font-body text-body-md text-accent-teal hover:underline underline-offset-4 cursor-pointer"
            >
              ¿Olvidaste tus credenciales?
            </button>
          </div>

          {showHelp && (
            <p className="font-body text-body-md text-light-on-surface-variant bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-sm">
              Si tienes problemas para acceder con tu cuenta universitaria, escribe a{' '}
              <span className="text-accent-teal">soporte@archivodeensayos.org</span> desde tu correo registrado.
            </p>
          )}

          {authError && (
            <p className="font-body text-body-md text-light-error" role="alert">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSigningIn}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              login
            </span>
            <span>{isSigningIn ? 'Conectando con Google...' : 'Ingresar a mi panel con Google'}</span>
          </button>
        </form>
      </div>
    </main>
  );
};
