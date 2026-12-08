import type { GameId } from "@/data/categories";
import type { CategoryId } from "@/data/questions";
import { getFavorites, replaceFavorites } from "./favorites";
import type { GradeKey } from "./grade";
import {
  parseProfile,
  readStoredProfile,
  replaceProfile,
  type Profile,
} from "./profile";
import { mergeByGrade } from "./progressModel";
import { isoDate, readSaveMeta, writeSaveMeta } from "./saveMeta";
import {
  getProgress,
  parseProgress,
  replaceProgress,
  type Progress,
  type SessionSummary,
} from "./storage";

/**
 * Lo que viaja con la cuenta, y cómo se juntan dos copias.
 *
 * Es el progreso, el perfil y los favoritos. Las preferencias —idioma, sonido,
 * tamaño de letra, vista de Explore— se quedan en cada aparato: en el móvil se
 * quiere una letra y en la tableta otra.
 *
 * **Juntar nunca quita.** Los escalones, las estrellas y las marcas se quedan con
 * lo mejor de las dos copias, así que da igual el orden y da igual repetirlo: un
 * envío que se corta a medias se vuelve a hacer sin contar nada dos veces. El
 * precio es que jugar sin conexión en dos aparatos a la vez se queda con el total
 * mayor y no con la suma; se prefirió a un contador que pudiera inflarse solo.
 *
 * Aquí no hay red: ver `cloudSync.ts`. Lo protege `npm run check:sync`.
 */

/** Sube solo si cambia la forma. Una app antigua no toca una copia más nueva. */
export const CLOUD_SAVE_VERSION = 1;

/** Cuántas lecciones se guardan, las mismas que en el dispositivo. */
const MAX_SESSIONS = 50;

export type CloudSave = {
  version: number;
  resetAt: string | null;
  progress: Progress;
  profile: { value: Profile; at: string | null } | null;
  favorites: { ids: string[]; at: string | null };
};

function later(a: string | null, b: string | null): string | null {
  if (a === null || b === null) return a ?? b;
  return Date.parse(a) >= Date.parse(b) ? a : b;
}

/** Las palabras que ya salieron son cosa de cada aparato y no se suben. */
function withoutRecent(progress: Progress): Progress {
  const copy = { ...progress };
  delete copy.wordScrambleRecent;
  delete copy.wordSearchRecent;
  return copy;
}

export function readDeviceSave(): CloudSave {
  const meta = readSaveMeta();
  const profile = readStoredProfile();
  return {
    version: CLOUD_SAVE_VERSION,
    resetAt: meta.resetAt,
    progress: withoutRecent(getProgress()),
    profile: profile && { value: profile, at: meta.profileAt },
    favorites: { ids: [...getFavorites()], at: meta.favoritesAt },
  };
}

export function writeDeviceSave(save: CloudSave): void {
  const { wordScrambleRecent, wordSearchRecent } = getProgress();
  replaceProgress({
    ...save.progress,
    ...(wordScrambleRecent && { wordScrambleRecent }),
    ...(wordSearchRecent && { wordSearchRecent }),
  });
  replaceProfile(save.profile?.value ?? null);
  replaceFavorites(save.favorites.ids);
  writeSaveMeta({
    resetAt: save.resetAt,
    profileAt: save.profile?.at ?? null,
    favoritesAt: save.favorites.at,
  });
}

/**
 * Lee una copia de la nube o apartada en el dispositivo. `null` si no se entiende
 * o es de una versión más nueva de la aplicación: entonces no se toca.
 */
export function parseCloudSave(raw: unknown): CloudSave | null {
  if (!raw || typeof raw !== "object") return null;
  const source = raw as Record<string, unknown>;
  if (source.version !== CLOUD_SAVE_VERSION) return null;

  const profile = source.profile as { value?: unknown; at?: unknown } | null | undefined;
  const value = parseProfile(profile?.value);
  const favorites = (source.favorites ?? {}) as { ids?: unknown; at?: unknown };

  return {
    version: CLOUD_SAVE_VERSION,
    resetAt: isoDate(source.resetAt),
    progress: withoutRecent(parseProgress(source.progress)),
    profile: value && { value, at: isoDate(profile?.at) },
    favorites: {
      ids: Array.isArray(favorites.ids)
        ? favorites.ids.filter((id): id is string => typeof id === "string")
        : [],
      at: isoDate(favorites.at),
    },
  };
}

