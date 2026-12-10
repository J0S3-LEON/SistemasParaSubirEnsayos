import React, { useMemo, useState } from 'react';
import { EssayCard } from '../components/EssayCard';
import {
  AuthorProfile,
  ESSAY_CATEGORIES,
  ESSAY_LIMITS,
  Essay,
  EssayCategory,
  PageRoute,
} from '../types';

interface DashboardPageProps {
  currentUser: { uid: string; name: string; email: string };
  authorProfile: AuthorProfile | null;
  essays: Essay[];
  onViewEssay: (essay: Essay) => void;
  onDownloadEssay: (essay: Essay) => void;
  onPublishEssay: (input: {
    title: string;
    category: EssayCategory;
    fileName: string;
    fileMeta: string;
    abstract: string;
    content: string;
  }) => Promise<void>;
  onDeleteEssay: (essay: Essay) => Promise<void>;
  onUpdateProfile: (input: {
    name: string;
    career: string;
    bio: string;
    topics: string[];
  }) => Promise<void>;
  onNavigate: (page: PageRoute) => void;
  isSubmitting: boolean;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  currentUser,
  authorProfile,
  essays,
  onViewEssay,
  onDownloadEssay,
  onPublishEssay,
  onDeleteEssay,
  onUpdateProfile,
  onNavigate,
  isSubmitting,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EssayCategory>('Ingeniería Web');
  const [abstract, setAbstract] = useState('');
  const [content, setContent] = useState('');
  const [pickedFileName, setPickedFileName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [searchQ, setSearchQ] = useState('');

  // Optional author profile editor state
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(authorProfile?.name || currentUser.name);
  const [profileCareer, setProfileCareer] = useState(
    authorProfile?.career || 'Estudiante Investigador'
  );
  const [profileBio, setProfileBio] = useState(
    authorProfile?.bio ||
      'Autor activo en el Archivo Académico Estudiantil, publicando ensayos de acceso abierto.'
  );
  const [profileTopicsText, setProfileTopicsText] = useState(
    (authorProfile?.topics || ['Ingeniería Web', 'Investigación']).join(', ')
  );

  const initials =
    currentUser.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('') || 'EA';

  const ownAll = useMemo(
    () => essays.filter((e) => e.authorId === currentUser.uid),
    [essays, currentUser.uid]
  );

  const ownFiltered = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return ownAll;
    return ownAll.filter(
      (e) => e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)
    );
  }, [ownAll, searchQ]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const cleanTitle = title.trim();
    const cleanAbstract = abstract.trim();
    const cleanContent = (content.trim() || cleanAbstract).slice(0, ESSAY_LIMITS.contentMax);

    if (cleanTitle.length < ESSAY_LIMITS.titleMin || cleanTitle.length > ESSAY_LIMITS.titleMax) {
      setFormError(`El título debe tener entre ${ESSAY_LIMITS.titleMin} y ${ESSAY_LIMITS.titleMax} caracteres.`);
      return;
    }
    if (
      cleanAbstract.length < ESSAY_LIMITS.abstractMin ||
      cleanAbstract.length > ESSAY_LIMITS.abstractMax
    ) {
      setFormError(`El resumen debe tener entre ${ESSAY_LIMITS.abstractMin} y ${ESSAY_LIMITS.abstractMax} caracteres.`);
      return;
    }
    if (cleanContent.length < ESSAY_LIMITS.contentMin) {
      setFormError(`El texto completo debe tener al menos ${ESSAY_LIMITS.contentMin} caracteres.`);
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

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = profileName.trim();
    const cleanCareer = profileCareer.trim();
    const cleanBio = profileBio.trim().slice(0, ESSAY_LIMITS.bioMax);
    const topics = profileTopicsText
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length >= 2 && t.length <= 60)
      .slice(0, ESSAY_LIMITS.topicsMax);

    if (cleanName.length < ESSAY_LIMITS.authorNameMin) return;
    if (cleanCareer.length < ESSAY_LIMITS.careerMin) return;

    await onUpdateProfile({
      name: cleanName,
      career: cleanCareer,
      bio: cleanBio,
      topics,
    });
    setEditingProfile(false);
  };

  return (
    <main className="flex-1">
      {/* 2-Column Hero */}
      <section className="max-w-6xl mx-auto px-gutter-lg pt-gutter-xl pb-gutter-xl">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <span className="inline-flex items-center gap-gutter-xs self-start px-gutter-md py-gutter-xs rounded-full bg-accent-teal-soft text-on-accent-teal-soft font-label text-label-sm">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                edit_document
              </span>
              <span>ESPACIO DE PUBLICACIÓN</span>
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-primary text-balance">
              Hola, {currentUser.name}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Sube nuevos ensayos académicos, organiza tus publicaciones y deja que cualquier visitante pueda leerlas en línea o descargarlas.
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <a
                href="#subir-ensayo"
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  upload_file
                </span>
                <span>Subir nuevo ensayo</span>
              </a>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  article
                </span>
                <span>Ver catálogo público</span>
              </button>
            </div>
          </div>

          {/* Right: Author profile & community summary cards */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-gutter-md">
            <div className="bg-light-surface-container-low border border-accent-teal rounded-md p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                <div className="flex items-start gap-gutter-md min-w-0 flex-1">
                  <div className="w-11 h-11 rounded-full bg-accent-teal-soft text-on-accent-teal-soft flex items-center justify-center font-headline text-title-md shrink-0">
                    {initials}
                  </div>
                  <div className="flex flex-col gap-gutter-xs min-w-0">
                    <h2 className="font-body text-title-md text-light-primary truncate">
                      {currentUser.name}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant truncate">
                      {currentUser.email}
                    </p>
                  </div>
                </div>
                <span className="font-label text-label-sm text-on-accent-teal-soft bg-accent-teal-soft px-gutter-sm py-gutter-xs rounded-full tabular-nums shrink-0">
                  {ownAll.length} {ownAll.length === 1 ? 'ensayo' : 'ensayos'}
                </span>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  className="font-body text-body-md text-accent-teal hover:underline underline-offset-4 cursor-pointer"
                >
                  {editingProfile ? 'Cerrar edición de perfil' : 'Editar perfil de autor'}
                </button>
              </div>

              {editingProfile && (
                <form
                  onSubmit={(e) => void handleProfileSave(e)}
                  className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm"
                >
                  <input
                    type="text"
                    required
                    maxLength={ESSAY_LIMITS.authorNameMax}
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Nombre completo"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface"
                  />
                  <input
                    type="text"
                    required
                    maxLength={ESSAY_LIMITS.careerMax}
                    value={profileCareer}
                    onChange={(e) => setProfileCareer(e.target.value)}
                    placeholder="Carrera o especialidad"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface"
                  />
                  <textarea
                    rows={2}
                    maxLength={ESSAY_LIMITS.bioMax}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    placeholder="Breve reseña académica..."
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface"
                  />
                  <input
                    type="text"
                    value={profileTopicsText}
                    onChange={(e) => setProfileTopicsText(e.target.value)}
                    placeholder="Temas separados por coma (máx. 5)"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-gutter-md py-gutter-xs rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 cursor-pointer"
                    >
                      Guardar perfil
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-wrap items-start justify-between gap-gutter-sm">
              <div className="flex items-start gap-gutter-md min-w-0 flex-1">
                <div className="w-11 h-11 rounded-full bg-accent-olive-soft text-on-accent-olive-soft flex items-center justify-center font-headline text-title-md shrink-0">
                  <span className="material-symbols-outlined" aria-hidden="true">
                    public
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <h2 className="font-body text-title-md text-light-primary">Archivo abierto</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Ensayos publicados por la comunidad estudiantil
                  </p>
                </div>
              </div>
              <span className="font-label text-label-sm text-on-accent-olive-soft bg-accent-olive-soft px-gutter-sm py-gutter-xs rounded-full tabular-nums shrink-0">
                {essays.length} {essays.length === 1 ? 'ensayo' : 'ensayos'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Upload Essay Section */}
      <section id="subir-ensayo" className="max-w-6xl mx-auto px-gutter-lg pb-gutter-xl">
        <div className="flex flex-col gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-lg text-light-primary">
            Subir y publicar ensayo
          </h2>
          <div className="flex items-center">
            <span className="w-10 h-1 bg-accent-teal rounded-l-full" />
            <span className="w-10 h-1 bg-accent-olive rounded-r-full" />
          </div>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"
        >
          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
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
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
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
                  Archivo PDF / Documento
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
                placeholder="Describe la tesis central, metodología y hallazgos..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
              />
            </label>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs flex-1">
              <span className="font-body text-label-lg text-light-on-surface">
                Texto completo para el visor web
              </span>
              <textarea
                rows={7}
                maxLength={ESSAY_LIMITS.contentMax}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Pega aquí el contenido del ensayo para que el público pueda leerlo en la página..."
                className="w-full flex-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
              />
            </label>

            {formError && (
              <p className="font-body text-body-md text-light-error" role="alert">
                {formError}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded bg-light-primary-container text-light-on-primary-container font-body text-label-lg hover:opacity-90 transition-opacity duration-state-change disabled:opacity-60 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  cloud_upload
                </span>
                <span>{isSubmitting ? 'Publicando...' : 'Publicar ensayo'}</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Published Essays Section */}
      <section className="max-w-6xl mx-auto px-gutter-lg pb-section">
        <div className="flex flex-col gap-gutter-sm mb-gutter-lg">
          <h2 className="font-headline text-headline-lg text-light-primary">
            Mis ensayos publicados
          </h2>
          <div className="flex items-center">
            <span className="w-10 h-1 bg-accent-teal rounded-l-full" />
            <span className="w-10 h-1 bg-accent-olive rounded-r-full" />
          </div>
        </div>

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
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Buscar entre mis ensayos..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-accent-teal focus:outline-none focus:ring-1 focus:ring-accent-teal"
            />
          </div>
          <span className="font-label text-label-sm px-gutter-md py-gutter-xs rounded-full bg-accent-olive-soft text-on-accent-olive-soft tabular-nums">
            {ownFiltered.length} {ownFiltered.length === 1 ? 'ensayo' : 'ensayos'}
          </span>
        </div>

        {ownFiltered.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            Aún no has publicado ensayos con esta cuenta. Usa el formulario superior para subir tu primer documento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            {ownFiltered.map((essay) => (
              <EssayCard
                key={essay.id}
                essay={essay}
                variant="dashboard"
                onView={onViewEssay}
                onDownload={onDownloadEssay}
                onDelete={(item) => void onDeleteEssay(item)}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
