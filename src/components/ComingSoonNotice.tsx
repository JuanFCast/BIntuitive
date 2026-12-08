"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n";
import { EXPLORE } from "@/lib/routes";

/**
 * Lo que aparece al enviar un formulario de cuenta sin proyecto de Supabase: solo
 * en desarrollo. Dice la verdad —no se ha creado ni enviado nada— y deja seguir.
 */
export default function ComingSoonNotice() {
  const { t } = useLanguage();

  return (
    <div className="text-center" role="status">
      <span className="text-4xl" aria-hidden="true">
        🐝
      </span>
      <p className="mx-auto mt-3 max-w-sm text-base font-semibold leading-snug text-ink/70">
        {t("accountsUnavailable")}
      </p>
      <Link
        href={EXPLORE}
        className="mt-5 flex min-h-14 w-full items-center justify-center break-words rounded-2xl border-b-8 border-[#9b7600] bg-sun px-5 py-3 text-lg font-extrabold leading-snug text-black shadow-lg transition-transform active:scale-95 active:border-b-4"
      >
        {t("landingContinue")}
      </Link>
    </div>
  );
}
