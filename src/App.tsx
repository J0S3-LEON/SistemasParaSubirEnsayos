import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ConfirmDialog } from './components/ConfirmDialog';
import { EssayViewerModal } from './components/EssayViewerModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LoginModal } from './components/LoginModal';
import { INITIAL_AUTHORS, INITIAL_ESSAYS } from './data/initialData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { AuthorsPage } from './pages/AuthorsPage';
import { CatalogPage } from './pages/CatalogPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import {
  AuthorProfile,
  ESSAY_LIMITS,
  Essay,
  EssayCategory,
  PageRoute,
} from './types';
import { downloadEssayAsPdf, parseEssaySections } from './utils/pdfDownload';

interface FirestoreEssayDoc {
  authorId: string;
  authorName: string;
  title: string;
  category: EssayCategory;
  date: string;
  fileName: string;
  fileMeta: string;
  abstract: string;
  content: string;
  visibility: 'public';
  createdAt?: Timestamp;
}

interface FirestoreAuthorDoc {
  uid: string;
  name: string;
  career: string;
  bio: string;
  topics: string[];
  visibility: 'public';
  createdAt?: Timestamp;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [selectedAuthorFilter, setSelectedAuthorFilter] = useState<string>('all');

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [firestoreEssays, setFirestoreEssays] = useState<Essay[]>([]);
  const [firestoreAuthors, setFirestoreAuthors] = useState<AuthorProfile[]>([]);

