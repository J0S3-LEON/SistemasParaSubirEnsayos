import React from 'react';
import { Essay } from '../types';

interface EssayCardProps {
  essay: Essay;
  onView: (essay: Essay) => void;
  onDownload: (essay: Essay) => void;
  onDelete?: (essay: Essay) => void;
  variant?: 'public' | 'dashboard';
}

export const EssayCard: React.FC<EssayCardProps> = ({
  essay,
  onView,
  onDownload,
  onDelete,
  variant = 'public',
}) => {
  if (variant === 'dashboard') {
    return (
      <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full">
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
            <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded bg-accent-teal-soft text-on-accent-teal-soft">
              {essay.category}
            </span>
            <span className="font-label text-label-sm text-light-outline tabular-nums">
              {essay.date} · {essay.fileMeta}
            </span>
          </div>
          <h3 className="font-headline text-title-lg text-light-primary text-balance">
            {essay.title}
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {essay.abstract}
          </p>
        </div>

        <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => onView(essay)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              visibility
            </span>
            <span>Visualizar</span>
          </button>
          <button
            type="button"
            onClick={() => onDownload(essay)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-success text-on-success font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            <span>Descargar</span>
          </button>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(essay)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-error text-light-on-error font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                delete
              </span>
              <span>Eliminar</span>
            </button>
          )}
        </footer>
      </article>
    );
  }

  return (
    <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md h-full">
      <div className="flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
          <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded bg-accent-teal-soft text-on-accent-teal-soft">
            {essay.category}
          </span>
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-accent-olive-soft">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              lock_open
            </span>
            <span>Acceso abierto</span>
          </span>
        </div>

        <div className="flex items-start gap-gutter-sm pt-gutter-xs">
          <div className="w-10 h-10 rounded-full bg-accent-olive-soft text-on-accent-olive-soft flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              public
            </span>
          </div>
          <h3 className="font-headline text-title-md text-light-primary text-balance">
            {essay.title}
          </h3>
        </div>

        <div className="flex items-center gap-gutter-xs font-body text-body-md text-light-outline">
          <span className="material-symbols-outlined text-body-md text-accent-teal" aria-hidden="true">
            calendar_today
          </span>
          <span className="tabular-nums">
            {essay.date} · {essay.authorName}
          </span>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          {essay.abstract}
        </p>
      </div>

      <footer className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
        <button
          type="button"
          onClick={() => onView(essay)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-primary-container text-light-on-primary-container font-body text-label-lg rounded hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            visibility
          </span>
          <span>Visualizar</span>
        </button>
        <button
          type="button"
          onClick={() => onDownload(essay)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-success text-on-success font-body text-label-lg rounded hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            download
          </span>
          <span>Descargar</span>
        </button>
      </footer>
    </article>
  );
};
