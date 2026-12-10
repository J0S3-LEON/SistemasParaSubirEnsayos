import React from 'react';
import { PageRoute } from '../types';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  currentUser: { uid: string; name: string; email: string } | null;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  currentUser,
  onOpenLogin,
  onLogout,
}) => {
  if (currentPage === 'login') {
    return (
      <header className="bg-header-indigo text-on-header-indigo shadow-sm">
        <div className="max-w-6xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-headline text-headline-md text-on-header-indigo tracking-tight hover:opacity-90 transition-opacity duration-state-change text-left cursor-pointer"
          >
            Archivo de Ensayos
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-on-header-indigo/90 hover:text-on-header-indigo hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Volver al portal público</span>
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-header-indigo text-on-header-indigo sticky top-0 z-30 shadow-sm">
      <div className="max-w-6xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-headline text-headline-md text-on-header-indigo tracking-tight hover:opacity-90 transition-opacity duration-state-change text-left cursor-pointer"
          >
            Archivo de Ensayos
          </button>

          {currentPage === 'dashboard' && currentUser ? (
            <div className="flex flex-wrap items-center gap-gutter-md font-body text-body-md text-on-header-indigo/80">
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  verified_user
                </span>
                <span>Sesión activa · {currentUser.name}</span>
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-gutter-md font-body text-body-md text-on-header-indigo/80">
              <span className="inline-flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  menu_book
                </span>
                <span>Lectura abierta al público</span>
              </span>
              <span className="hidden sm:inline text-on-header-indigo/40">·</span>
              <span className="hidden sm:inline-flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  edit_note
                </span>
                <span>Publicación de ensayos estudiantiles</span>
              </span>
            </div>
          )}
        </div>

        <nav aria-label="Navegación principal" className="flex flex-wrap items-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-current={currentPage === 'home' ? 'page' : undefined}
            className={`font-body text-label-lg cursor-pointer whitespace-nowrap transition-colors duration-state-change ${
              currentPage === 'home'
                ? 'text-on-header-indigo font-semibold underline underline-offset-4'
                : 'text-on-header-indigo/85 hover:text-on-header-indigo hover:underline underline-offset-4'
            }`}
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            aria-current={currentPage === 'catalog' ? 'page' : undefined}
            className={`font-body text-label-lg cursor-pointer whitespace-nowrap transition-colors duration-state-change ${
              currentPage === 'catalog'
                ? 'text-on-header-indigo font-semibold underline underline-offset-4'
                : 'text-on-header-indigo/85 hover:text-on-header-indigo hover:underline underline-offset-4'
            }`}
          >
            Ensayos
          </button>
          <button
            type="button"
            onClick={() => onNavigate('authors')}
            aria-current={currentPage === 'authors' ? 'page' : undefined}
            className={`font-body text-label-lg cursor-pointer whitespace-nowrap transition-colors duration-state-change ${
              currentPage === 'authors'
                ? 'text-on-header-indigo font-semibold underline underline-offset-4'
                : 'text-on-header-indigo/85 hover:text-on-header-indigo hover:underline underline-offset-4'
            }`}
          >
            Estudiantes
          </button>

          <div className="flex items-center gap-gutter-sm">
            {currentUser ? (
              currentPage === 'dashboard' ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    logout
                  </span>
                  <span>Cerrar sesión</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    person
                  </span>
                  <span>{currentUser.name}</span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  login
                </span>
                <span>Acceso estudiantes</span>
              </button>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};
