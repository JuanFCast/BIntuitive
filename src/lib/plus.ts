"use client";

import { useSyncExternalStore } from "react";
import type {
  CustomerInfo,
  PurchasesPackage,
} from "@revenuecat/purchases-capacitor";
import { REVENUECAT_KEY, SHOWS_PLUS } from "./buildTarget";
import type { MessageKey } from "./i18n";

/**
 * BIntuitive Plus: quién lo tiene, cuánto cuesta, comprarlo y restaurarlo.
 *
 * Cobra la tienda (Google Play) y quien lleva la cuenta de las suscripciones es
 * RevenueCat. Todo pasa por aquí y nada más importa su paquete, igual que
 * `account.ts` con Supabase. Aquí no se guarda quién ha pagado: RevenueCat ya
 * recuerda en el teléfono la última respuesta, así que Plus sigue abierto sin
 * conexión, y una copia propia en `localStorage` la podría escribir cualquiera.
 *
 * No se le dice a RevenueCat quién es la persona: la suscripción es de la cuenta
 * de la tienda, tenga o no cuenta de BIntuitive, y "Restaurar compras" la
 * encuentra en un teléfono nuevo.
 */

/** Cómo se llama Plus en el panel de RevenueCat (Entitlements). */
const ENTITLEMENT = "plus";

/** Donde Google Play deja cancelar, si RevenueCat no da una dirección mejor. */
const PLAY_SUBSCRIPTIONS = "https://play.google.com/store/account/subscriptions";

export type PlusState = {
  /**
   * `unavailable`: este build no vende Plus (ver `SHOWS_PLUS`), así que no hay
   * candados. `loading`: todavía no ha contestado RevenueCat.
   */
  status: "unavailable" | "loading" | "free" | "active";
  /** Dónde se cancela o se cambia la suscripción. */
  manageUrl: string;
};

export type PlusOffer = {
  /** El precio al mes tal como lo escribe la tienda, en la moneda de cada país. */
  price: string;
  /** Días gratis que le tocan a esta persona; 0 si ya los gastó. */
  trialDays: number;
  item: PurchasesPackage;
};

/** `error: null` es que la persona cerró la compra: no hay nada que explicarle. */
export type PlusResult = { ok: true } | { ok: false; error: MessageKey | null };

const INITIAL: PlusState = {
  status: SHOWS_PLUS ? "loading" : "unavailable",
  manageUrl: PLAY_SUBSCRIPTIONS,
};

let state = INITIAL;
let started = false;
const listeners = new Set<() => void>();

function setState(next: PlusState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

function applyCustomer(info: CustomerInfo): boolean {
  const active = Boolean(info.entitlements.active[ENTITLEMENT]);
  setState({
    status: active ? "active" : "free",
    manageUrl: info.managementURL ?? PLAY_SUBSCRIPTIONS,
  });
  return active;
}

type Sdk = typeof import("@revenuecat/purchases-capacitor");
let sdk: Promise<Sdk> | null = null;

/**
 * Carga RevenueCat y lo configura una sola vez. Se carga al pedirlo para que la
 * web no lo descargue nunca.
 *
 * Devuelve el módulo y no `Purchases`: ese objeto contesta a cualquier nombre de
 * método, también a `then`, y una promesa que lo devolviera no terminaría nunca.
 */
function loadSdk(): Promise<Sdk> {
  sdk ??= import("@revenuecat/purchases-capacitor")
    .then(async (loaded) => {
      await loaded.Purchases.configure({ apiKey: REVENUECAT_KEY });
      await loaded.Purchases.addCustomerInfoUpdateListener(applyCustomer);
      return loaded;
    })
    .catch((error) => {
      sdk = null;
      throw error;
    });
  return sdk;
}

function start(): void {
  if (started || !SHOWS_PLUS) return;
  started = true;
  loadSdk()
    .then(({ Purchases }) => Purchases.getCustomerInfo())
    .then(({ customerInfo }) => applyCustomer(customerInfo))
    // Sin red y sin nada recordado no se sabe si pagó: se trata como gratis, y
    // al volver la conexión el aviso de RevenueCat lo corrige solo.
    .catch(() => {
      if (state.status === "loading") setState({ ...state, status: "free" });
    });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

/** El estado de Plus, reactivo. */
export function usePlus(): PlusState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL,
  );
}

const DAYS_PER_UNIT: Record<string, number> = { DAY: 1, WEEK: 7, MONTH: 30 };

/** La suscripción mensual que está a la venta, o `null` si no se pudo leer. */
export async function getPlusOffer(): Promise<PlusOffer | null> {
  try {
    const { Purchases } = await loadSdk();
    const item = (await Purchases.getOfferings()).current?.monthly;
    if (!item) return null;

    // Google solo manda la prueba gratis a quien todavía tiene derecho a ella.
    const trial = item.product.defaultOption?.freePhase?.billingPeriod;
    return {
      price: item.product.priceString,
      trialDays: trial ? trial.value * (DAYS_PER_UNIT[trial.unit] ?? 0) : 0,
      item,
    };
  } catch {
    return null;
  }
}

/** Traduce un error por su `code`, que es estable; nunca por el mensaje. */
function describe(error: unknown, codes: Sdk["PURCHASES_ERROR_CODE"]): MessageKey | null {
  switch ((error as { code?: string } | null)?.code) {
    case codes.PURCHASE_CANCELLED_ERROR:
      return null;
    case codes.PAYMENT_PENDING_ERROR:
      return "plusErrorPending";
    case codes.PRODUCT_ALREADY_PURCHASED_ERROR:
      return "plusErrorOwned";
    case codes.NETWORK_ERROR:
    case codes.OFFLINE_CONNECTION_ERROR:
      return "plusErrorNetwork";
    default:
      return "plusErrorGeneric";
  }
}

async function run(
  action: (loaded: Sdk) => Promise<{ customerInfo: CustomerInfo }>,
  notFound: MessageKey,
): Promise<PlusResult> {
  let loaded: Sdk;
  try {
    loaded = await loadSdk();
  } catch {
    return { ok: false, error: "plusErrorGeneric" };
  }
  try {
    const { customerInfo } = await action(loaded);
    return applyCustomer(customerInfo) ? { ok: true } : { ok: false, error: notFound };
  } catch (error) {
    return { ok: false, error: describe(error, loaded.PURCHASES_ERROR_CODE) };
  }
}

/** Abre la hoja de pago de la tienda. */
export function buyPlus(offer: PlusOffer): Promise<PlusResult> {
  return run(
    ({ Purchases }) => Purchases.purchasePackage({ aPackage: offer.item }),
    "plusErrorPending",
  );
}

/** Busca una suscripción ya pagada con esta cuenta de la tienda. */
export function restorePlus(): Promise<PlusResult> {
  return run(({ Purchases }) => Purchases.restorePurchases(), "plusRestoreNone");
}
