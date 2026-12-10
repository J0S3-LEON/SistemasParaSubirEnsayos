import { AuthorProfile, Essay } from '../types';

export const INITIAL_AUTHORS: AuthorProfile[] = [
  {
    uid: 'jose',
    name: 'José León Cárdenas',
    career: 'Ingeniería de Sistemas',
    bio: 'Investiga accesibilidad web (WCAG 2.2), arquitecturas modulares ligeras y seguridad básica en sistemas de publicación académica estudiantil.',
    topics: ['Ingeniería Web', 'Accesibilidad'],
    visibility: 'public',
    isSeeded: true,
  },
  {
    uid: 'lucia',
    name: 'Lucía Mendoza Paredes',
    career: 'Humanidades Digitales',
    bio: 'Especializada en ética algorítmica, evaluación automatizada en educación superior y hábitos de lectura digital crítica.',
    topics: ['Ética y Sociedad', 'Educación Digital'],
    visibility: 'public',
    isSeeded: true,
  },
];

export const INITIAL_ESSAYS: Essay[] = [
  {
    id: 'ess-1',
    authorId: 'jose',
    authorName: 'José León Cárdenas',
    title: 'Accesibilidad web en portales universitarios de código abierto',
    category: 'Ingeniería Web',
    date: '04 dic 2026',
    fileName: 'Accesibilidad_Web_Jose_Leon.pdf',
    fileMeta: 'PDF · 9 págs.',
    abstract:
      'Análisis comparativo del cumplimiento de las pautas WCAG 2.2 en repositorios académicos estudiantiles, proponiendo patrones de contraste y navegación por teclado sin dependencias pesadas.',
    sections: [
      {
        heading: '1. Introducción',
        text: 'Los portales académicos construidos por estudiantes suelen priorizar la entrega funcional rápida por encima de la accesibilidad estructural. Garantizar que cualquier lector pueda consultar ensayos mediante lectores de pantalla o navegación por teclado es un requisito esencial de inclusión.',
      },
      {
        heading: '2. Metodología de evaluación',
        text: 'Se auditaron doce sitios web de repositorios estudiantiles evaluando jerarquía semántica HTML5, contraste cromático mínimo de 4.5:1 en texto funcional y soporte de foco visible en controles interactivos.',
      },
      {
        heading: '3. Conclusiones',
        text: 'La adopción de tokens de color validados y modales nativos reduce en un 68 % las barreras de lectura sin incrementar la complejidad del mantenimiento.',
      },
    ],
    visibility: 'public',
    isSeeded: true,
  },
  {
    id: 'ess-2',
    authorId: 'lucia',
    authorName: 'Lucía Mendoza Paredes',
    title: 'Ética algorítmica y evaluación automatizada en la educación superior',
    category: 'Ética y Sociedad',
    date: '2026',
    fileName: 'Etica_Algoritmica_Lucia_Mendoza.pdf',
    fileMeta: 'PDF · 12 págs.',
    abstract:
      'Reflexión crítica sobre el uso de modelos de lenguaje en la retroalimentación de ensayos universitarios y los criterios de transparencia necesarios.',
    sections: [
      {
        heading: '1. Planteamiento',
        text: 'La incorporación acelerada de sistemas automatizados para calificar redacción académica plantea interrogantes sobre sesgos lingüísticos y pérdida de diálogo formativo.',
      },
      {
        heading: '2. Transparencia',
        text: 'Proponemos un marco de declaratoria abierta donde cada ensayo publicado documente las herramientas de apoyo utilizadas.',
      },
    ],
    visibility: 'public',
    isSeeded: true,
  },
  {
    id: 'ess-3',
    authorId: 'jose',
    authorName: 'José León Cárdenas',
    title: 'Arquitectura modular sin frameworks para aplicaciones web ligeras',
    category: 'Ingeniería Web',
    date: '2026',
    fileName: 'Arquitectura_Modular_Jose_Leon.pdf',
    fileMeta: 'PDF · 7 págs.',
    abstract:
      'Estudio práctico sobre cómo estructurar interfaces rápidas y mantenibles con HTML5, CSS moderno y JavaScript nativo en redes universitarias.',
    sections: [
      {
        heading: '1. Contexto técnico',
        text: 'En repositorios de lectura documental, la latencia inicial determina si un usuario abandona la consulta desde dispositivos móviles.',
      },
      {
        heading: '2. Resultados',
        text: 'Al eliminar dependencias innecesarias, el tiempo hasta el primer renderizado útil descendió por debajo de los 300 milisegundos.',
      },
    ],
    visibility: 'public',
    isSeeded: true,
  },
  {
    id: 'ess-4',
    authorId: 'lucia',
    authorName: 'Lucía Mendoza Paredes',
    title: 'Lectura digital crítica frente a la fragmentación informativa',
    category: 'Educación Digital',
    date: '2026',
    fileName: 'Lectura_Digital_Critica_Lucia_Mendoza.pdf',
    fileMeta: 'PDF · 10 págs.',
    abstract:
      'Ensayo sobre hábitos de lectura profunda en entornos web y diseño tipográfico limpio.',
    sections: [
      {
        heading: '1. Atención en pantalla',
        text: 'Limitar el ancho de línea entre 45 y 75 caracteres mejora la retención de argumentos complejos y reduce la fatiga visual en lectores universitarios.',
      },
    ],
    visibility: 'public',
    isSeeded: true,
  },
  {
    id: 'ess-5',
    authorId: 'jose',
    authorName: 'José León Cárdenas',
    title: 'Patrones de seguridad básica en sistemas de publicación estudiantil',
    category: 'Inteligencia Artificial',
    date: '2026',
    fileName: 'Seguridad_Publicacion_Jose_Leon.pdf',
    fileMeta: 'PDF · 8 págs.',
    abstract:
      'Revisión de buenas prácticas para separar el acceso público de consulta de las rutas autenticadas.',
    sections: [
      {
        heading: '1. Separación de roles',
        text: 'Separar lectura abierta y administración garantiza acceso sin fricción al público mientras protege la integridad de los documentos publicados por cada autor.',
      },
    ],
    visibility: 'public',
    isSeeded: true,
  },
];
