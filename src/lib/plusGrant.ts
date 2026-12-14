"use client";

import { useEffect } from "react";
import { SHOWS_PLUS } from "./buildTarget";
import { setPlusGranted } from "./plus";
import { getSupabase } from "./supabase";

/**
 * Plus regalado a una cuenta de BIntuitive (`plus_grants`, en `supabase/migrations/`).
 *
 * Es para quien revisa la app en la tienda: no compra suscripciones, y sin Plus no
 * podría abrir Puente de palabras. Las filas se añaden a mano en Supabase y la
 * aplicación solo lee la de la cuenta que ha entrado.
 *
 * No se guarda en el aparato: se pregunta cada vez que entra una cuenta. Sin
 * conexión no hay regalo, y la suscripción de verdad sigue funcionando igual,
 * porque esa la recuerda RevenueCat.
 */
const TABLE = "plus_grants";

async function readGrant(user: string): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const found = await supabase.from(TABLE).select("user_id").eq("user_id", user).maybeSingle();
  return !found.error && found.data !== null;
}

/** Lo monta `AccountGate` con la cuenta que haya; sin cuenta no hay regalo. */
export function usePlusGrant(user: string | null): void {
  useEffect(() => {
    if (!SHOWS_PLUS) return;
    if (!user) {
      setPlusGranted(false);
      return;
    }
    let current = true;
    void readGrant(user).then((granted) => {
      if (current) setPlusGranted(granted);
    });
    return () => {
      current = false;
      setPlusGranted(false);
    };
  }, [user]);
}
