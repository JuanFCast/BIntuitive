"use client";

import { useSyncExternalStore } from "react";
import { ADMOB_INTERSTITIAL, IS_IOS_APP, SHOWS_ADS } from "./buildTarget";
import { isMuted } from "./storage";

/**
 * Los anuncios de la app de tienda: uno a pantalla completa al terminar cada
 * partida, seguido de la oferta de Plus, y ninguno con Plus. Abandonar una partida
 * no lleva a los resultados, así que tampoco a un anuncio.
 *
 * Todo pasa por aquí y nada más importa el paquete de AdMob. Tres reglas:
 *
 * - **Entre partidas, no encima de los resultados.** Sale al pulsar "jugar otra
 *   vez" o "volver" (`ResultActions`), que es cuando se ha visto la puntuación.
 *   Que aparezca solo, con el dedo yendo a un botón, es un toque sin querer, y
 *   AdMob cierra cuentas por eso.
 * - **Nadie espera por un anuncio.** Se carga de antemano; si al pulsar no está
 *   listo, se sigue jugando y ya saldrá en la siguiente.
 * - **Antes de pedir el primero va el consentimiento.** Lo gestiona Google (UMP):
 *   decide según el país si hay que preguntar, y pregunta él. En iPhone va después
 *   el permiso de seguimiento de Apple, y decir que no deja jugar igual.
 */

/** Google da por caducado un anuncio a la hora de cargarlo. */
const AD_LIFETIME_MS = 55 * 60_000;

type Sdk = typeof import("@capacitor-community/admob");

/** Cargado, con el consentimiento resuelto e inicializado. Si no, `null`. */
let sdk: Sdk | null = null;
let starting = false;
let loading = false;
let loadedAt: number | null = null;

let privacyOptions = false;
const listeners = new Set<() => void>();

/**
 * Resuelve el consentimiento y arranca AdMob, una sola vez. Si falla —sin red, lo
 * normal— no hay anuncios y se vuelve a intentar en la siguiente visita al panal.
 */
export async function startAds(): Promise<void> {
  if (!SHOWS_ADS || sdk || starting) return;
  starting = true;
  try {
    const loaded = await import("@capacitor-community/admob");
    const { AdMob, AdmobConsentStatus, MaxAdContentRating } = loaded;

    let consent = await AdMob.requestConsentInfo();
    if (consent.status === AdmobConsentStatus.REQUIRED && consent.isConsentFormAvailable) {
      consent = await AdMob.showConsentForm();
    }
    // Como texto: el paquete no exporta este enum.
    privacyOptions = String(consent.privacyOptionsRequirementStatus) === "REQUIRED";
    listeners.forEach((listener) => listener());
    if (!consent.canRequestAds) return;
    if (IS_IOS_APP) await askTracking(loaded);

    // Es para mayores de 18, pero una aplicación de aprender no enseña anuncios
    // de apuestas ni de alcohol entre partida y partida.
    await AdMob.initialize({ maxAdContentRating: MaxAdContentRating.Teen });
    sdk = loaded;
    void loadAd();
  } catch {
    // Sin anuncios hasta el próximo intento: jugar no depende de esto.
  } finally {
    starting = false;
  }
}

/**
 * El permiso de seguimiento de Apple (ATT). Solo se pregunta la primera vez: iOS
 * no deja repetirlo. Diga lo que diga hay anuncios; sin permiso, no personalizados.
 */
async function askTracking({ AdMob }: Sdk): Promise<void> {
  try {
    const { status } = await AdMob.trackingAuthorizationStatus();
    if (status === "notDetermined") await AdMob.requestTrackingAuthorization();
  } catch {
    // Sin respuesta es como un no: el identificador de publicidad no se lee.
  }
}

/** Si hay un anuncio listo para salir ya. */
export function isAdReady(): boolean {
  return sdk !== null && loadedAt !== null && Date.now() - loadedAt < AD_LIFETIME_MS;
}

async function loadAd(): Promise<void> {
  if (!sdk || loading || isAdReady()) return;
  loading = true;
  try {
    await sdk.AdMob.setApplicationMuted({ muted: isMuted() });
    await sdk.AdMob.prepareInterstitial({ adId: ADMOB_INTERSTITIAL });
    loadedAt = Date.now();
  } catch {
    // No había anuncio que servir. Se vuelve a pedir al terminar otra partida.
    loadedAt = null;
  } finally {
    loading = false;
  }
}

/** Al terminar una partida: pide otro si el anterior falló o caducó. */
export function prepareAd(): void {
  void loadAd();
}

/**
 * Enseña el anuncio cargado. Termina cuando ya está en pantalla, no cuando se
 * cierra: quien llama cambia de pantalla por detrás y al cerrarlo ya está donde
 * iba. Devuelve `false` si no se pudo enseñar.
 */
export async function showAd(): Promise<boolean> {
  if (!sdk) return false;
  loadedAt = null;
  try {
    await sdk.AdMob.setApplicationMuted({ muted: isMuted() });
    await sdk.AdMob.showInterstitial();
    // El de la partida siguiente, ya: hay partidas de medio minuto.
    void loadAd();
    return true;
  } catch {
    return false;
  }
}

/**
 * Si hay que ofrecer cambiar el consentimiento. Donde se preguntó es obligatorio
 * poder cambiar de opinión; donde no, el botón no llevaría a ningún sitio.
 */
export function useAdPrivacyOptions(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => privacyOptions,
    () => false,
  );
}

export async function openAdPrivacyOptions(): Promise<void> {
  try {
    const { AdMob } = await import("@capacitor-community/admob");
    await AdMob.showPrivacyOptionsForm();
    // Quien dijo que no al principio puede haber dicho ahora que sí.
    void startAds();
  } catch {
    // El formulario es de Google y necesita red; sin ella no se abre.
  }
}
