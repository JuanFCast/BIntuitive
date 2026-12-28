"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { PlusContent } from "./PlusScreen";
import { useFocusTrap } from "@/lib/focusTrap";
import { useLanguage } from "@/lib/i18n";
import { usePlus, type PlusOffer } from "@/lib/plus";

/**
 * La oferta de Plus al cerrar un anuncio: justo cuando se entiende para qué
 * sirve. Decir que no es un solo toque, en un botón siempre a la vista y sin
 * cuenta atrás; las tiendas rechazan las ofertas que no dejan salir.
 */
export default function PlusAfterAd({
  offer,
  onClose,
}: {
  offer: PlusOffer;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const bought = usePlus().status === "active";
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(true, panelRef, onClose);

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={t("plusName")}
      tabIndex={-1}
      className="fixed inset-0 z-[60] overflow-y-auto bg-cream text-left text-ink outline-none"
    >
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-4 pt-6">
        <PlusContent
          title={t("plusAfterAdTitle")}
          tagline={t("plusAfterAdTagline")}
          initialOffer={offer}
        />
        <div className="sticky bottom-0 -mx-4 bg-cream px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-14 w-full break-words rounded-2xl border-2 border-b-[6px] border-ink/15 bg-white px-5 py-3 text-xl font-extrabold leading-snug text-ink transition-transform active:scale-95 active:border-b-2"
          >
            {t(bought ? "plusContinue" : "plusNoThanks")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