function lastPlayed(sessions: readonly SessionSummary[], category: CategoryId): number {
  return sessions.reduce(
    (last, session) =>
      session.category === category ? Math.max(last, Date.parse(session.date) || 0) : last,
    0,
  );
}

type Marks = Record<string, number>;

/** Los campos de la versión 1: todos son niveles, marcas o totales que solo suben. */
function highest<T extends Marks>(a: T | undefined, b: T | undefined): T | undefined {
  if (!a || !b) return a ?? b;
  return Object.fromEntries(
    Object.keys(a).map((key) => [key, Math.max(a[key], b[key])]),
  ) as T;
}

export function mergeProgress(a: Progress, b: Progress): Progress {
  const sessions = [
    ...new Map(
      [...a.sessions, ...b.sessions].map((session) => [
        `${session.date}|${session.category}`,
        session,
      ]),
    ).values(),
  ]
    .sort((x, y) => Date.parse(x.date) - Date.parse(y.date))
    .slice(-MAX_SESSIONS);

  // El nivel de una lección sube y baja solo, así que no gana el más alto sino
  // el del aparato donde se jugó por última vez.
  const levelByCategory: Progress["levelByCategory"] = {};
  const categories = new Set([
    ...Object.keys(a.levelByCategory),
    ...Object.keys(b.levelByCategory),
  ]) as Set<CategoryId>;
  for (const category of categories) {
    const [mine, theirs] = [a.levelByCategory[category], b.levelByCategory[category]];
    const ahead = lastPlayed(a.sessions, category) - lastPlayed(b.sessions, category);
    levelByCategory[category] =
      mine === undefined || theirs === undefined
        ? (mine ?? theirs)
        : ahead === 0
          ? Math.max(mine, theirs)
          : ahead > 0
            ? mine
            : theirs;
  }

  const wordScramble = highest(a.wordScramble, b.wordScramble);
  const wordPuzzle = highest(a.wordPuzzle, b.wordPuzzle);
  const wordSearch = highest(a.wordSearch, b.wordSearch);
  const tracing = highest(a.tracing, b.tracing);

  return {
    version: a.version,
    byGrade: mergeByGrade(a.byGrade, b.byGrade),
    sessions,
    totalStars: Math.max(a.totalStars, b.totalStars),
    levelByCategory,
    ...(wordScramble && { wordScramble }),
    ...(wordPuzzle && { wordPuzzle }),
    ...(wordSearch && { wordSearch }),
    ...(tracing && { tracing }),
  };
}

function mergeProfile(a: CloudSave["profile"], b: CloudSave["profile"]): CloudSave["profile"] {
  if (!a || !b) return a ?? b;
  const at = later(a.at, b.at);
  // Manda el último que se editó. Uno recién estrenado no lleva fecha, así que un
  // teléfono nuevo nunca pisa el nombre que ya había. Sin ninguna fecha, el que
  // tenga nombre, que es de antes de apuntarlas.
  const winner = at === null ? (a.value.name ? a : b) : at === a.at ? a : b;
  const since = a.value.since <= b.value.since ? a.value.since : b.value.since;
  return { value: { ...winner.value, since }, at };
}

function mergeFavorites(a: CloudSave["favorites"], b: CloudSave["favorites"]): CloudSave["favorites"] {
  // Sin fecha en alguna de las dos, o con la misma, no se sabe si falta uno porque
  // se quitó o porque nunca se puso: se juntan, que es lo que no pierde nada.
  if (a.at === null || b.at === null || a.at === b.at) {
    return { ids: [...new Set([...b.ids, ...a.ids])], at: later(a.at, b.at) };
  }
  return later(a.at, b.at) === a.at ? a : b;
}

/**
 * Junta lo de este dispositivo con lo de la nube.
 *
 * Borrar el progreso a propósito es lo único que sí quita: gana el borrado más
 * reciente y lo jugado antes de él en otro aparato no vuelve.
 */
