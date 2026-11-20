import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'bodega_search_history';
const MAX_ITEMS = 4;

type Listener = () => void;

let items: string[] = loadInitial();

function loadInitial(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    return [];
  }
}

function persist(next: string[]): void {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Almacenamiento no disponible: se mantiene el historial en memoria.
  }
  listeners.forEach((listener) => listener());
}

const listeners = new Set<Listener>();

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = (): string[] => items;

function commit(raw: string): void {
  const t = raw.trim();
  if (!t) return;
  if (items.includes(t)) return;
  // No registrar términos que ya estén contenidos en una búsqueda guardada:
  // al borrar o reducir el texto de una búsqueda no debe crearse una nueva entrada.
  if (items.some((x) => x.includes(t))) return;
  const rest = items.filter((x) => x !== t);
  rest.push(t);
  persist(rest.slice(-MAX_ITEMS));
}

function removeItem(t: string): void {
  persist(items.filter((x) => x !== t));
}

export type SearchHistory = {
  items: string[];
  add: (q: string) => void;
  remove: (q: string) => void;
};

export function useSearchHistory(query: string): SearchHistory {
  const history = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const commitRef = useRef(commit);
  useEffect(() => {
    commitRef.current = commit;
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => commitRef.current(query), 1000);
    return () => window.clearTimeout(timer);
  }, [query]);

  const add = useCallback((q: string) => {
    commitRef.current(q);
  }, []);

  const remove = useCallback((q: string) => {
    const t = q.trim();
    if (!t) return;
    removeItem(t);
  }, []);

  return { items: history, add, remove };
}
