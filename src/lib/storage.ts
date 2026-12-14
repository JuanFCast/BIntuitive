import type { GameId } from "@/data/categories";
import type { CategoryId } from "@/data/questions";
import {
  clampStars,
  unlockedAfterSession,
  type Difficulty,
  type Stars,
} from "./difficulty";
import { UNASSIGNED_GRADE, type GradeKey } from "./grade";
import { notifyLocalChange, writeSaveMeta } from "./saveMeta";
import {
  createGameProgress,
  normalizeByGrade,
  projectLegacyProgress,
  type BestFor,
  type ByGrade,
  type GameProgress,
  type GradeProgress,
} from "./progressModel";

const PROGRESS_KEY = "bintuitive-progress";

/**
 * Versión del progreso guardado.
 *
 * La 1 no se escribía: es todo lo que hay en dispositivos de antes del modelo
 * por grado y dificultad. La 2 añade `byGrade` **sin quitar un solo campo de
 * la 1**, porque mientras los juegos sigan escribiendo en los campos antiguos
 * hay que poder volver atrás sin que nadie pierda su progreso.
 *
 * Las dos conviven a propósito y de forma temporal: `projectLegacyProgress`
 * las mantiene de acuerdo en cada lectura, siempre en la dirección 1 → 2 y sin
 * que un dato de la 1 pueda rebajar uno de la 2. Ese puente —y con él los
 * campos de la 1— se retira al subir a la versión 3; las condiciones exactas
 * están escritas sobre `projectLegacyProgress`, en `progressModel.ts`.
 *
 * La prueba que protege todo esto es `npm run check:migration`.
 */
export const PROGRESS_VERSION = 2;
const MUTE_KEY = "bintuitive-muted";
const TEXT_SIZE_KEY = "bintuitive-text-size";

/** Tamaño de letra elegido. Es una preferencia, no progreso educativo. */
export type TextSize = "normal" | "large" | "xlarge";

const TEXT_SIZES: TextSize[] = ["normal", "large", "xlarge"];

/**
 * Preferencias que la interfaz debe reflejar en cuanto cambian, se cambien
 * desde donde se cambien. `localStorage` no avisa a la propia pestaña, así que
 * quien escribe avisa aquí y los componentes se suscriben con
 * `useSyncExternalStore`. El valor sigue viviendo solo en `localStorage`: esto
 * no es una segunda fuente de verdad, solo el aviso de que cambió.
 */
const preferenceListeners = new Set<() => void>();

export function subscribeToPreferences(listener: () => void): () => void {
  preferenceListeners.add(listener);
  return () => {
    preferenceListeners.delete(listener);
  };
}

function notifyPreferenceChange(): void {
  preferenceListeners.forEach((listener) => listener());
}

export type SessionSummary = {
  date: string;
  category: CategoryId;
  stars: number;
  total: number;
};

/** Progreso local de Word Scramble: nivel alcanzado y mejor marca. */
export type WordScrambleProgress = {
  level: number;
  bestPerfectWords: number;
};

/** Progreso local de Word Search: nivel alcanzado y mejor marca de palabras. */
export type WordSearchProgress = {
  level: number;
  bestWordsFound: number;
};

/**
 * Progreso local de Trazos. Es el único juego independiente que acumula: nivel
 * alcanzado, ejercicios completados, estrellas ganadas, mejor precisión e
 * intentos. Las estrellas son suyas y no tocan `totalStars`, que es de las
 * lecciones de preguntas.
 *
 * La forma es la misma que tendría una fila remota, así que el día que haya
 * base de datos solo cambia dónde se guarda, no qué se guarda.
 */
export type TracingProgress = {
  level: number;
  completed: number;
  stars: number;
  bestAccuracy: number;
  attempts: number;
};