  const [viewingEssay, setViewingEssay] = useState<Essay | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  // Auth listener & automatic profile provisioning
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (user) {
        const displayName = (user.displayName || user.email?.split('@')[0] || 'Estudiante Autor')
          .trim()
          .slice(0, ESSAY_LIMITS.authorNameMax);
        const safeName =
          displayName.length >= ESSAY_LIMITS.authorNameMin ? displayName : 'Estudiante Autor';
        const safeEmail = (user.email || `${user.uid}@estudiante.edu`).slice(0, 200);

        // Ensure private user record exists
        const userRef = doc(db, 'users', user.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: user.uid,
              name: safeName,
              email: safeEmail,
              career: 'Estudiante Investigador',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
        }

        // Ensure public author profile exists
        const authorRef = doc(db, 'authors', user.uid);
        try {
          const authorSnap = await getDoc(authorRef);
          if (!authorSnap.exists()) {
            await setDoc(authorRef, {
              uid: user.uid,
              name: safeName,
              career: 'Estudiante Investigador',
              bio: 'Autor activo en el Archivo Académico Estudiantil, publicando ensayos de acceso abierto.',
              topics: ['Investigación Académica'],
              visibility: 'public',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `authors/${user.uid}`);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Live subscription to public essays
  useEffect(() => {
    if (!authReady) return;
    const essaysQuery = query(
      collection(db, 'essays'),
      where('visibility', '==', 'public'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      essaysQuery,
      (snapshot) => {
        const docs = snapshot.docs
          .map((docSnap) => {
            const data = docSnap.data() as FirestoreEssayDoc;
            return {
              id: docSnap.id,
              authorId: data.authorId,
              authorName: data.authorName,
              title: data.title,
              category: data.category,
              date: data.date,
              fileName: data.fileName,
              fileMeta: data.fileMeta,
              abstract: data.abstract,
              content: data.content,
              sections: parseEssaySections(data.content, data.abstract),
              visibility: data.visibility,
              isSeeded: false,
              _createdAtMs: data.createdAt?.toMillis?.() ?? Date.now(),
            };
          })
          .sort((a, b) => b._createdAtMs - a._createdAtMs)
          .map(({ _createdAtMs, ...essay }) => essay);

        setFirestoreEssays(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'essays');
      }
    );

    return () => unsubscribe();
  }, [authReady]);

  // Live subscription to public author profiles
  useEffect(() => {
    if (!authReady) return;
    const authorsQuery = query(
      collection(db, 'authors'),
      where('visibility', '==', 'public'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      authorsQuery,
      (snapshot) => {
        const docs: AuthorProfile[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as FirestoreAuthorDoc;
          return {
            uid: data.uid,
            name: data.name,
            career: data.career,
            bio: data.bio,
            topics: Array.isArray(data.topics) ? data.topics : [],
            visibility: data.visibility,
            isSeeded: false,
          };
        });
        setFirestoreAuthors(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'authors');
      }
    );

    return () => unsubscribe();
  }, [authReady]);

  const allEssays = useMemo(() => {
    const existingIds = new Set(firestoreEssays.map((e) => e.id));
    return [
      ...firestoreEssays,
      ...INITIAL_ESSAYS.filter((seed) => !existingIds.has(seed.id)),
    ];
  }, [firestoreEssays]);

  const allAuthors = useMemo(() => {
    const existingUids = new Set(firestoreAuthors.map((a) => a.uid));
    return [
      ...firestoreAuthors,
      ...INITIAL_AUTHORS.filter((seed) => !existingUids.has(seed.uid)),
    ];
  }, [firestoreAuthors]);

  const activeAuthorProfile = useMemo(() => {
    if (!firebaseUser) return null;
    return firestoreAuthors.find((a) => a.uid === firebaseUser.uid) ?? null;
  }, [firebaseUser, firestoreAuthors]);

  const currentUser = useMemo(() => {
    if (!firebaseUser) return null;
    return {
      uid: firebaseUser.uid,
      name:
        activeAuthorProfile?.name ||
        firebaseUser.displayName ||
        firebaseUser.email?.split('@')[0] ||
        'Estudiante Autor',
      email: firebaseUser.email || '',
    };
  }, [firebaseUser, activeAuthorProfile]);

  const handleNavigate = (page: PageRoute) => {
    if (page === 'dashboard' && !firebaseUser) {
      setCurrentPage('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoogleLogin = async (emailHint?: string) => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      if (emailHint) {
        googleProvider.setCustomParameters({ login_hint: emailHint });
      }
      const cred = await signInWithPopup(auth, googleProvider);
      setLoginModalOpen(false);
      setCurrentPage('dashboard');
      const name = cred.user.displayName || cred.user.email || 'Estudiante';
      showToast(`Sesión iniciada como ${name}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo completar el inicio de sesión.';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Ventana de acceso cerrada antes de completar el ingreso.');
      } else {
        setAuthError('No se pudo iniciar sesión con Google. Inténtalo nuevamente.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    if (currentPage === 'dashboard') {
      setCurrentPage('home');
    }
    showToast('Sesión cerrada correctamente.');
  };

  const handlePublishEssay = async (input: {
    title: string;
    category: EssayCategory;
    fileName: string;
    fileMeta: string;
    abstract: string;
    content: string;
  }) => {
    if (!firebaseUser || !currentUser) return;
    setIsSubmitting(true);
    const newRef = doc(collection(db, 'essays'));
    const path = `essays/${newRef.id}`;

    try {
      await setDoc(newRef, {
        authorId: firebaseUser.uid,
        authorName: currentUser.name.slice(0, ESSAY_LIMITS.authorNameMax),
        title: input.title.slice(0, ESSAY_LIMITS.titleMax),
        category: input.category,
        date: '2026',
        fileName: input.fileName.slice(0, ESSAY_LIMITS.fileNameMax),
        fileMeta: input.fileMeta.slice(0, ESSAY_LIMITS.fileMetaMax),
        abstract: input.abstract.slice(0, ESSAY_LIMITS.abstractMax),
        content: input.content.slice(0, ESSAY_LIMITS.contentMax),
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setConfirmOpen(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEssay = async (essay: Essay) => {
    if (!firebaseUser || essay.authorId !== firebaseUser.uid || essay.isSeeded) return;
    const path = `essays/${essay.id}`;
    try {
      await deleteDoc(doc(db, 'essays', essay.id));
      showToast('Ensayo eliminado de tu catálogo.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleUpdateProfile = async (input: {
    name: string;
    career: string;
    bio: string;
    topics: string[];
  }) => {
    if (!firebaseUser) return;
    setIsSubmitting(true);
    const authorPath = `authors/${firebaseUser.uid}`;
    const userPath = `users/${firebaseUser.uid}`;

    try {
      await updateDoc(doc(db, 'authors', firebaseUser.uid), {
        name: input.name.slice(0, ESSAY_LIMITS.authorNameMax),
        career: input.career.slice(0, ESSAY_LIMITS.careerMax),
        bio: input.bio.slice(0, ESSAY_LIMITS.bioMax),
        topics: input.topics.slice(0, ESSAY_LIMITS.topicsMax),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        name: input.name.slice(0, ESSAY_LIMITS.authorNameMax),
        career: input.career.slice(0, ESSAY_LIMITS.careerMax),
        updatedAt: serverTimestamp(),
      });
      showToast('Perfil de autor actualizado.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${authorPath} / ${userPath}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadEssay = (essay: Essay) => {
    downloadEssayAsPdf(essay);
    showToast(`Descargando ${essay.fileName} (${essay.fileMeta})`);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        currentUser={currentUser}
        onOpenLogin={() => {
          setAuthError(null);
          setLoginModalOpen(true);
        }}
        onLogout={() => void handleLogout()}
      />

      {currentPage === 'home' && (
        <HomePage
          essays={allEssays}
          currentUser={currentUser}
          onViewEssay={setViewingEssay}
          onDownloadEssay={handleDownloadEssay}
          onNavigate={handleNavigate}
          onOpenLogin={() => {
            setAuthError(null);
            setLoginModalOpen(true);
          }}
          onLogout={() => void handleLogout()}
          onPublishEssay={handlePublishEssay}
          onDeleteEssay={handleDeleteEssay}
          isSubmitting={isSubmitting}
        />
      )}

      {currentPage === 'catalog' && (
        <CatalogPage
          essays={allEssays}
          selectedAuthorFilter={selectedAuthorFilter}
          onSelectAuthorFilter={setSelectedAuthorFilter}
          onViewEssay={setViewingEssay}
          onDownloadEssay={handleDownloadEssay}
        />
      )}

      {currentPage === 'authors' && (
        <AuthorsPage
          authors={allAuthors}
          essays={allEssays}
          currentUser={currentUser}
          onViewAuthorEssays={(authorId) => {
            setSelectedAuthorFilter(authorId);
            handleNavigate('catalog');
          }}
          onManageAccount={() => {
            if (currentUser) {
              handleNavigate('dashboard');
            } else {
              setAuthError(null);
              setLoginModalOpen(true);
            }
          }}
        />
      )}

      {currentPage === 'login' && (
        <LoginPage
          onGoogleLogin={handleGoogleLogin}
          isSigningIn={isSigningIn}
          authError={authError}
        />
      )}

      {currentPage === 'dashboard' && currentUser && (
        <DashboardPage
          currentUser={currentUser}
          authorProfile={activeAuthorProfile}
          essays={allEssays}
          onViewEssay={setViewingEssay}
          onDownloadEssay={handleDownloadEssay}
          onPublishEssay={handlePublishEssay}
          onDeleteEssay={handleDeleteEssay}
          onUpdateProfile={handleUpdateProfile}
          onNavigate={handleNavigate}
          isSubmitting={isSubmitting}
        />
      )}

      <Footer currentPage={currentPage} onNavigate={handleNavigate} />

      {/* Toast feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-6 z-40 flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-header-indigo text-on-header-indigo shadow-lg"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            download_done
          </span>
          <span className="font-body text-label-lg">{toastMessage}</span>
        </div>
      )}

      {/* Essay Viewer Modal */}
      <EssayViewerModal
        essay={viewingEssay}
        onClose={() => setViewingEssay(null)}
        onDownload={handleDownloadEssay}
      />

      {/* Student Login Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onGoogleLogin={handleGoogleLogin}
        onGoToLoginPage={() => handleNavigate('login')}
        isSigningIn={isSigningIn}
        authError={authError}
      />

      {/* Publication Confirmation Popup */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="¡Ensayo publicado!"
        message="El documento ya está disponible en el catálogo público para que cualquier lector lo visualice y descargue."
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
