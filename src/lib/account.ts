"use client";

import { useSyncExternalStore } from "react";
import type { AuthError, Session, SupabaseClient } from "@supabase/supabase-js";
import { forgetDevice } from "./cloudSave";
import { flushSave } from "./cloudSync";
import type { MessageKey } from "./i18n";
import type { Language } from "./language";
import {
  clearStoredSession,
  getSupabase,
  IS_SUPABASE_CONFIGURED,
  readStoredSession,
} from "./supabase";
import { AUTH_CALLBACK, RESET_PASSWORD } from "./routes";

/**
 * La cuenta de quien juega: registro, entrada, salida y contraseña.
 *
 * Todo pasa por aquí y nada más importa el cliente de Supabase para la
 * cuenta, así que el día que llegue Google (u otro proveedor) se añade una
 * función en este archivo y las pantallas no cambian.
 *
 * La cuenta es de la persona adulta que juega: no hay cuentas de tutor ni
 * perfiles colgando de otra. Nombre y fecha de nacimiento viajan en los
 * metadatos del registro, y la base los copia a `profiles` con el disparador
 * de `supabase/migrations/`, que además rechaza a quien tenga menos de 18.
 */

export type AccountUser = {
  id: string;
  email: string;
  name: string;
  birthdate: string | null;
};

export type AccountState =
  /** Todavía no se sabe: el cliente está leyendo la sesión guardada. */
  | { status: "loading" }
  /** No hay proyecto configurado, así que tampoco cuentas: solo en desarrollo. */
  | { status: "unavailable" }
  /** `deleted`: la cuenta se acaba de borrar, y la portada lo confirma. */
  | { status: "signed-out"; deleted?: true }
  | { status: "signed-in"; user: AccountUser };

/** Resultado de una operación de cuenta: o sale, o trae el porqué traducible. */
export type AccountResult<T = void> =
  | ({ ok: true } & (T extends void ? unknown : { value: T }))
  | { ok: false; error: MessageKey };

const LOADING: AccountState = { status: "loading" };
const UNAVAILABLE: AccountState = { status: "unavailable" };
const SIGNED_OUT: AccountState = { status: "signed-out" };

let state: AccountState = IS_SUPABASE_CONFIGURED ? LOADING : UNAVAILABLE;
let started = false;
let justDeleted = false;
/** Cuál fue el último cambio de sesión, para que uno lento no pise al siguiente. */
let turn = 0;
const listeners = new Set<() => void>();

function toUser(session: Session): AccountUser {
  const metadata = (session.user.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: session.user.id,
    email: session.user.email ?? "",
    name: typeof metadata.full_name === "string" ? metadata.full_name : "",
    birthdate: typeof metadata.birthdate === "string" ? metadata.birthdate : null,
  };
}

function setState(next: AccountState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

function fromSession(session: Session | null): AccountState {
  return session ? { status: "signed-in", user: toUser(session) } : SIGNED_OUT;
}

function markSignedOut(): void {
  turn += 1;
  setState(justDeleted ? { status: "signed-out", deleted: true } : SIGNED_OUT);
}

function atMost(ms: number, work: Promise<unknown>): Promise<unknown> {
  return Promise.race([work, new Promise((resolve) => setTimeout(resolve, ms))]);
}

/** Lo que se espera a que el servidor se entere de que se cierra la sesión. */
const SIGN_OUT_WAIT_MS = 3000;

/**
 * Cierra la sesión en este dispositivo, pase lo que pase con la red. El cliente
 * avisa al servidor y, si no contesta, se niega a cerrarla: sin conexión no se
 * podría salir de la cuenta en un teléfono prestado. Se le da un momento y
 * después la sesión se olvida aquí igualmente.
 */
async function closeSession(supabase: SupabaseClient): Promise<void> {
  await atMost(
    SIGN_OUT_WAIT_MS,
    supabase.auth.signOut({ scope: "local" }).catch(() => undefined),
  );
  await clearStoredSession();
  markSignedOut();
}

/**
 * Empieza a escuchar la sesión, una sola vez por pestaña. Se hace al primer
 * suscriptor y no al importar: así el cliente no se crea en pantallas que no
 * preguntan por la cuenta, y nunca en el servidor.
 */
function start(): void {
  if (started) return;
  const supabase = getSupabase();
  if (!supabase) return;
  started = true;

  // Primero lo guardado, que contesta al momento y sin red. Después manda lo que
  // diga el cliente, salvo su "no hay sesión" por falta de conexión: entonces la
  // sesión sigue guardada y se mantiene (ver `readStoredSession`).
  const settle = async (session: Session | null) => {
    turn += 1;
    const mine = turn;
    const known = session ?? (await readStoredSession());
    if (mine === turn) setState(fromSession(known));
  };

  void readStoredSession().then((stored) => {
    if (turn === 0 && stored) setState(fromSession(stored));
  });
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") {
      markSignedOut();
      return;
    }
    justDeleted = false;
    void settle(session);
  });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