export type Progress = {
  /** Qué forma tiene lo guardado. Ausente significa 1, de antes de `byGrade`. */
  version: number;
  /**
   * Dificultad, desbloqueo y marcas de cada actividad, separadas por grado.
   *
   * Todo lo que había antes de que existieran los grados vive bajo
   * `unassigned`: nadie ha elegido curso todavía y atribuírselo a uno sería
   * inventarlo. Se proyecta desde los campos de abajo en cada lectura, así que
   * los dos modelos no pueden discrepar mientras los juegos sigan escribiendo
   * en los antiguos.
   */
  byGrade: ByGrade;
  sessions: SessionSummary[];
  totalStars: number;
  levelByCategory: Partial<Record<CategoryId, number>>;
  wordScramble?: WordScrambleProgress;
  /** Sopa de letras. Campo propio: no comparte nada con `wordScramble`. */
  wordSearch?: WordSearchProgress;
  /**
   * Ids de las palabras que salieron hace poco en Word Scramble, de la más
   * antigua a la más reciente, para no repetirlas en la partida siguiente.
   * Cuántas se guardan lo decide el juego; aquí se guardan tal cual.
   */
  wordScrambleRecent?: string[];
  /** Lo mismo para la sopa de letras. Lista propia: no comparte ids con Scramble. */
  wordSearchRecent?: string[];
  /** Trazos. Campo propio, opcional: los datos ya guardados no lo traen. */
  tracing?: TracingProgress;
  /**
   * Nombre anterior del juego, cuando se llamaba "Word Puzzle". Se sigue
   * leyendo para no perder el progreso ya guardado, y se conserva al escribir
   * por si se revierte el despliegue. No escribir aquí en código nuevo.
   */
  wordPuzzle?: WordScrambleProgress;
};

/**
 * Progreso recién estrenado, siempre en un objeto nuevo.
 *
 * Tiene que serlo: `saveSession` y las dos de palabras escriben sobre lo que
 * devuelve `getProgress()`, así que compartir una única constante hacía que la
 * primera partida de un dispositivo sin datos la ensuciara para el resto de la
 * sesión. Se notaba justo después de borrar el progreso, cuando ya no hay nada
 * guardado que leer y la copia contaminada volvía a salir como si lo hubiera.
 */
function createEmptyProgress(): Progress {
  return {
    version: PROGRESS_VERSION,
    byGrade: {},
    sessions: [],
    totalStars: 0,
    levelByCategory: {},
  };
}

function clampLevel(level: unknown): number {
  return typeof level === "number" && level >= 1 && level <= 3 ? level : 1;
}

function normalizeWordScramble(
  stored: Partial<WordScrambleProgress> | undefined,
): WordScrambleProgress {
  return {
    level: clampLevel(stored?.level),
    bestPerfectWords:
      typeof stored?.bestPerfectWords === "number" &&
      stored.bestPerfectWords > 0
        ? stored.bestPerfectWords
        : 0,
  };
}

function normalizeWordSearch(
  stored: Partial<WordSearchProgress> | undefined,
): WordSearchProgress {
  return {
    level: clampLevel(stored?.level),
    bestWordsFound:
      typeof stored?.bestWordsFound === "number" && stored.bestWordsFound > 0
        ? stored.bestWordsFound
        : 0,
  };
}

function normalizeRecentIds(stored: unknown): string[] {
  return Array.isArray(stored)
    ? stored.filter((id): id is string => typeof id === "string")
    : [];
}

function normalizeTracing(
  stored: Partial<TracingProgress> | undefined,
): TracingProgress {
  const counter = (value: unknown) =>
    typeof value === "number" && value > 0 ? Math.floor(value) : 0;
  // Cuántos niveles tiene Trazos es cosa suya: aquí solo se guarda que sea un
  // nivel y no un número raro, y el juego lo recorta con `clampTracingLevel`
  // al empezar. Repetir el máximo aquí sería un segundo sitio que mantener.
  const level =
    typeof stored?.level === "number" ? Math.round(stored.level) : 1;

  return {
    level: Math.max(level, 1),
    completed: counter(stored?.completed),
    stars: counter(stored?.stars),
    bestAccuracy: Math.min(counter(stored?.bestAccuracy), 100),
    attempts: counter(stored?.attempts),
  };
}

export function getProgress(): Progress {
  if (typeof window === "undefined") return createEmptyProgress();
  try {
    return parseProgress(JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? "null"));
  } catch {
    return createEmptyProgress();
  }
}

