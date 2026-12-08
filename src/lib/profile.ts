import type { Language } from "./language";
import { notifyLocalChange, writeSaveMeta } from "./saveMeta";

const PROFILE_KEY = "bintuitive-profile";

/**
 * Cómo se presenta quien juega: nombre, avatar y desde cuándo.
 *
 * No es la cuenta, que tiene su propio nombre y su correo (`account.ts`), pero
 * viaja con ella: al entrar en otro aparato se encuentra el mismo.
 *
 * Vive en su propia clave, aparte del progreso (`bintuitive-progress`) y de
 * las preferencias: borrar el progreso no borra a la persona, y elegir otro
 * avatar no toca las estrellas.
 */
export type Profile = {
  name: string;
  /**
   * Id del avatar, no su emoji: el dibujo puede cambiar de una versión a otra
   * y quien ya eligió zorro debe seguir teniendo zorro.
   */
  avatarId: string;
  /** Desde cuándo juega, en ISO (`YYYY-MM-DD`). */
  since: string;
};

export type ProfileAvatar = {
  id: string;
  emoji: string;
  /** Los nombres viven aquí, bilingües, como los demás datos con nombre. */
  name: Record<Language, string>;
};

export const PROFILE_AVATARS: ProfileAvatar[] = [
  { id: "bee", emoji: "🐝", name: { en: "Bee", es: "Abeja" } },
  { id: "fox", emoji: "🦊", name: { en: "Fox", es: "Zorro" } },
  { id: "koala", emoji: "🐨", name: { en: "Koala", es: "Koala" } },
  { id: "lion", emoji: "🦁", name: { en: "Lion", es: "León" } },
  { id: "panda", emoji: "🐼", name: { en: "Panda", es: "Panda" } },
  { id: "frog", emoji: "🐸", name: { en: "Frog", es: "Rana" } },
  { id: "unicorn", emoji: "🦄", name: { en: "Unicorn", es: "Unicornio" } },
  { id: "octopus", emoji: "🐙", name: { en: "Octopus", es: "Pulpo" } },
];

/** La abeja, que es la de la marca. */
export const DEFAULT_AVATAR_ID = PROFILE_AVATARS[0].id;

/**
 * Un nombre corto cabe en la cabecera del perfil a cualquier tamaño de letra.
 * No es una validación de nada: nadie inicia sesión con esto.
 */
export const PROFILE_NAME_MAX_LENGTH = 20;

export function getAvatar(id: string): ProfileAvatar {
  return (
    PROFILE_AVATARS.find((avatar) => avatar.id === id) ?? PROFILE_AVATARS[0]
  );
}

/** Hoy en ISO corto, en la zona del dispositivo y no en UTC. */
export function today(): string {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function normalize(
  stored: Partial<Profile> | undefined,
  since: string,
): Profile {
  const name = typeof stored?.name === "string" ? stored.name.trim() : "";

  return {
    name: name.slice(0, PROFILE_NAME_MAX_LENGTH),
    avatarId: getAvatar(
      typeof stored?.avatarId === "string" ? stored.avatarId : "",
    ).id,
    since:
      typeof stored?.since === "string" &&
      !Number.isNaN(Date.parse(stored.since))
        ? stored.since
        : since,
  };
}

/** Un perfil guardado, venga de este dispositivo o de la nube, o `null` si no lo hay. */
export function parseProfile(stored: unknown): Profile | null {
  if (!stored || typeof stored !== "object") return null;
  return normalize(stored as Partial<Profile>, today());
}

export function readStoredProfile(): Profile | null {
  if (typeof window === "undefined") return null;
  try {
    return parseProfile(JSON.parse(window.localStorage.getItem(PROFILE_KEY) ?? "null"));
  } catch {
    return null;
  }
}

/** Escribe el perfil tal cual, o lo quita, sin contarlo como un cambio de quien juega. */
export function replaceProfile(profile: Profile | null): void {
  try {
    if (profile) window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    else window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Sin almacenamiento el perfil dura lo que la pestaña, y no pasa nada.
  }
}

/**
 * Lee el perfil de este dispositivo y lo estrena si todavía no existe.
 *
 * `startedOn` es la fecha que se guarda la primera vez. Quien ya jugaba antes
 * de que existiera esta pantalla pasa la fecha de su sesión más antigua, para
 * que "jugando desde" no diga que empezó hoy.
 */
export function ensureProfile(startedOn: string): Profile {
  const stored = readStoredProfile();
  if (stored) return stored;

  // Estrenarlo no es editarlo: sin fecha de cambio, el de la nube manda sobre él.
  const fresh = normalize(undefined, startedOn);
  if (typeof window !== "undefined") replaceProfile(fresh);
  return fresh;
}

/** Guarda lo que acaba de editar quien juega. */
export function saveProfile(profile: Profile): void {
  replaceProfile(profile);
  writeSaveMeta({ profileAt: new Date().toISOString() });
  notifyLocalChange();
}
