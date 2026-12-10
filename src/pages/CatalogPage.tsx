import React, { useMemo, useState } from 'react';
import { EssayCard } from '../components/EssayCard';
import { Essay } from '../types';

interface CatalogPageProps {
  essays: Essay[];
  selectedAuthorFilter: string;
  onSelectAuthorFilter: (authorId: string) => void;
  onViewEssay: (essay: Essay) => void;
  onDownloadEssay: (essay: Essay) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({
  essays,
  selectedAuthorFilter,
  onSelectAuthorFilter,
  onViewEssay,
  onDownloadEssay,
}) => {
  const [query, setQuery] = useState('');

  const authorsList = useMemo(() => {
    const map = new Map<string, string>();
    for (const essay of essays) {
      if (!map.has(essay.authorId)) {
        map.set(essay.authorId, essay.authorName);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [essays]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return essays.filter((item) => {
      const okAuthor =
        selectedAuthorFilter === 'all' || item.authorId === selectedAuthorFilter;
      const okQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.abstract.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q);
      return okAuthor && okQuery;
    });
  }, [essays, selectedAuthorFilter, query]);

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-lg py-gutter-xl">
      <div className="flex flex-col gap-gutter-sm mb-gutter-lg">
        <h1 className="font-headline text-headline-lg text-light-primary text-balance">
          Catálogo completo de ensayos
        </h1>
        <div className="flex items-center">
          <span className="w-10 h-1 bg-accent-teal rounded-l-full" />
          <span className="w-10 h-1 bg-accent-olive rounded-r-full" />
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Filtra por estudiante o busca por título y área temática. Todos los documentos pueden leerse en línea o descargarse libremente.
        </p>
      </div>

      {/* Search & Author Filters */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md mb-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md shadow-sm">
        <div className="relative flex-1 min-w-64">
          <span
            className="material-symbols-outlined absolute left-gutter-md top-1/2 -translate-y-1/2 text-light-outline pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar ensayo por título, tema o resumen..."
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
          />
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Filtrar por estudiante">
          <button
            type="button"
            onClick={() => onSelectAuthorFilter('all')}
            className={`px-gutter-md py-gutter-sm rounded font-body text-label-lg cursor-pointer transition-opacity duration-state-change ${
              selectedAuthorFilter === 'all'
                ? 'bg-light-primary-container text-light-on-primary-container'
                : 'bg-light-primary-container/80 text-light-on-primary-container hover:opacity-90'
            }`}
          >
            Todos
          </button>
          {authorsList.map((author) => (
            <button
              key={author.id}
              type="button"
              onClick={() => onSelectAuthorFilter(author.id)}
              className={`px-gutter-md py-gutter-sm rounded font-body text-label-lg cursor-pointer transition-opacity duration-state-change ${
                selectedAuthorFilter === author.id
                  ? 'bg-light-primary-container text-light-on-primary-container'
                  : 'bg-light-primary-container/80 text-light-on-primary-container hover:opacity-90'
              }`}
            >
              {author.name}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center">
          <span
            className="material-symbols-outlined text-headline-lg text-light-outline mb-gutter-sm"
            aria-hidden="true"
          >
            find_in_page
          </span>
          <p className="font-headline text-title-lg text-light-primary mb-gutter-xs">
            No se encontraron ensayos
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Prueba con otro término de búsqueda o selecciona &quot;Todos&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {filtered.map((essay) => (
            <EssayCard
              key={essay.id}
              essay={essay}
              onView={onViewEssay}
              onDownload={onDownloadEssay}
            />
          ))}
        </div>
      )}
    </main>
  );
};