/** Deja en su sitio un progreso guardado, venga de este dispositivo o de la nube. */
export function parseProgress(stored: unknown): Progress {
  if (!stored || typeof stored !== "object") return createEmptyProgress();
  try {
    const parsed = stored as Progress;
    const legacy = {
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      totalStars: typeof parsed.totalStars === "number" ? parsed.totalStars : 0,
      levelByCategory: parsed.levelByCategory ?? {},
      ...(parsed.wordScramble
        ? { wordScramble: normalizeWordScramble(parsed.wordScramble) }
        : {}),
      ...(parsed.wordPuzzle
        ? { wordPuzzle: normalizeWordScramble(parsed.wordPuzzle) }
        : {}),
      ...(parsed.wordSearch
        ? { wordSearch: normalizeWordSearch(parsed.wordSearch) }
        : {}),
      ...(parsed.wordScrambleRecent
        ? { wordScrambleRecent: normalizeRecentIds(parsed.wordScrambleRecent) }
        : {}),
      ...(parsed.wordSearchRecent
        ? { wordSearchRecent: normalizeRecentIds(parsed.wordSearchRecent) }
        : {}),
      ...(parsed.tracing ? { tracing: normalizeTracing(parsed.tracing) } : {}),
    };

    // Lo antiguo se lee tal cual y encima se calcula lo nuevo. Proyectar en
    // cada lectura, en vez de convertir una vez y olvidarse, es lo que
    // mantiene los dos modelos de acuerdo mientras los juegos escriban todavía
    // en los campos de la versión 1.
    return {
      ...legacy,
      version: PROGRESS_VERSION,
      byGrade: projectLegacyProgress(legacy, normalizeByGrade(parsed.byGrade)),
    };
  } catch {
    return createEmptyProgress();
  }
}

/** Escribe el progreso tal cual, sin avisar: es lo que usa quien trae la nube. */
export function replaceProgress(progress: Progress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Sin almacenamiento disponible: el juego sigue funcionando sin guardar.
  }
}

/** Guarda lo que acaba de hacer quien juega, y avisa para que se suba. */
function saveProgress(progress: Progress): void {
  replaceProgress(progress);
  notifyLocalChange();
}

export function saveSession(summary: SessionSummary, newLevel: number): void {
  const progress = getProgress();
  progress.sessions.push(summary);
  if (progress.sessions.length > 50) {
    progress.sessions = progress.sessions.slice(-50);
  }
  progress.totalStars += summary.stars;
  progress.levelByCategory[summary.category] = newLevel;
  saveProgress(progress);
}

export function getLevelForCategory(category: CategoryId): number {
  const level = getProgress().levelByCategory[category];
  return level && level >= 1 && level <= 3 ? level : 1;
}

/**
 * El escalón que se escribe en el espejo de la versión 1 de los juegos de
 * palabras: lo desbloqueado, recortado a 3. El código anterior solo conocía
 * tres niveles y `clampLevel` lee cualquier otra cosa como un 1, así que un 4
 * o un 5 escritos tal cual degradarían a quien revirtiera el despliegue al
 * nivel más fácil. El 4 y el 5 viven en `byGrade`, que es lo que se lee.
 */
function legacyWordLevel(unlocked: Difficulty): number {
  return Math.min(unlocked, 3);
}

/**
 * Guarda una partida terminada de Word Scramble.
 *
 * Como Trazos, escribe **una sola vez y en los dos modelos a la vez**: el
 * nuevo, bajo `byGrade.unassigned`, y el campo de la versión 1 `wordScramble`
 * con la misma mejor marca, para que la proyección del puente no pueda
 * contradecirlo. Lo de antes ya está en el modelo nuevo antes de escribir,
 * porque `getProgress` proyecta `wordScramble` —o el heredado `wordPuzzle`— en
 * cada lectura, así que quien llegó al nivel 3 con el juego anterior sigue
 * teniéndolo abierto y su mejor marca no baja. `wordPuzzle` no se toca.
 *
 * Las palabras perfectas se quedan con la mejor. Abandonar no llega aquí.
 */
