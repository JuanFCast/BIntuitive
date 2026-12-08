"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  claimDevice,
  mergeSaves,
  parseCloudSave,
  readDeviceSave,
  sameSave,
  toUpload,
  writeDeviceSave,
} from "./cloudSave";
import {
  notifyRemoteChange,
  onLocalChange,
  onRemoteChange,
  readSaveMeta,
  writeSaveMeta,
} from "./saveMeta";
import { getSupabase } from "./supabase";

/**
 * Lleva y trae el progreso de la cuenta (`player_saves`, en `supabase/migrations/`).
 *
 * El dispositivo sigue siendo donde se juega y se guarda: los juegos no saben nada
 * de esto. Aquí se lee la copia de la nube, se junta con la de aquí
 * (`cloudSave.ts`), se escribe el resultado y se sube si cambió algo. Pasa al
 * entrar, un momento después de cada partida, al volver la conexión, al volver a la
 * aplicación y al dejarla.
 *
 * **Nunca se espera por la nube para jugar**, con una excepción: la primera vez que
 * una cuenta entra en un aparato, porque lo que hay que enseñar está en la nube. Y
 * ni entonces más de unos segundos. Sin conexión, sin la tabla creada o con un
 * error cualquiera, se juega igual y se reintenta en la siguiente ocasión.
 */

const TABLE = "player_saves";

/** Tras una partida se guardan varias cosas seguidas: se suben juntas. */
const PUSH_DELAY_MS = 1500;

/** Lo que espera la primera entrada en un aparato nuevo. */
const FIRST_SYNC_WAIT_MS = 5000;

/** Otro aparato escribió mientras tanto: cuántas veces se vuelve a juntar. */
const MAX_TRIES = 4;

type CloudState = {
  user: string | null;
  /** Si ya se puede enseñar lo de esta cuenta. */
  ready: boolean;
  /** Si lo último que se hizo aquí ya está en la nube. */
  saved: boolean;
};

let state: CloudState = { user: null, ready: false, saved: false };
const listeners = new Set<() => void>();

function setState(changes: Partial<CloudState>): void {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Una pasada entera. `false` si no se pudo, por lo que sea. */
async function syncOnce(user: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;

  for (let attempt = 0; attempt < MAX_TRIES; attempt += 1) {
    const found = await supabase
      .from(TABLE)
      .select("data, revision")
      .eq("user_id", user)
      .maybeSingle();
    // Mientras contestaba se pudo salir de la cuenta o entrar con otra.
    if (found.error || state.user !== user) return false;

    const raw: unknown = found.data?.data ?? null;
    const cloud = parseCloudSave(raw);
    // Una copia que no se entiende es de una versión más nueva: no se pisa.
    if (raw !== null && !cloud) return false;

    // De aquí al final de la escritura no hay esperas: nada guardado entre medias
    // por un juego puede perderse.
    const device = readDeviceSave();
    // La primera vez, lo jugado aquí cuenta aunque la cuenta borrara su progreso
    // alguna vez: ese borrado no iba por esto.
    if (!readSaveMeta().synced && cloud && device.resetAt === null) {
      device.resetAt = cloud.resetAt;
    }
    const merged = cloud ? mergeSaves(device, cloud) : device;
    if (cloud && !sameSave(merged, readDeviceSave())) {
      writeDeviceSave(merged);
      notifyRemoteChange();
    }

    if (cloud && sameSave(merged, cloud)) {
      writeSaveMeta({ synced: true });
      return true;
    }

    const data = toUpload(merged, raw);
    const pushed = found.data
      ? await supabase
          .from(TABLE)
          .update({ data })
          .eq("user_id", user)
          .eq("revision", found.data.revision)
          .select("revision")
      : await supabase.from(TABLE).insert({ user_id: user, data }).select("revision");

    if (state.user !== user) return false;
    // Nada escrito sin error, o la fila ya existía (23505): se adelantó otro aparato.
    const lostRace = pushed.error ? pushed.error.code === "23505" : pushed.data.length === 0;
    if (lostRace) continue;
    if (pushed.error) return false;

    writeSaveMeta({ synced: true });
    return true;
  }
  return false;
}

let running: Promise<void> | null = null;
let again = false;

/** Una sola pasada a la vez; si algo cambia durante ella, se repite al acabar. */
function sync(): Promise<void> {
  const { user } = state;
  if (!user) return Promise.resolve();
  if (running) {
    again = true;
    return running;
  }

  running = (async () => {
    do {
      again = false;
      const current = state.user;
      if (!current) break;
      const ok = await syncOnce(current).catch(() => false);
      if (state.user === current) setState({ saved: ok && !again });
      // Si falló no se insiste: ya habrá otra ocasión, y sin red sería un bucle.
      if (!ok && state.user === current) break;
    } while (again);
    running = null;
  })();
  return running;
}

let pushTimer: ReturnType<typeof setTimeout> | undefined;

function syncSoon(): void {
  if (!state.user) return;
  setState({ saved: false });
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => void sync(), PUSH_DELAY_MS);
}

function syncNow(): void {
  clearTimeout(pushTimer);
  void sync();
}

function start(user: string): () => void {
  // Antes que nada y sin esperas: que no se vea ni un instante lo de otra persona.
  claimDevice(user);
  const known = readSaveMeta().synced;
  setState({ user, ready: known, saved: false });

  const first = sync();
  if (!known) {
    const open = () => {
      if (state.user === user && !state.ready) setState({ ready: true });
    };
    void first.then(open);
    setTimeout(open, FIRST_SYNC_WAIT_MS);
  }

  const onVisibility = () => {
    // Al dejar la aplicación, lo pendiente; al volver, lo de otros aparatos.
    if (document.visibilityState === "visible" || !state.saved) syncNow();
  };
  const stopListening = onLocalChange(syncSoon);
  window.addEventListener("online", syncNow);
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    stopListening();
    window.removeEventListener("online", syncNow);
    document.removeEventListener("visibilitychange", onVisibility);
    clearTimeout(pushTimer);
    setState({ user: null, ready: false, saved: false });
  };
}

/** Sube lo pendiente antes de cerrar la sesión. Quien llama pone el límite de espera. */
export async function flushSave(): Promise<void> {
  clearTimeout(pushTimer);
  if (state.user && !state.saved) await sync();
}

/**
 * Mantiene al día el progreso de la cuenta mientras haya sesión. Devuelve si ya se
 * puede enseñar la aplicación. Lo monta `AccountGate`, una sola vez.
 */
export function useCloudSave(user: string | null): boolean {
  useEffect(() => (user ? start(user) : undefined), [user]);
  return useSyncExternalStore(
    subscribe,
    () => user !== null && state.user === user && state.ready,
    () => false,
  );
}

/** Si lo último que se hizo en este aparato ya está guardado en la cuenta. */
export function useIsSaved(): boolean {
  return useSyncExternalStore(subscribe, () => state.saved, () => false);
}

let remoteVersion = 0;
onRemoteChange(() => {
  remoteVersion += 1;
});

/**
 * Cambia cada vez que llega algo de la nube. Las pantallas que leen el progreso al
 * montarse lo ponen en las dependencias de su efecto para volver a leerlo.
 */
export function useRemoteVersion(): number {
  return useSyncExternalStore(onRemoteChange, () => remoteVersion, () => 0);
}
