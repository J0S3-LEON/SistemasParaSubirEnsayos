import React, { useEffect, useState } from 'react';
import { EssayCard } from '../components/EssayCard';
import { ESSAY_CATEGORIES, ESSAY_LIMITS, Essay, EssayCategory, PageRoute } from '../types';

interface HomePageProps {
  essays: Essay[];
  currentUser: { uid: string; name: string; email: string } | null;
  onViewEssay: (essay: Essay) => void;
  onDownloadEssay: (essay: Essay) => void;
  onNavigate: (page: PageRoute) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onPublishEssay: (input: {
    title: string;
    category: EssayCategory;
    fileName: string;
    fileMeta: string;
    abstract: string;
    content: string;
  }) => Promise<void>;
  onDeleteEssay: (essay: Essay) => Promise<void>;
  isSubmitting: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({
  essays,
  currentUser,
  onViewEssay,
  onDownloadEssay,
  onNavigate,
  onOpenLogin,
  onLogout,
  onPublishEssay,
  onDeleteEssay,
  isSubmitting,
}) => {
  const recommended = essays.slice(0, 3);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  // Inline quick upload form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EssayCategory>('Ingeniería Web');
  const [abstract, setAbstract] = useState('');
  const [content, setContent] = useState('');
  const [pickedFileName, setPickedFileName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (recommended.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setCarouselIdx((prev) => (prev + 1) % recommended.length);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [recommended.length, paused]);

  const safeIdx = recommended.length > 0 ? carouselIdx % recommended.length : 0;
  const activeEssay = recommended[safeIdx];

  const ownEssays = currentUser
    ? essays.filter((e) => e.authorId === currentUser.uid)
    : [];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPickedFileName('');
      return;
    }
    setPickedFileName(file.name);
    if (file.type.startsWith('text/') || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string' && reader.result.trim()) {
          setContent(reader.result.trim().slice(0, ESSAY_LIMITS.contentMax));
        }
      };
      reader.readAsText(file);
    }
  };

  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanTitle = title.trim();
    const cleanAbstract = abstract.trim();
    const cleanContent = (content.trim() || cleanAbstract).slice(0, ESSAY_LIMITS.contentMax);

    if (cleanTitle.length < ESSAY_LIMITS.titleMin || cleanTitle.length > ESSAY_LIMITS.titleMax) {
      setFormError(`El título debe tener entre ${ESSAY_LIMITS.titleMin} y ${ESSAY_LIMITS.titleMax} caracteres.`);
      return;
    }
    if (cleanAbstract.length < ESSAY_LIMITS.abstractMin || cleanAbstract.length > ESSAY_LIMITS.abstractMax) {
      setFormError(`El resumen debe tener entre ${ESSAY_LIMITS.abstractMin} y ${ESSAY_LIMITS.abstractMax} caracteres.`);
      return;
    }
    if (cleanContent.length < ESSAY_LIMITS.contentMin) {
      setFormError(`El contenido debe tener al menos ${ESSAY_LIMITS.contentMin} caracteres.`);
      return;
    }

    const fileName =
      pickedFileName ||
      `${cleanTitle
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 28) || 'Ensayo'}.pdf`;

    const estimatedPages = Math.max(1, Math.ceil(cleanContent.length / 1800));
    await onPublishEssay({
      title: cleanTitle,
      category,
      fileName,
      fileMeta: `PDF · ${estimatedPages} págs.`,
      abstract: cleanAbstract,
      content: cleanContent,
    });

    setTitle('');
    setAbstract('');
    setContent('');
    setPickedFileName('');
  };

  return (
    <main className="flex-1">
      {/* Recommended Essays Cover Carousel */}
      <section id="recomendados" className="max-w-6xl mx-auto px-gutter-lg pt-gutter-xl pb-gutter-xl">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-primary text-balance">
              Ensayos recomendados
            </h1>
            <div className="flex items-center">
              <span className="w-10 h-1 bg-accent-teal rounded-l-full" />
              <span className="w-10 h-1 bg-accent-olive rounded-r-full" />
            </div>
          </div>

          {recommended.length > 0 && (
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-light-outline tabular-nums">
                {safeIdx + 1} / {recommended.length}
              </span>
              <button
                type="button"
                aria-label="Ensayo recomendado anterior"
                onClick={() =>
                  setCarouselIdx((prev) => (prev - 1 + recommended.length) % recommended.length)
                }
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                aria-label="Siguiente ensayo recomendado"
                onClick={() => setCarouselIdx((prev) => (prev + 1) % recommended.length)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          )}
        </div>

        {activeEssay && (
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center"
          >
            {/* Left: Editorial Cover Card Preview */}
            <div className="lg:col-span-5">
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between min-h-64 gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded bg-accent-teal-soft text-on-accent-teal-soft">
                    {activeEssay.category}
                  </span>
                  <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-accent-olive-soft">
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      lock_open
                    </span>
                    <span>Acceso abierto</span>
                  </span>
                </div>

                <div className="flex flex-col gap-gutter-sm py-gutter-md border-y border-light-outline-variant">
                  <div className="w-11 h-11 rounded-full bg-accent-olive-soft text-on-accent-olive-soft flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      menu_book
                    </span>
                  </div>
                  <p className="font-headline text-title-lg text-light-primary text-balance">
                    {activeEssay.title}
                  </p>
                </div>

                <div className="flex items-center justify-between font-label text-label-sm text-light-on-surface-variant">
                  <span>{activeEssay.authorName}</span>
                  <span className="tabular-nums">{activeEssay.fileMeta}</span>
                </div>
              </div>
            </div>

            {/* Right: Essay Details & Actions */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded bg-accent-olive-soft text-on-accent-olive-soft font-label text-label-sm">
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    star
                  </span>
                  <span>LECTURA DESTACADA</span>
                </span>
                <span className="font-label text-label-sm text-light-outline tabular-nums">
                  {activeEssay.date}
                </span>
              </div>

              <h2 className="font-headline text-headline-md text-light-primary text-balance">
                {activeEssay.title}
              </h2>

              <p className="font-body text-title-md text-accent-teal">
                Por {activeEssay.authorName}
              </p>

              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                {activeEssay.abstract}
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => onViewEssay(activeEssay)}
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    visibility
                  </span>
                  <span>Visualizar ensayo</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDownloadEssay(activeEssay)}
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-success text-on-success font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    download
                  </span>
                  <span>Descargar PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (currentUser) {
                      onNavigate('dashboard');
                    } else {
                      onOpenLogin();
                    }
                  }}
                  className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-accent-teal hover:underline underline-offset-4 cursor-pointer"
                >
                  <span>¿Eres estudiante? Sube tu ensayo</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>

              {/* Carousel Dots */}
              <div className="flex items-center gap-gutter-sm pt-gutter-xs" role="tablist" aria-label="Seleccionar ensayo recomendado">
                {recommended.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Recomendado ${idx + 1}`}
                    onClick={() => setCarouselIdx(idx)}
                    className={`h-2 rounded-full transition-colors duration-state-change cursor-pointer ${
                      idx === safeIdx
                        ? 'w-8 bg-accent-teal'
                        : 'w-3 bg-light-surface-container-highest'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Inline Student Admin Workspace (visible only when logged in) */}
      {currentUser && (
        <section
          id="student-admin-panel"
          className="max-w-6xl mx-auto px-gutter-lg pb-gutter-xl"
          aria-label="Panel de administración del estudiante"
        >
          <div className="bg-light-surface-container-lowest border border-accent-teal rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-accent-teal">
                  SESIÓN ACTIVA · ADMINISTRACIÓN PERSONAL
                </span>
                <h2 className="font-headline text-headline-md text-light-primary">
                  Panel de {currentUser.name}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Sube nuevos ensayos académicos o administra únicamente los documentos que tú has publicado.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    dashboard
                  </span>
                  <span>Panel completo</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    logout
                  </span>
                  <span>Cerrar sesión</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
              <form
                onSubmit={(e) => void handleQuickSubmit(e)}
                className="lg:col-span-6 flex flex-col gap-gutter-md bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg"
              >
                <h3 className="font-headline text-title-lg text-light-primary flex items-center gap-gutter-xs">
                  <span className="material-symbols-outlined text-accent-teal" aria-hidden="true">
                    publish
                  </span>
                  <span>Subir nuevo ensayo</span>
                </h3>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-lg text-light-on-surface">
                    Título del ensayo
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={ESSAY_LIMITS.titleMax}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej. Arquitectura limpia en aplicaciones educativas"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Área temática
                    </span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as EssayCategory)}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
                    >
                      {ESSAY_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-lg text-light-on-surface">
                      Archivo del documento (PDF)
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={handleFileChange}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface-variant file:mr-gutter-sm file:py-gutter-xs file:px-gutter-sm file:rounded file:border-0 file:bg-accent-teal-soft file:text-on-accent-teal-soft file:font-body file:text-label-lg"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-lg text-light-on-surface">
                    Resumen académico
                  </span>
                  <textarea
                    rows={3}
                    required
                    maxLength={ESSAY_LIMITS.abstractMax}
                    value={abstract}
                    onChange={(e) => setAbstract(e.target.value)}
                    placeholder="Describe brevemente la tesis central, metodología y conclusiones del ensayo..."
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-lg text-light-on-surface">
                    Contenido para lectura en línea
                  </span>
                  <textarea
                    rows={4}
                    maxLength={ESSAY_LIMITS.contentMax}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Pega aquí el texto completo o extracto principal para visualizarlo en el lector web..."
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
                  />
                </label>

                {formError && (
                  <p className="font-body text-body-md text-light-error" role="alert">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end pt-gutter-xs">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      cloud_upload
                    </span>
                    <span>{isSubmitting ? 'Publicando...' : 'Publicar ensayo'}</span>
                  </button>
                </div>
              </form>

              <div className="lg:col-span-6 flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-title-lg text-light-primary">
                    Mis ensayos publicados
                  </h3>
                  <span className="font-label text-label-sm text-light-outline tabular-nums">
                    {ownEssays.length} {ownEssays.length === 1 ? 'documento' : 'documentos'}
                  </span>
                </div>

                {ownEssays.length === 0 ? (
                  <div className="p-gutter-lg rounded-md border border-light-outline-variant bg-light-surface-container-low font-body text-body-md text-light-on-surface-variant">
                    Aún no has publicado ensayos con esta cuenta. Utiliza el formulario para subir tu primer documento.
                  </div>
                ) : (
                  <div className="flex flex-col gap-gutter-sm">
                    {ownEssays.map((essay) => (
                      <div
                        key={essay.id}
                        className="flex items-center justify-between gap-gutter-md p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low"
                      >
                        <div className="flex flex-col gap-gutter-xs min-w-0">
                          <p className="font-body text-title-md text-light-primary truncate">
                            {essay.title}
                          </p>
                          <span className="font-label text-label-sm text-light-outline tabular-nums">
                            {essay.category} · {essay.date}
                          </span>
                        </div>
                        <div className="flex items-center gap-gutter-xs shrink-0">
                          <button
                            type="button"
                            onClick={() => onViewEssay(essay)}
                            aria-label="Visualizar ensayo"
                            className="p-gutter-xs rounded bg-light-primary-container text-light-on-primary-container hover:opacity-90 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              visibility
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteEssay(essay)}
                            aria-label="Eliminar ensayo"
                            className="p-gutter-xs rounded bg-light-error text-light-on-error hover:opacity-90 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              delete
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Recent Publications Grid */}
      <section id="ensayos" className="max-w-6xl mx-auto px-gutter-lg pb-section">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-lg text-light-primary text-balance">
              Publicaciones recientes
            </h2>
            <div className="flex items-center">
              <span className="w-10 h-1 bg-accent-teal rounded-l-full" />
              <span className="w-10 h-1 bg-accent-olive rounded-r-full" />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-accent-teal hover:underline underline-offset-4 cursor-pointer"
          >
            <span>Ver todas las publicaciones</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {essays.slice(0, 3).map((essay) => (
            <EssayCard
              key={essay.id}
              essay={essay}
              onView={onViewEssay}
              onDownload={onDownloadEssay}
            />
          ))}
        </div>
      </section>
    </main>
  );
};