export function saveWordScrambleResult(
  result: FinishedSession & { perfectWords: number },
): void {
  const progress = getProgress();

  const next = recordSession(progress, "scramble", result, (best) => ({
    perfectWords: Math.max(best.perfectWords ?? 0, result.perfectWords),
  }));

  progress.wordScramble = normalizeWordScramble({
    level: legacyWordLevel(next.unlocked),
    bestPerfectWords: next.best.perfectWords ?? 0,
  });

  saveProgress(progress);
}

/** Palabras recientes de Word Scramble, de la más antigua a la más reciente. */
export function getWordScrambleRecent(): string[] {
  return getProgress().wordScrambleRecent ?? [];
}

/**
 * Guarda las palabras recientes de Word Scramble. Se escribe al sacar cada
 * palabra, no al terminar: no es progreso sino lo que ya se vio, y quien
 * abandona a la tercera palabra tampoco debería volver a verla en la
 * siguiente partida.
 */
export function saveWordScrambleRecent(ids: string[]): void {
  const progress = getProgress();
  progress.wordScrambleRecent = ids;
  // Sin avisar: lo que ya salió no es progreso y no viaja con la cuenta.
  replaceProgress(progress);
}

/** Palabras recientes de la sopa de letras, de la más antigua a la más reciente. */
export function getWordSearchRecent(): string[] {
  return getProgress().wordSearchRecent ?? [];
}

/** Guarda las palabras recientes de la sopa de letras, al generar cada tablero. */
export function saveWordSearchRecent(ids: string[]): void {
  const progress = getProgress();
  progress.wordSearchRecent = ids;
  // Sin avisar: lo que ya salió no es progreso y no viaja con la cuenta.
  replaceProgress(progress);
}

/**
 * Guarda una partida terminada de la sopa de letras, en los dos modelos a la
 * vez y con las mismas reglas que `saveWordScrambleResult`.
 *
 * Las palabras encontradas se quedan con la mejor; las selecciones erradas,
 * con la menor. Esa última no existía en la versión 1, así que no tiene
 * espejo.
 */
export function saveWordSearchResult(
  result: FinishedSession & { wordsFound: number; misses: number },
): void {
  const progress = getProgress();

  const next = recordSession(progress, "search", result, (best) => ({
    wordsFound: Math.max(best.wordsFound ?? 0, result.wordsFound),
    fewestMisses:
      best.fewestMisses === null
        ? result.misses
        : Math.min(best.fewestMisses, result.misses),
  }));

  progress.wordSearch = normalizeWordSearch({
    level: legacyWordLevel(next.unlocked),
    bestWordsFound: next.best.wordsFound ?? 0,
  });

  saveProgress(progress);
}

/**
 * Borra el progreso educativo de este dispositivo: estrellas, niveles, mejores
 * marcas y sesiones guardadas, incluido el campo heredado `wordPuzzle`.
 *
 * Quita solo la clave del progreso. Las preferencias —idioma, sonido y tamaño
 * de texto— y el perfil de quien juega (`bintuitive-profile`) viven en claves
 * propias y no se tocan: quien borra su progreso no pide que la aplicación
 * vuelva a hablarle en otro idioma ni dejar de llamarse como se llama. Por eso
 * nunca se usa `localStorage.clear()`, que se llevaría también lo que no es
 * progreso.
 */
export function getTracingProgress(): TracingProgress {
  return normalizeTracing(getProgress().tracing);
}

/**
 * Guarda una sesión terminada de Trazos.
 *
 * Escribe **una sola vez y en los dos modelos a la vez**: el nuevo, bajo
 * `byGrade.unassigned`, y los campos de la versión 1, con exactamente los
 * mismos totales acumulados. Que sean iguales es lo que hace que la proyección
 * del puente —que se queda con el mejor de los dos— no pueda sumar una sesión
 * dos veces ni duplicar ejercicios o intentos.
 *
 * Los acumuladores suman, las marcas se quedan con la mejor y el desbloqueo
 * solo sube. El escalón elegido se guarda tal cual, porque repetir un nivel ya
 * abierto es justamente lo que se quiere poder hacer.
 *
 * Una sesión abandonada no llega aquí: el juego solo llama al terminar.
 */