export function mergeSaves(device: CloudSave, cloud: CloudSave): CloudSave {
  const resetAt = later(device.resetAt, cloud.resetAt);
  const deviceCounts = device.resetAt === resetAt;
  const cloudCounts = cloud.resetAt === resetAt;

  return {
    version: CLOUD_SAVE_VERSION,
    resetAt,
    progress:
      deviceCounts && cloudCounts
        ? mergeProgress(device.progress, cloud.progress)
        : deviceCounts
          ? device.progress
          : cloud.progress,
    profile: mergeProfile(device.profile, cloud.profile),
    favorites: mergeFavorites(device.favorites, cloud.favorites),
  };
}

/** El mismo texto para el mismo contenido: la base no respeta el orden de las claves. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === "object" && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).sort(([x], [y]) => (x < y ? -1 : 1)))
      : inner,
  );
}

export function sameSave(a: CloudSave, b: CloudSave): boolean {
  return canonical(a) === canonical(b);
}

/**
 * Lo que se sube: la copia juntada más lo que hubiera en la nube que esta versión
 * de la aplicación no conoce. Sin esto, un teléfono sin actualizar borraría el
 * progreso de un juego nuevo que solo existe en la versión siguiente. Tras borrar
 * el progreso no se conserva nada.
 */
export function toUpload(merged: CloudSave, rawCloud: unknown): CloudSave {
  const raw = rawCloud as Partial<CloudSave> | null;
  if (!raw?.progress?.byGrade || (raw.resetAt ?? null) !== merged.resetAt) return merged;

  const byGrade = { ...merged.progress.byGrade };
  for (const [grade, games] of Object.entries(raw.progress.byGrade)) {
    const key = grade as GradeKey;
    byGrade[key] = { ...(games as Record<GameId, never>), ...byGrade[key] };
  }
  return { ...merged, progress: { ...merged.progress, byGrade } };
}

/* ───────────────── De quién es lo guardado aquí ───────────────── */

/** Donde se aparta lo de una cuenta mientras otra usa el aparato. */
const asideKey = (user: string) => `bintuitive-save:${user}`;

const NOTHING: CloudSave = {
  version: CLOUD_SAVE_VERSION,
  resetAt: null,
  progress: parseProgress(null),
  profile: null,
  favorites: { ids: [], at: null },
};

/**
 * Deja el aparato con lo de `user`, sin red y sin esperas.
 *
 * Lo guardado antes de que se pidiera cuenta no tiene dueño y se lo queda la
 * primera que entra: es de quien ya jugaba aquí. Lo de otra cuenta se aparta
 * entero, por si no llegó a subirse, y vuelve cuando vuelva ella.
 */
export function claimDevice(user: string): void {
  const meta = readSaveMeta();
  if (meta.owner === user) return;

  const storage = window.localStorage;
  const found = readDeviceSave();
  let mine: { save: CloudSave; synced: boolean } | null = null;
  try {
    if (meta.owner !== null) {
      storage.setItem(
        asideKey(meta.owner),
        JSON.stringify({ save: found, synced: meta.synced }),
      );
    }
    const aside = JSON.parse(storage.getItem(asideKey(user)) ?? "null") as {
      save?: unknown;
      synced?: unknown;
    } | null;
    const save = parseCloudSave(aside?.save);
    mine = save && { save, synced: aside?.synced === true };
    storage.removeItem(asideKey(user));
  } catch {
    // Lo apartado no se entiende: lo de esta cuenta vendrá de la nube.
  }

  if (meta.owner !== null) writeDeviceSave(mine?.save ?? NOTHING);
  else if (mine) writeDeviceSave(mergeSaves(found, mine.save));
  writeSaveMeta({ owner: user, synced: mine?.synced ?? false });
}

/** Quita de este aparato todo lo de una cuenta que se acaba de borrar. */
export function forgetDevice(user: string): void {
  try {
    window.localStorage.removeItem(asideKey(user));
  } catch {
    // Sin almacenamiento no había nada apartado.
  }
  if (readSaveMeta().owner !== user) return;
  writeDeviceSave(NOTHING);
  writeSaveMeta({ owner: null, synced: false });
}
