export type EssayCategory =
  | 'Ingeniería Web'
  | 'Ética y Sociedad'
  | 'Educación Digital'
  | 'Inteligencia Artificial';

export const ESSAY_CATEGORIES: EssayCategory[] = [
  'Ingeniería Web',
  'Ética y Sociedad',
  'Educación Digital',
  'Inteligencia Artificial',
];

export const ESSAY_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMax: 128,
  authorNameMin: 2,
  authorNameMax: 120,
  titleMin: 3,
  titleMax: 200,
  dateMin: 4,
  dateMax: 32,
  fileNameMin: 3,
  fileNameMax: 180,
  fileMetaMin: 3,
  fileMetaMax: 64,
  abstractMin: 10,
  abstractMax: 1200,
  contentMin: 10,
  contentMax: 50000,
  careerMin: 2,
  careerMax: 120,
  bioMax: 500,
  topicsMax: 5,
} as const;

export interface EssaySection {
  heading: string;
  text: string;
}

export interface Essay {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  category: EssayCategory;
  date: string;
  fileName: string;
  fileMeta: string;
  abstract: string;
  content?: string;
  sections: EssaySection[];
  visibility: 'public';
  isSeeded?: boolean;
}

export interface AuthorProfile {
  uid: string;
  name: string;
  career: string;
  bio: string;
  topics: string[];
  visibility: 'public';
  isSeeded?: boolean;
}

export type PageRoute = 'home' | 'catalog' | 'authors' | 'login' | 'dashboard';
