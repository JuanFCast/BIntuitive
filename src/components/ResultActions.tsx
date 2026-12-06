"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PlusAfterAd from "./PlusAfterAd";
import { isAdReady, prepareAd, showAd } from "@/lib/ads";
import { SHOWS_ADS } from "@/lib/buildTarget";
import { useLanguage } from "@/lib/i18n";
import { getPlusOffer, usePlus, type PlusOffer } from "@/lib/plus";
import { EXPLORE } from "@/lib/routes";
import { cancelSpeech } from "@/lib/speech";

/**
 * El par de botones con el que termina cualquier actividad: repetir y volver a
 * Explore.
 *
 * Las siete superficies acaban igual, así que los botones se definen una vez.
 * Lo que cambia es la etiqueta de repetir, que cada juego escribe a su manera;
 * la salida es siempre la misma y siempre lleva al panal.
 *
 * El secundario es blanco con borde de tinta, como la casa del encabezado: en
 * esta aplicación "salir" se ve así en todas partes.
 *
 * Como todas las partidas terminan aquí, aquí salen los anuncios de la app de
 * tienda: al pulsar cualquiera de los dos va el anuncio, al cerrarlo la oferta de
 * Plus, y después lo que se pidió (ver `ads.ts`). Sin anuncio listo, o con Plus,
 * los botones hacen lo de siempre.
 */
export default function ResultActions({
  playAgainLabel,
  onPlayAgain,
}: {
  playAgainLabel: string;
  onPlayAgain: () => void;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const { status } = usePlus();
  const showingAd = useRef(false);
  const offerRef = useRef<PlusOffer | null>(null);
  const [afterAd, setAfterAd] = useState<{ offer: PlusOffer; next: () => void } | null>(null);

  // El precio se pide ya, para que la oferta esté entera al cerrar el anuncio.
  useEffect(() => {
    if (!SHOWS_ADS || status === "active" || status === "loading") return;
    prepareAd();
    if (status === "free") {
      void getPlusOffer().then((offer) => {
        offerRef.current = offer;
      });
    }
  }, [status]);

  /** `true` si sale un anuncio; entonces `next` ocurre después. */
  const adBefore = (next: () => void): boolean => {
    if (showingAd.current) return true;
    if (status === "active" || status === "loading" || !isAdReady()) return false;
    showingAd.current = true;
    cancelSpeech();
    // `showAd` termina con el anuncio ya puesto: lo que sigue se pinta detrás y
    // es lo primero que se ve al cerrarlo. Sin precio no hay nada que ofrecer.
    void showAd().then((shown) => {
      showingAd.current = false;
      if (shown && offerRef.current) setAfterAd({ offer: offerRef.current, next });
      else next();
    });
    return true;
  };

  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={() => {
          if (!adBefore(onPlayAgain)) onPlayAgain();
        }}
        className="min-h-14 flex-1 break-words rounded-2xl border-b-8 border-[#9b7600] bg-sun px-4 py-3 text-xl font-extrabold leading-snug text-black shadow-lg transition-transform active:scale-95 active:border-b-4 sm:px-6"
      >
        {playAgainLabel}
      </button>
      <Link
        href={EXPLORE}
        onClick={(event) => {
          if (adBefore(() => router.push(EXPLORE))) event.preventDefault();
        }}
        className="flex min-h-14 flex-1 items-center justify-center break-words rounded-2xl border-b-8 border-ink/15 bg-white px-4 py-3 text-center text-xl font-extrabold leading-snug text-ink shadow-lg transition-transform active:scale-95 active:border-b-4 sm:px-6"
      >
        {t("backHomeAction")}
      </Link>
      {afterAd && (
        <PlusAfterAd
          offer={afterAd.offer}
          onClose={() => {
            setAfterAd(null);
            afterAd.next();
          }}
        />
      )}
    </div>
  );
}
