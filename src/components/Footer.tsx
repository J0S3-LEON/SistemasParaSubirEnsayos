import React from 'react';
import { PageRoute } from '../types';

interface FooterProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ currentPage, onNavigate }) => {
  if (currentPage === 'login') {
    return (
      <footer className="bg-header-indigo text-on-header-indigo py-gutter-lg">
        <div className="max-w-6xl mx-auto px-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md font-body text-body-md text-on-header-indigo/85">
          <span>© 2026 Archivo de Ensayos. Plataforma abierta de publicación estudiantil.</span>
          <span>Acceso exclusivo para subir y gestionar ensayos</span>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-header-indigo text-on-header-indigo">
      <div className="max-w-6xl mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-on-header-indigo/20 pb-gutter-md">
          <p className="font-body text-body-md text-on-header-indigo/90">
            © 2026 Archivo Académico Estudiantil. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="font-body text-body-md text-on-header-indigo underline underline-offset-4 hover:opacity-80 cursor-pointer"
            >
              Mapa del Sitio
            </button>
            <a
              href="#top"
              aria-label="Volver al inicio"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary-container text-light-on-primary-container hover:opacity-90 transition-opacity duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                keyboard_arrow_up
              </span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl font-body text-body-md text-on-header-indigo/85">
          <div className="flex flex-col gap-gutter-xs">
            <p>Plataforma abierta para publicar y leer ensayos académicos.</p>
            <p>Lectura y descarga libre para todo el público.</p>
            <button
              type="button"
              onClick={() => onNavigate('authors')}
              className="text-on-header-indigo underline underline-offset-4 hover:opacity-80 self-start cursor-pointer"
            >
              Directorio de autores
            </button>
            <div className="flex items-center gap-gutter-md pt-gutter-sm text-on-header-indigo/80">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                public
              </span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu_book
              </span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                rss_feed
              </span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                mail
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <p className="font-semibold text-on-header-indigo">Soporte de envíos:</p>
            <p>ensayos@archivodeensayos.org</p>
            <p>Consultas sobre formato PDF y lectura en línea</p>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <p className="font-semibold text-on-header-indigo">Comunidad de autores:</p>
            <p>Publicación abierta para estudiantes</p>
            <p>soporte@archivodeensayos.org</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
