import React from 'react';
import { AuthorProfile, Essay } from '../types';

interface AuthorsPageProps {
  authors: AuthorProfile[];
  essays: Essay[];
  currentUser: { uid: string; name: string; email: string } | null;
  onViewAuthorEssays: (authorId: string) => void;
  onManageAccount: () => void;
}

export const AuthorsPage: React.FC<AuthorsPageProps> = ({
  authors,
  essays,
  currentUser,
  onViewAuthorEssays,
  onManageAccount,
}) => {
  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'EA';

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-lg py-gutter-xl">
      <div className="flex flex-col gap-gutter-sm mb-gutter-xl">
        <h1 className="font-headline text-headline-lg text-light-primary text-balance">
          Estudiantes autores
        </h1>
        <div className="flex items-center">
          <span className="w-10 h-1 bg-accent-teal rounded-l-full" />
          <span className="w-10 h-1 bg-accent-olive rounded-r-full" />
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
          Cada estudiante administra su propia colección de ensayos académicos desde su sesión personal, manteniendo acceso abierto para todo el público.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl items-stretch">
        {authors.map((author, idx) => {
          const essayCount = essays.filter((e) => e.authorId === author.uid).length;
          const isEven = idx % 2 === 0;
          const isCurrentUser = currentUser?.uid === author.uid;

          return (
            <article
              key={author.uid}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col justify-between gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center font-headline text-title-lg shrink-0 ${
                        isEven
                          ? 'bg-accent-teal-soft text-on-accent-teal-soft'
                          : 'bg-accent-olive-soft text-on-accent-olive-soft'
                      }`}
                    >
                      {getInitials(author.name)}
                    </div>
                    <div>
                      <h2 className="font-headline text-headline-md text-light-primary">
                        {author.name}
                      </h2>
                      <p className="font-body text-body-md text-accent-teal">
                        {author.career}
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-accent-olive-soft text-on-accent-olive-soft tabular-nums shrink-0">
                    {essayCount} {essayCount === 1 ? 'ensayo' : 'ensayos'}
                  </span>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {author.bio}
                </p>

                <div className="flex flex-wrap gap-gutter-xs">
                  {author.topics.map((topic) => (
                    <span
                      key={topic}
                      className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded bg-accent-teal-soft text-on-accent-teal-soft"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => onViewAuthorEssays(author.uid)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    article
                  </span>
                  <span>Ver sus ensayos</span>
                </button>
                <button
                  type="button"
                  onClick={onManageAccount}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    admin_panel_settings
                  </span>
                  <span>{isCurrentUser ? 'Ir a mi panel' : 'Administrar cuenta'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
};
