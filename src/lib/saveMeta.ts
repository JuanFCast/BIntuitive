/**
 * Lo que hay que saber de lo guardado en este dispositivo para juntarlo con la
 * nube: de qué cuenta es y cuándo se cambió cada parte.
 *
 * Clave propia, como el resto. No es progreso: sin ella lo único que se pierde es
 * saber qué es más reciente. `storage.ts`, `profile.ts` y `favorites.ts` apuntan
 * aquí sus cambios y no saben nada de la nube; quien escucha es `cloudSync.ts`.
 */
const META_KEY = "bintuitive-sync";

export type SaveMeta = {
  /** La cuenta dueña de lo guardado. `null` es lo de antes de pedir cuenta. */
  owner: string | null;
  /** Si este dispositivo ya se juntó alguna vez con la nube de esa cuenta. */
  synced: boolean;
  /** La última vez que se borró el progreso a propósito, en ISO. */
  resetAt: string | null;
  /** La última vez que se editó el perfil, o `null` si sigue como se estrenó. */
  profileAt: string | null;
  favoritesAt: string | null;
};

const EMPTY: SaveMeta = {
  owner: null,
  synced: false,
  resetAt: null,
  profileAt: null,
  favoritesAt: null,
};

export function isoDate(value: unknown): string | null {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;
}

export function readSaveMeta(): SaveMeta {
  if (typeof window === "undefined") return EMPTY;
  try {
    const stored = JSON.parse(window.localStorage.getItem(META_KEY) ?? "{}") as Partial<SaveMeta>;
    return {
      owner: typeof stored.owner === "string" ? stored.owner : null,
      synced: stored.synced === true,
      resetAt: isoDate(stored.resetAt),
      profileAt: isoDate(stored.profileAt),
      favoritesAt: isoDate(stored.favoritesAt),
    };
  } catch {
    return EMPTY;
  }
}

export function writeSaveMeta(changes: Partial<SaveMeta>): void {
  try {
    window.localStorage.setItem(META_KEY, JSON.stringify({ ...readSaveMeta(), ...changes }));
  } catch {
    // Sin almacenamiento tampoco hay nada guardado que subir.
  }
}

type Listener = () => void;
const localListeners = new Set<Listener>();
const remoteListeners = new Set<Listener>();

/** Avisa de que quien juega cambió algo aquí y hay que subirlo. */
export function notifyLocalChange(): void {
  localListeners.forEach((listener) => listener());
}

export function onLocalChange(listener: Listener): () => void {
  localListeners.add(listener);
  return () => void localListeners.delete(listener);
}

/** Avisa de que llegó algo de la nube y lo que hay en pantalla se quedó viejo. */
export function notifyRemoteChange(): void {
  remoteListeners.forEach((listener) => listener());
}

export function onRemoteChange(listener: Listener): () => void {
  remoteListeners.add(listener);
  return () => void remoteListeners.delete(listener);
}
