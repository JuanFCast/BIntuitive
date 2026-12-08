/*
 * Comprueba que juntar el progreso de dos aparatos no le quita nada a nadie.
 *
 * Ejecuta el código de verdad —`cloudSave.ts`, `storage.ts`, `profile.ts` y
 * `favorites.ts`— contra un `localStorage` fingido, sin red. Además de los casos
 * escritos a mano, junta cientos de progresos inventados: las propiedades que
 * hacen segura la nube (da igual el orden, da igual repetir, nada baja) tienen que
 * cumplirse siempre, no casi siempre. Se lanza con `npm run check:sync`.
 */
import {
  claimDevice,
  forgetDevice,
  mergeSaves,
  parseCloudSave,
  readDeviceSave,
  sameSave,
  toUpload,
  writeDeviceSave,
  type CloudSave,
} from "@/lib/cloudSave";
import { getFavorites, toggleFavorite } from "@/lib/favorites";
import { ensureProfile, readStoredProfile, saveProfile } from "@/lib/profile";
import { readSaveMeta, writeSaveMeta } from "@/lib/saveMeta";
import {
  clearProgress,
  getProgress,
  getUnassignedGameProgress,
  saveColoringResult,
  saveMemoryResult,
  saveSession,
  saveTracingResult,
  saveTypingResult,
  saveWordScrambleRecent,
  saveWordScrambleResult,
} from "@/lib/storage";
import type { Difficulty, Stars } from "@/lib/difficulty";

let store = new Map<string, string>();

(globalThis as { window?: unknown }).window = {
  localStorage: {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  },
};

let checks = 0;
let failures = 0;

function check(label: string, condition: boolean, detail = ""): void {
  checks += 1;
  if (condition) {
    console.log(`  ok   ${label}`);
    return;
  }
  failures += 1;
  console.log(`  FALLA ${label}${detail ? ` — ${detail}` : ""}`);
}

/** Hace algo en un aparato recién estrenado y devuelve su copia. */
function device(play: () => void = () => undefined): CloudSave {
  store = new Map();
  play();
  return readDeviceSave();
}

/** Lo que pasa al ir y volver de la base, que no respeta el orden de las claves. */
function throughDatabase(save: CloudSave): CloudSave {
  const shuffled = (value: unknown): unknown =>
    value && typeof value === "object" && !Array.isArray(value)
      ? Object.fromEntries(
          Object.entries(value)
            .reverse()
            .map(([key, inner]) => [key, shuffled(inner)]),
        )
      : value;
  return parseCloudSave(JSON.parse(JSON.stringify(shuffled(save))))!;
}

const at = (day: number, hour = 10) =>
  new Date(Date.UTC(2026, 10, day, hour)).toISOString();

const memory = (save: CloudSave) => getUnassignedGameProgress(save.progress, "memory");

console.log("\nCambiar de teléfono");
{
  const old = device(() => {
    saveMemoryResult({ playedLevel: 1, sessionStars: 3, accuracy: 90, timeMs: 20000, playedAt: at(1) });
    saveMemoryResult({ playedLevel: 2, sessionStars: 2, accuracy: 80, timeMs: 30000, playedAt: at(2) });
    saveSession({ date: at(3), category: "lugares", stars: 5, total: 5 }, 2);
    saveProfile({ name: "Ana", avatarId: "fox", since: "2026-11-01" });
    toggleFavorite("memory");
  });
  const fresh = device(() => void ensureProfile("2026-12-08"));
  const merged = mergeSaves(fresh, throughDatabase(old));

  check("el nivel abierto llega al nuevo", memory(merged).unlocked === 3, `${memory(merged).unlocked}`);
  check("las estrellas también", merged.progress.totalStars === 5);
  check("y el perfil, que el recién estrenado no pisa", merged.profile?.value.name === "Ana" && merged.profile.value.avatarId === "fox");
  check("con su fecha de siempre", merged.profile?.value.since === "2026-11-01");
  check("y los favoritos", merged.favorites.ids.join() === "memory");

  store = new Map();
  writeDeviceSave(merged);
  check("escrito y vuelto a leer dice lo mismo", sameSave(readDeviceSave(), throughDatabase(merged)));
  check("y juntarlo otra vez no pide subir nada", sameSave(mergeSaves(readDeviceSave(), throughDatabase(merged)), throughDatabase(merged)));
}

console.log("\nMarcas que van con su nivel");
{
  const easy = device(() => {
    saveMemoryResult({ playedLevel: 1, sessionStars: 3, accuracy: 100, timeMs: 9000, playedAt: at(5) });
    saveTypingResult({ playedLevel: 1, sessionStars: 3, wpm: 80, accuracy: 99, correctChars: 200, playedAt: at(5) });
  });
  const hard = device(() => {
    saveMemoryResult({ playedLevel: 5, sessionStars: 1, accuracy: 60, timeMs: 95000, playedAt: at(1) });
    saveTypingResult({ playedLevel: 4, sessionStars: 1, wpm: 35, accuracy: 90, correctChars: 150, playedAt: at(1) });
  });
  for (const merged of [mergeSaves(easy, hard), mergeSaves(hard, easy)]) {
    const { best } = memory(merged);
    const typing = getUnassignedGameProgress(merged.progress, "typing").best;
    check("el tiempo del nivel 1 no se apunta al nivel 5", best.fastestMs === 95000 && best.fastestLevel === 5, JSON.stringify(best));
    check("ni las pulsaciones del 1 al 4", typing.wpm === 35 && typing.wpmLevel === 4, JSON.stringify(typing));
    check("la precisión, que no va con el nivel, es la mejor", best.accuracy === 100);
    check("el nivel elegido es el de la última partida", memory(merged).difficulty === 1);
  }
}