/** El estado de la cuenta, reactivo. En el servidor siempre es "cargando". */
export function useAccount(): AccountState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => (IS_SUPABASE_CONFIGURED ? LOADING : UNAVAILABLE),
  );
}

/**
 * Traduce un error de Supabase a una frase de la aplicación.
 *
 * Se decide por el `code`, que es estable, y no por el mensaje, que Supabase
 * cambia sin avisar. Lo que no se reconoce cae en un mensaje genérico: nunca
 * se le enseña a nadie un texto técnico en inglés en mitad de la pantalla.
 */
function describe(error: AuthError): MessageKey {
  // Sin red, `status` es 0 y no hay código: el servidor ni llegó a contestar.
  if (error.name === "AuthRetryableFetchError" || error.status === 0) {
    return "authErrorNetwork";
  }

  switch (error.code) {
    case "user_already_exists":
    case "email_exists":
      return "authErrorEmailTaken";
    case "weak_password":
      return "authErrorPasswordWeak";
    case "email_address_invalid":
      return "authErrorEmailInvalid";
    // El correo de prueba de Supabase solo envía a los miembros del proyecto.
    // Con un SMTP propio configurado esto deja de pasar.
    case "email_address_not_authorized":
      return "authErrorEmailUndeliverable";
    case "invalid_credentials":
      return "authErrorInvalidCredentials";
    case "email_not_confirmed":
      return "authErrorEmailNotConfirmed";
    case "same_password":
      return "authErrorSamePassword";
    // Supabase no distingue un código mal escrito de uno caducado: los dos
    // llegan como `otp_expired`, y la salida es la misma, pedir otro.
    case "otp_expired":
      return "authErrorCodeInvalid";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "authErrorRateLimit";
    case "signup_disabled":
      return "authErrorSignupDisabled";
    // El disparador de `profiles` rechaza el alta de un menor con una
    // excepción, y Supabase la entrega como `unexpected_failure`, igual que
    // cualquier otro fallo de la base. No se puede distinguir, así que cae en
    // el genérico: la edad ya la comprueba la pantalla antes de enviar, y
    // decir "eres menor" por una base mal configurada sería mentir.
    default:
      return "authErrorGeneric";
  }
}

function unavailable(): { ok: false; error: MessageKey } {
  return { ok: false, error: "accountsUnavailable" };
}

/** Dirección absoluta dentro de esta misma aplicación, para los enlaces del correo. */
function here(path: string): string {
  return `${window.location.origin}${path}`;
}

export type SignUpInput = {
  name: string;
  /** ISO corto, `YYYY-MM-DD`. */
  birthdate: string;
  email: string;
  password: string;
  language: Language;
};

/**
 * Crea la cuenta. Con la confirmación por correo activada —lo normal— no hay
 * sesión hasta que se escribe el código del correo (`verifyEmailCode`), y
 * `needsConfirmation` lo dice. El `emailRedirectTo` se queda para los correos
 * con enlace que ya se enviaron antes de pasar al código. Si el
 * proyecto la tuviera desactivada, se entra directamente.
 *
 * Con la confirmación activada Supabase no avisa de que el correo ya existe
 * (para no revelar quién tiene cuenta): devuelve un usuario sin identidades y
 * no envía nada. Se trata igual que un alta, y la pantalla de "revisa tu
 * correo" ofrece iniciar sesión por si acaso.
 */
export async function signUp(
  input: SignUpInput,
): Promise<AccountResult<{ needsConfirmation: boolean }>> {
  const supabase = getSupabase();
  if (!supabase) return unavailable();

  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      emailRedirectTo: here(AUTH_CALLBACK),
      data: {
        full_name: input.name.trim(),
        birthdate: input.birthdate,
        language: input.language,
      },
    },
  });

  if (error) return { ok: false, error: describe(error) };
  return { ok: true, value: { needsConfirmation: !data.session } };
}

