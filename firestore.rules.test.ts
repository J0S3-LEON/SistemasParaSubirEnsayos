/**
 * Phase 0 Security Specification Test Suite for Archivo Académico Estudiantil.
 * Documents expected PERMISSION_DENIED outcomes for the "Dirty Dozen" adversarial payloads.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  { id: 1, name: 'Spoofed authorId on essay create', collection: 'essays', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Unverified email creating essay', collection: 'essays', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Shadow ghost field injection', collection: 'essays', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Oversized essay content (>50000 chars)', collection: 'essays', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Invalid document ID poisoning', collection: 'essays', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Client-forged createdAt timestamp', collection: 'essays', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Non-owner updating another student essay', collection: 'essays', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Owner mutating immutable authorId', collection: 'essays', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Non-owner deleting another student essay', collection: 'essays', operation: 'delete', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Cross-user PII read or list on /users', collection: 'users', operation: 'get', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unbounded topics array on /authors', collection: 'authors', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Invalid category enum on /essays', collection: 'essays', operation: 'create', expected: 'PERMISSION_DENIED' }
];