console.log("\nBorrar el progreso a propósito");
{
  const before = device(() =>
    saveMemoryResult({ playedLevel: 3, sessionStars: 3, accuracy: 90, timeMs: 50000, playedAt: at(1) }),
  );
  const cleared = device(() => {
    saveMemoryResult({ playedLevel: 3, sessionStars: 3, accuracy: 90, timeMs: 50000, playedAt: at(1) });
    clearProgress();
  });
  check("no vuelve desde otro aparato", memory(mergeSaves(before, cleared)).sessions === 0);
  check("ni desde la nube", memory(mergeSaves(cleared, before)).sessions === 0);
  const replayed = device(() => {
    writeSaveMeta({ resetAt: cleared.resetAt });
    saveMemoryResult({ playedLevel: 1, sessionStars: 2, accuracy: 70, timeMs: 40000, playedAt: at(9) });
  });
  const merged = mergeSaves(replayed, cleared);
  check("lo jugado después sí cuenta", memory(merged).sessions === 1 && memory(merged).unlocked === 2);
}

console.log("\nPerfil y favoritos");
{
  const base = device(() => {
    saveProfile({ name: "Ana", avatarId: "fox", since: "2026-11-01" });
    toggleFavorite("memory");
    toggleFavorite("typing");
    writeSaveMeta({ profileAt: at(1), favoritesAt: at(1) });
  });
  const edited = device(() => {
    saveProfile({ name: "Ana B", avatarId: "lion", since: "2026-11-05" });
    toggleFavorite("typing");
    writeSaveMeta({ profileAt: at(2), favoritesAt: at(2) });
  });
  for (const merged of [mergeSaves(base, edited), mergeSaves(edited, base)]) {
    check("manda el último que se editó", merged.profile?.value.name === "Ana B");
    check("y un favorito quitado se queda quitado", merged.favorites.ids.join() === "typing");
  }
}

console.log("\nDos personas en el mismo teléfono");
{
  store = new Map();
  saveMemoryResult({ playedLevel: 1, sessionStars: 3, accuracy: 90, timeMs: 20000, playedAt: at(1) });
  claimDevice("ana");
  check("lo jugado antes de pedir cuenta pasa a la primera que entra", memory(readDeviceSave()).sessions === 1);
  saveProfile({ name: "Ana", avatarId: "fox", since: "2026-11-01" });
  toggleFavorite("memory");
  writeSaveMeta({ synced: true });

  claimDevice("beto");
  check("la segunda cuenta empieza limpia", memory(readDeviceSave()).sessions === 0 && readStoredProfile() === null && getFavorites().length === 0);
  check("y sabe que aún no se ha juntado con su nube", !readSaveMeta().synced && readSaveMeta().owner === "beto");
  saveMemoryResult({ playedLevel: 1, sessionStars: 1, accuracy: 50, timeMs: 60000, playedAt: at(4) });

  claimDevice("ana");
  check("al volver la primera, lo suyo sigue ahí", memory(readDeviceSave()).best.accuracy === 90 && readStoredProfile()?.name === "Ana" && getFavorites().join() === "memory");
  check("y sigue junta con su nube", readSaveMeta().synced);
  claimDevice("ana");
  check("entrar otra vez con la misma no cambia nada", memory(readDeviceSave()).sessions === 1);

  forgetDevice("ana");
  check("borrar la cuenta se lleva lo suyo", getProgress().totalStars === 0 && memory(readDeviceSave()).sessions === 0 && readSaveMeta().owner === null);
  claimDevice("beto");
  check("pero no lo de la otra persona", memory(readDeviceSave()).best.accuracy === 50);
}

console.log("\nLo que no se entiende no se pisa");
{
  const mine = device(() =>
    saveMemoryResult({ playedLevel: 1, sessionStars: 3, accuracy: 90, timeMs: 20000, playedAt: at(1) }),
  );
  check("una copia de una versión más nueva no se lee", parseCloudSave({ ...mine, version: 2 }) === null);
  check("ni algo que no es una copia", parseCloudSave("hola") === null && parseCloudSave(null) === null);
  check("una copia vacía o rota se queda en nada, sin romper", memory(parseCloudSave({ version: 1 })!).sessions === 0);

  const raw = JSON.parse(JSON.stringify(mine));
  raw.progress.byGrade.unassigned["juego-nuevo"] = { unlocked: 4 };
  const upload = JSON.parse(JSON.stringify(toUpload(mergeSaves(mine, parseCloudSave(raw)!), raw)));
  check("un juego que esta versión no conoce se conserva al subir", upload.progress.byGrade.unassigned["juego-nuevo"]?.unlocked === 4);
  const reset = device(() => clearProgress());
  const afterReset = JSON.parse(JSON.stringify(toUpload(mergeSaves(reset, parseCloudSave(raw)!), raw)));
  check("salvo que se borrara el progreso", afterReset.progress.byGrade.unassigned?.["juego-nuevo"] === undefined);
}