/** Lo que todo juego con la escala de dificultad sabe de una sesión terminada. */
type FinishedSession = {
  /** El escalón que se acaba de jugar. */
  playedLevel: Difficulty;
  /** La valoración de la sesión, de cero a tres. */
  sessionStars: Stars;
  /** ISO. Lo pasa el juego para que esto no dependa del reloj. */
  playedAt: string;
};

/**
 * El núcleo de guardar una sesión terminada, igual para todos los juegos.
 *
 * Aquí viven las reglas que no pueden ser distintas de un juego a otro: el
 * escalón elegido se guarda tal cual, el desbloqueo solo sube y solo con dos
 * estrellas, la mejor valoración nunca baja, y cada sesión cuenta una vez.
 * Lo único que cada juego pone de su parte es cómo se juntan **sus** marcas,
 * porque solo él sabe si una suma, se queda con la mejor o va emparejada.
 *
 * Escribe en el progreso recibido y no guarda: quien llama puede tener algo
 * más que escribir en la misma operación —el espejo de la versión 1 de
 * Trazos— y todo sale de una sola vez con `saveProgress`.
 *
 * Existe en un solo sitio a propósito: cuando E3 separe destreza, actividad y
 * dominio por grado, es esta función la que cambia, no una por juego.
 */
function recordSession<Id extends GameId>(
  progress: Progress,
  id: Id,
  session: FinishedSession,
  mergeBest: (current: BestFor<Id>) => BestFor<Id>,
): GameProgress<Id> {
  const current = getUnassignedGameProgress(progress, id);

  const next: GameProgress<Id> = {
    difficulty: session.playedLevel,
    unlocked: unlockedAfterSession(
      current.unlocked,
      session.playedLevel,
      session.sessionStars,
    ),
    stars: clampStars(Math.max(current.stars, session.sessionStars)),
    sessions: current.sessions + 1,
    lastPlayedAt: session.playedAt,
    best: mergeBest(current.best),
  };

  // El hueco de cada juego guarda sus métricas y solo las suyas; con un `Id`
  // genérico TypeScript no puede comprobarlo aquí, y lo comprueba la firma.
  const unassigned = {
    ...(progress.byGrade[UNASSIGNED_GRADE] ?? {}),
  } as Record<GameId, unknown>;
  unassigned[id] = next;
  progress.byGrade = {
    ...progress.byGrade,
    [UNASSIGNED_GRADE]: unassigned as GradeProgress,
  };

  return next;
}

/**
 * Guarda una sesión terminada de Trazos.
 *
 * Escribe **una sola vez y en los dos modelos a la vez**: el nuevo, bajo
 * `byGrade.unassigned`, y los campos de la versión 1, con exactamente los
 * mismos totales acumulados. Que sean iguales es lo que hace que la proyección
 * del puente —que se queda con el mejor de los dos— no pueda sumar una sesión
 * dos veces ni duplicar ejercicios o intentos.
 *
 * Ejercicios e intentos suman; la precisión se queda con la mejor.
 *
 * Una sesión abandonada no llega aquí: el juego solo llama al terminar.
 */
export function saveTracingResult(
  result: FinishedSession & {
    /** Estrellas sumadas de los trazos, que es lo que contaba la versión 1. */
    exerciseStars: number;
    completed: number;
    accuracy: number;
    attempts: number;
  },
): void {
  const progress = getProgress();
  const legacy = normalizeTracing(progress.tracing);

  const next = recordSession(progress, "tracing", result, (best) => ({
    accuracy: Math.max(best.accuracy ?? 0, result.accuracy),
    completed: (best.completed ?? 0) + result.completed,
    attempts: (best.attempts ?? 0) + result.attempts,
  }));

  // El espejo de la versión 1, con los mismos totales. `level` guarda lo
  // desbloqueado y no lo elegido: es lo que entendía el código anterior por
  // "hasta dónde ha llegado", así que revertir el despliegue no degrada a
  // nadie por haber estado repitiendo un nivel fácil.
  progress.tracing = normalizeTracing({
    level: next.unlocked,
    completed: next.best.completed ?? 0,
    stars: legacy.stars + result.exerciseStars,
    bestAccuracy: next.best.accuracy ?? 0,
    attempts: next.best.attempts ?? 0,
  });

  saveProgress(progress);
}