/** Vuelve a enviar el correo de confirmación de un alta. */
export async function resendConfirmation(email: string): Promise<AccountResult> {
  const supabase = getSupabase();
  if (!supabase) return unavailable();

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim(),
    options: { emailRedirectTo: here(AUTH_CALLBACK) },
  });

  return error ? { ok: false, error: describe(error) } : { ok: true };
}

/**
 * Activa la cuenta con el código que llega por correo y abre la sesión.
 *
 * Es la forma principal de confirmar el alta, y no el enlace: un enlace se
 * abre donde quiera el lector de correo —en el teléfono, casi siempre dentro
 * de su propio navegador— y la sesión se quedaba ahí, así que luego había que
 * volver a entrar en la aplicación. El código se escribe en la misma pantalla
 * que lo pidió y la sesión queda donde se está jugando, también dentro de la
 * aplicación de tienda.
 */
export async function verifyEmailCode(email: string, code: string): Promise<AccountResult> {
  const supabase = getSupabase();
  if (!supabase) return unavailable();

  const { error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: code.trim(),
    type: "email",
  });

  return error ? { ok: false, error: describe(error) } : { ok: true };
}

export async function signIn(email: string, password: string): Promise<AccountResult> {
  const supabase = getSupabase();
  if (!supabase) return unavailable();

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  return error ? { ok: false, error: describe(error) } : { ok: true };
}

/**
 * Envía el código para cambiar la contraseña. Supabase contesta igual exista
 * o no la cuenta, y la pantalla también: decir "ese correo no existe" le
 * contaría a cualquiera quién está registrado.
 *
 * El `redirectTo` se queda para los correos con enlace: los que se enviaron
 * antes de pasar al código y los que salgan mientras la plantilla del panel
 * siga siendo la antigua.
 */
export async function sendPasswordReset(email: string): Promise<AccountResult> {
  const supabase = getSupabase();
  if (!supabase) return unavailable();

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: here(RESET_PASSWORD),
  });

  return error ? { ok: false, error: describe(error) } : { ok: true };
}

/**
 * Comprueba el código de "olvidé mi contraseña" y abre la sesión con la que
 * después se guarda la nueva (`updatePassword`). Es un código y no un enlace
 * por lo mismo que el del alta: desde la aplicación de tienda, un enlace
 * abriría el navegador y la sesión se quedaría allí.
 */
export async function verifyRecoveryCode(email: string, code: string): Promise<AccountResult> {
  const supabase = getSupabase();
  if (!supabase) return unavailable();

  const { error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: code.trim(),
    type: "recovery",
  });

  return error ? { ok: false, error: describe(error) } : { ok: true };
}

/** Cambia la contraseña de la sesión abierta (la que abre el código del correo). */
export async function updatePassword(password: string): Promise<AccountResult> {
  const supabase = getSupabase();
  if (!supabase) return unavailable();

  const { error } = await supabase.auth.updateUser({ password });
  return error ? { ok: false, error: describe(error) } : { ok: true };
}

/**
 * Borra la cuenta de quien tiene la sesión abierta, para siempre: correo,
 * contraseña, nombre y fecha de nacimiento. Lo hace la función
 * `delete_own_account` de la base (ver `supabase/migrations/`), que solo puede
 * borrar la cuenta propia.
 *
 * El progreso se va con ella: la copia de la nube, porque la base la borra con la
 * cuenta, y la de este dispositivo, porque era suya. Después se cierra la sesión.
 * Las preferencias se quedan, que son del dispositivo.
 */
export async function deleteAccount(): Promise<AccountResult> {
  const supabase = getSupabase();
  if (!supabase) return unavailable();

  const { error } = await supabase.rpc("delete_own_account");
  // Un error de la base no es un `AuthError`: no pasa por `describe`, y todo
  // lo que puede decir aquí se resume en que la cuenta no se borró.
  if (error) return { ok: false, error: "authErrorDeleteFailed" };

  // El token ya no vale porque la cuenta no existe: se cierra solo aquí.
  if (state.status === "signed-in") forgetDevice(state.user.id);
  justDeleted = true;
  await closeSession(supabase);
  return { ok: true };
}

/**
 * Cierra la sesión en este dispositivo. El progreso y el perfil están en la cuenta
 * y una copia se queda aquí, apuntada a ella: nadie más la ve. Las preferencias
 * son del dispositivo y no se tocan.
 */
export async function signOut(): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  // Lo último jugado, a la cuenta antes de salir. Si no llega, se queda en este
  // dispositivo apuntado a ella y sube la próxima vez que entre.
  await atMost(SIGN_OUT_WAIT_MS, flushSave().catch(() => undefined));
  await closeSession(supabase);
}
