"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startAds } from "@/lib/ads";
import { usePlus } from "@/lib/plus";
import { EXPLORE, normalizePath } from "@/lib/routes";

/**
 * Arranca los anuncios al llegar al panal, y con ellos la pregunta de
 * consentimiento donde la ley la pide. En el panal y no en la portada: es lo
 * primero que se ve ya dentro, y todavía no hay ninguna partida que interrumpir.
 *
 * Con Plus no se arranca nada, así que a quien paga tampoco se le pregunta. No
 * pinta nada y solo se monta donde hay anuncios.
 */
export default function AdsStarter() {
  const onExplore = normalizePath(usePathname()) === EXPLORE;
  const { status } = usePlus();
  const wantsAds = status === "free" || status === "unavailable";

  useEffect(() => {
    if (onExplore && wantsAds) void startAds();
  }, [onExplore, wantsAds]);

  return null;
}