console.log("\nLas palabras que ya salieron son de cada aparato");
{
  const other = device(() =>
    saveWordScrambleResult({ playedLevel: 1, sessionStars: 3, perfectWords: 8, playedAt: at(1) }),
  );
  store = new Map();
  saveWordScrambleRecent(["es-sol"]);
  check("no se suben", readDeviceSave().progress.wordScrambleRecent === undefined);
  writeDeviceSave(mergeSaves(readDeviceSave(), other));
  check("y traer algo de la nube no las borra", getProgress().wordScrambleRecent?.join() === "es-sol");
}

console.log("\nCon progresos inventados, siempre");
{
  // Un generador con semilla: si algo falla, falla igual la próxima vez.
  let seed = 20261208;
  const random = (max: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * max);
  };
  const invent = () =>
    device(() => {
      // En orden, como en la aplicación: cada partida es posterior a la de antes.
      let day = 1;
      for (let plays = random(12); plays > 0; plays -= 1) {
        day += 1 + random(2);
        const common = {
          playedLevel: (1 + random(5)) as Difficulty,
          sessionStars: random(4) as Stars,
          accuracy: random(101),
          playedAt: at(day, random(24)),
        };
        const kind = random(6);
        if (kind === 0) saveMemoryResult({ ...common, timeMs: 1000 + random(90000) });
        if (kind === 1) saveTypingResult({ ...common, wpm: random(90), correctChars: random(300) });
        if (kind === 2) saveColoringResult({ ...common, pictures: 2 });
        if (kind === 3) saveTracingResult({ ...common, completed: 5, exerciseStars: random(16), attempts: 5 + random(9) });
        if (kind === 4) saveWordScrambleResult({ ...common, perfectWords: random(11) });
        if (kind === 5) {
          const category = (["lugares", "numeros", "colores"] as const)[random(3)];
          saveSession({ date: common.playedAt, category, stars: random(6), total: 5 }, 1 + random(3));
        }
      }
      if (random(3) === 0) saveProfile({ name: `P${random(99)}`, avatarId: "fox", since: "2026-11-01" });
      if (random(2) === 0) toggleFavorite("memory");
      writeSaveMeta({
        resetAt: random(4) === 0 ? at(1 + random(3)) : null,
        profileAt: random(2) === 0 ? at(1 + random(28), random(24)) : null,
        favoritesAt: random(2) === 0 ? at(1 + random(28), random(24)) : null,
      });
    });

  const ids = ["lugares", "numeros", "colores", "memory", "typing", "coloring", "tracing", "scramble"] as const;
  const ROUNDS = 400;
  let order = 0, repeat = 0, chain = 0, drops = 0;
  for (let round = 0; round < ROUNDS; round += 1) {
    const [a, b, c] = [invent(), invent(), invent()];
    const ab = mergeSaves(a, b);
    if (!sameSave({ ...ab, profile: null, favorites: a.favorites }, { ...mergeSaves(b, a), profile: null, favorites: a.favorites })) order += 1;
    if (!sameSave(mergeSaves(ab, b), ab) || !sameSave(mergeSaves(a, ab), ab)) repeat += 1;
    const left = mergeSaves(ab, c).progress;
    const right = mergeSaves(a, mergeSaves(b, c)).progress;
    if (ids.some((id) => getUnassignedGameProgress(left, id).unlocked !== getUnassignedGameProgress(right, id).unlocked) || left.totalStars !== right.totalStars) chain += 1;
    for (const side of [a, b]) {
      if (side.resetAt !== ab.resetAt) continue;
      for (const id of ids) {
        const [was, is] = [getUnassignedGameProgress(side.progress, id), getUnassignedGameProgress(ab.progress, id)];
        if (is.unlocked < was.unlocked || is.stars < was.stars || is.sessions < was.sessions) drops += 1;
      }
      if (ab.progress.totalStars < side.progress.totalStars) drops += 1;
    }
  }
  check(`da igual quién se junte con quién (${ROUNDS} parejas)`, order === 0, `${order}`);
  check("repetirlo no cambia nada", repeat === 0, `${repeat}`);
  check("con tres aparatos da igual el orden", chain === 0, `${chain}`);
  check("y ningún nivel, estrella ni sesión baja", drops === 0, `${drops}`);
}

console.log(
  failures === 0
    ? `\nNube comprobada — ${checks} comprobaciones, todas en verde.\n`
    : `\nNube con fallos — ${failures} de ${checks} comprobaciones.\n`,
);
process.exit(failures === 0 ? 0 : 1);