/**
 * Guarda una partida terminada de Parejas.
 *
 * Solo en el modelo nuevo: Parejas no guardaba nada antes, así que no tiene
 * campos de la versión 1 que mantener ni puente que alimentar.
 *
 * La precisión se queda con la mejor. El tiempo va emparejado con su escalón
 * y se compara solo contra el mismo tablero o uno más grande: un tiempo de un
 * escalón mayor sustituye siempre al récord —es el tablero que importa ahora—,
 * uno del mismo escalón solo si es más rápido, y uno de un escalón menor no lo
 * toca nunca. Así repetir el nivel 1 no deja un récord imbatible.
 */
export function saveMemoryResult(
  result: FinishedSession & { accuracy: number; timeMs: number },
): void {
  const progress = getProgress();

  recordSession(progress, "memory", result, (best) => {
    const recordLevel = best.fastestLevel ?? 0;
    const beatsRecord =
      best.fastestMs === null ||
      result.playedLevel > recordLevel ||
      (result.playedLevel === recordLevel && result.timeMs < best.fastestMs);

    return {
      accuracy: Math.max(best.accuracy ?? 0, result.accuracy),
      fastestMs: beatsRecord ? result.timeMs : best.fastestMs,
      fastestLevel: beatsRecord ? result.playedLevel : best.fastestLevel,
    };
  });

  saveProgress(progress);
}


/**
 * Guarda una sesión terminada de Agilidad visual.
 *
 * Solo en el modelo nuevo: no guardaba nada antes de tener escalones, así que
 * no tiene campos de la versión 1 que mantener ni puente al que dar de comer.
 *
 * Los fallos se quedan con el mínimo —son comparables entre escalones, porque
 * las rondas son diez en todos—. El tiempo va emparejado con su escalón y con
 * la misma regla que Parejas: uno de un escalón mayor sustituye siempre al
 * récord, uno del mismo escalón solo si es más rápido, y uno de un escalón
 * menor no lo toca nunca.
 */
export function saveVisualResult(
  result: FinishedSession & { timeMs: number; mistakes: number },
): void {
  const progress = getProgress();

  recordSession(progress, "visual", result, (best) => {
    const recordLevel = best.fastestLevel ?? 0;
    const beatsRecord =
      best.fastestMs === null ||
      result.playedLevel > recordLevel ||
      (result.playedLevel === recordLevel && result.timeMs < best.fastestMs);

    return {
      fastestMs: beatsRecord ? result.timeMs : best.fastestMs,
      fastestLevel: beatsRecord ? result.playedLevel : best.fastestLevel,
      fewestMistakes:
        best.fewestMistakes === null
          ? result.mistakes
          : Math.min(best.fewestMistakes, result.mistakes),
    };
  });

  saveProgress(progress);
}

/**
 * Guarda una sesión terminada de Type Rush.
 *
 * Solo en el modelo nuevo: no guardaba nada antes de tener escalones.
 *
 * La precisión y los caracteres acertados se quedan con el mejor valor. Las
 * pulsaciones por minuto van emparejadas con su escalón, con la misma regla
 * que el tiempo de Parejas: uno de un escalón mayor sustituye siempre, uno
 * del mismo solo si es más rápido, y uno menor no lo toca nunca.
 */
export function saveTypingResult(
  result: FinishedSession & {
    wpm: number;
    accuracy: number;
    correctChars: number;
  },
): void {
  const progress = getProgress();

  recordSession(progress, "typing", result, (best) => {
    const recordLevel = best.wpmLevel ?? 0;
    const beatsRecord =
      best.wpm === null ||
      result.playedLevel > recordLevel ||
      (result.playedLevel === recordLevel && result.wpm > best.wpm);

    return {
      wpm: beatsRecord ? result.wpm : best.wpm,
      wpmLevel: beatsRecord ? result.playedLevel : best.wpmLevel,
      accuracy: Math.max(best.accuracy ?? 0, result.accuracy),
      correctChars: Math.max(best.correctChars ?? 0, result.correctChars),
    };
  });

  saveProgress(progress);
}

