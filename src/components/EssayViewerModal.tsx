import React, { useEffect } from 'react';
import { Essay } from '../types';

interface EssayViewerModalProps {
  essay: Essay | null;
  onClose: () => void;
  onDownload: (essay: Essay) => void;
}

export const EssayViewerModal: React.FC<EssayViewerModalProps> = ({
  essay,
  onClose,
  onDownload,
}) => {
  useEffect(() => {
    if (!essay) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [essay, onClose]);

  if (!essay) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-light-inverse-surface/60 flex items-center justify-center p-gutter-md sm:p-gutter-lg"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="viewer-modal-title"
        className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh]"
      >
        <header className="flex items-start justify-between gap-gutter-md px-gutter-xl py-gutter-lg border-b border-light-outline-variant bg-light-surface-container-lowest">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded bg-accent-teal-soft text-on-accent-teal-soft">
                {essay.category}
              </span>
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-accent-olive-soft">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  lock_open
                </span>
                <span>Acceso abierto</span>
              </span>
              <span className="font-label text-label-sm text-light-outline tabular-nums">
                {essay.fileMeta}
              </span>
            </div>
            <h2
              id="viewer-modal-title"
              className="font-headline text-headline-md text-light-primary text-balance"
            >
              {essay.title}
            </h2>
            <p className="font-body text-body-md text-accent-teal">
              Por {essay.authorName} · Publicado en {essay.date}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor de ensayo"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container hover:opacity-90 shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="p-gutter-xl bg-light-surface-container-low overflow-y-auto flex-1">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm max-w-3xl mx-auto flex flex-col gap-gutter-lg">
            <div className="border-b border-light-outline-variant pb-gutter-md">
              <p className="font-label text-label-sm text-accent-teal mb-gutter-xs">RESUMEN</p>
              <p className="font-body text-body-md text-light-on-surface-variant italic text-pretty">
                {essay.abstract}
              </p>
            </div>

            {essay.sections.map((sec, idx) => (
              <section key={idx} className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-title-lg text-light-primary">
                  {sec.heading}
                </h3>
                <p className="font-body text-body-lg text-light-on-surface text-pretty leading-relaxed">
                  {sec.text}
                </p>
              </section>
            ))}
          </article>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-xl py-gutter-md bg-light-surface-container-lowest border-t border-light-outline-variant">
          <span className="font-body text-body-md text-light-outline">
            Lectura directa integrada en la página web
          </span>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => onDownload(essay)}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-success text-on-success font-body text-label-lg hover:opacity-90 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>Descargar PDF</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