/**
 * Guarda una sesión terminada de Colorear.
 *
 * Solo en el modelo nuevo, como Parejas: Colorear nace con la escala de
 * dificultad compartida y no tiene campos de la versión 1 que mantener ni
 * puente al que dar de comer.
 *
 * La precisión se queda con la mejor y las láminas se suman, que es el total
 * de lo pintado desde siempre y no una marca que batir.
 */
export function saveColoringResult(
  result: FinishedSession & { accuracy: number; pictures: number },
): void {
  const progress = getProgress();

  recordSession(progress, "coloring", result, (best) => ({
    accuracy: Math.max(best.accuracy ?? 0, result.accuracy),
    pictures: (best.pictures ?? 0) + result.pictures,
  }));

  saveProgress(progress);
}

/**
 * Guarda una sesión terminada de Puente de palabras.
 *
 * Solo en el modelo nuevo, como Parejas y Colorear: nació con la escala
 * compartida y no tiene campos de la versión 1.
 *
 * La precisión se queda con la mejor y las palabras se suman: es el total de
 * lo acertado desde siempre, no una marca que batir.
 */
export function saveWordBridgeResult(
  result: FinishedSession & { accuracy: number; words: number },
): void {
  const progress = getProgress();

  recordSession(progress, "bridge", result, (best) => ({
    accuracy: Math.max(best.accuracy ?? 0, result.accuracy),
    words: (best.words ?? 0) + result.words,
  }));

  saveProgress(progress);
}

/**
 * El progreso de una actividad dentro de un grado.
 *
 * Nunca devuelve `undefined`: quien pregunta es para pintar algo, y "todavía
 * no se ha jugado" es exactamente un escalón 1 sin nada desbloqueado por
 * encima. Para distinguir las dos cosas está `hasGameProgress`.
 */
export function getGameProgress<Id extends GameId>(
  progress: Progress,
  grade: GradeKey,
  id: Id,
): GameProgress<Id> {
  const stored = progress.byGrade[grade]?.[id];
  return (stored as GameProgress<Id> | undefined) ?? createGameProgress(id);
}

/** El progreso de quien todavía no ha elegido grado. */
export function getUnassignedGameProgress<Id extends GameId>(
  progress: Progress,
  id: Id,
): GameProgress<Id> {
  return getGameProgress(progress, UNASSIGNED_GRADE, id);
}

/** Si hay algo guardado de esa actividad en ese grado. */
export function hasGameProgress(
  progress: Progress,
  grade: GradeKey,
  id: GameId,
): boolean {
  return progress.byGrade[grade]?.[id] !== undefined;
}

/** Cuántas actividades tienen algo guardado en ese grado. */
export function countPlayedGames(
  progress: Progress,
  grade: GradeKey,
): number {
  return Object.keys(progress.byGrade[grade] ?? {}).length;
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Sin almacenamiento disponible no había nada que borrar.
  }
  // La fecha es lo que impide que lo borrado vuelva desde la nube u otro aparato.
  writeSaveMeta({ resetAt: new Date().toISOString() });
  notifyLocalChange();
}

export function isMuted(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(MUTE_KEY) === "1";
}

export function setMuted(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    // Ignorar si no hay almacenamiento.
  }
  notifyPreferenceChange();
}

export function getTextSize(): TextSize {
  if (typeof window === "undefined") return "normal";
  const saved = window.localStorage.getItem(TEXT_SIZE_KEY);
  return TEXT_SIZES.find((size) => size === saved) ?? "normal";
}

export function setTextSize(size: TextSize): void {
  try {
    window.localStorage.setItem(TEXT_SIZE_KEY, size);
  } catch {
    // Ignorar si no hay almacenamiento.
  }
  notifyPreferenceChange();
}
