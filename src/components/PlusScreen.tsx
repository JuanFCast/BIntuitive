"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AuthAlert from "./AuthAlert";
import AuthButton from "./AuthButton";
import BrandMark from "./BrandMark";
import { hexagonImage } from "@/data/categories";
import { useDocumentTitle } from "@/lib/documentTitle";
import { useLanguage, type MessageKey } from "@/lib/i18n";
import {
  buyPlus,
  getPlusOffer,
  restorePlus,
  usePlus,
  type PlusOffer,
} from "@/lib/plus";
import { PRIVACY, TERMS } from "@/lib/routes";

/**
 * La pantalla de BIntuitive Plus: qué trae, cuánto cuesta y cómo se deja.
 *
 * La ven dos sitios: `/plus`, desde Perfil, y Puente de palabras cuando está
 * cerrado (`PlusGate`). Lo de dentro (`PlusContent`) sale además después de un
 * anuncio (`PlusAfterAd`). El precio y los días gratis los dice la tienda y nunca
 * se escriben aquí: cambian con el país, y quien ya gastó su prueba no puede
 * leer que tiene otra. Google y Apple exigen que antes de pagar se vea cuánto
 * se cobra, cada cuánto, que se renueva sola y cómo se cancela.
 */
export default function PlusScreen({ backHref }: { backHref: string }) {
  const { t } = useLanguage();
  useDocumentTitle(t("plusName"));

  return (
    <main className="landing-surface min-h-[100svh] px-4 py-5 text-ink sm:px-6 sm:py-8">
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col">
        <Link
          href={backHref}
          className="flex min-h-12 items-center gap-2 self-start rounded-full border-2 border-ink/15 bg-white px-4 text-base font-extrabold text-ink shadow-sm transition-transform active:scale-95"
        >
          <span aria-hidden="true">←</span>
          {t("back")}
        </Link>

        <div className="mt-6">
          <PlusContent title={t("plusName")} tagline={t("plusTagline")} />
        </div>
      </div>
    </main>
  );
}

/** Qué trae Plus y la tarjeta de comprarlo, o de que ya se tiene. */
export function PlusContent({
  title,
  tagline,
  initialOffer,
}: {
  title: string;
  tagline: string;
  /** El precio, si quien llama ya lo tiene: así no se ve cargar. */
  initialOffer?: PlusOffer;
}) {
  const { t } = useLanguage();
  const plus = usePlus();

  return (
    <>
      <header className="flex flex-col items-center text-center">
        <BrandMark size={72} priority />
        <h1 className="mt-3 text-balance break-words text-4xl font-extrabold leading-tight">
          {title}
        </h1>
        <p className="mt-1 text-lg font-bold leading-snug text-ink/70">{tagline}</p>
      </header>

      <ul className="mt-6 flex flex-col gap-4">
        <Benefit title={t("plusBenefitAds")} text={t("plusBenefitAdsText")}>
          <NoAdsIcon />
        </Benefit>
        <Benefit title={t("bridgeTitle")} text={t("plusBenefitBridgeText")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hexagonImage("bridge")} alt="" draggable={false} className="w-10 select-none" />
        </Benefit>
      </ul>

      <div className="mt-6 rounded-3xl border border-ink/10 bg-white p-5 shadow-[0_14px_40px_rgba(74,56,0,0.10)] sm:p-6">
        {plus.status === "active" ? (
          <Active manageUrl={plus.granted ? null : plus.manageUrl} />
        ) : (
          <Offer initialOffer={initialOffer} />
        )}
      </div>

      <nav className="mt-4 flex justify-center gap-4 text-sm font-bold text-ink/70">
        <Link href={TERMS} className="min-h-12 underline underline-offset-2">
          {t("legalTerms")}
        </Link>
        <Link href={PRIVACY} className="min-h-12 underline underline-offset-2">
          {t("legalPrivacy")}
        </Link>
      </nav>
    </>
  );
}

/** Un anuncio con su aspa. */
function NoAdsIcon() {
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10">
      <rect x="3" y="9" width="31" height="20" rx="4" fill="#fff" stroke="currentColor" strokeWidth="2.5" />
      <text x="18" y="24" textAnchor="middle" fontSize="13" fontWeight="800" fill="currentColor">
        AD
      </text>
      <circle cx="33" cy="29" r="7" fill="currentColor" />
      <path d="m30 26 6 6m0-6-6 6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function Benefit({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-4">
      <span
        aria-hidden="true"
        className="hex-cell flex h-16 w-16 shrink-0 items-center justify-center bg-sun text-black"
      >
        {children}
      </span>
      <span className="min-w-0">
        <span className="block break-words text-xl font-extrabold leading-snug">{title}</span>
        <span className="block break-words text-base font-semibold leading-snug text-ink/70">
          {text}
        </span>
      </span>
    </li>
  );
}

function Offer({ initialOffer }: { initialOffer?: PlusOffer }) {
  const { t } = useLanguage();
  /** `undefined` mientras se pregunta el precio; `null` si no se pudo leer. */
  const [offer, setOffer] = useState<PlusOffer | null | undefined>(initialOffer);
  const [busy, setBusy] = useState<"buy" | "restore" | null>(null);
  const [error, setError] = useState<MessageKey | null>(null);

  const load = useCallback(() => {
    setOffer(undefined);
    void getPlusOffer().then(setOffer);
  }, []);
  useEffect(() => {
    if (!initialOffer) load();
  }, [initialOffer, load]);

  const act = async (kind: "buy" | "restore") => {
    if (busy || (kind === "buy" && !offer)) return;
    setBusy(kind);
    setError(null);
    const result = await (kind === "buy" ? buyPlus(offer!) : restorePlus());
    setBusy(null);
    if (!result.ok) setError(result.error);
  };

  const values = offer ? { price: offer.price, days: offer.trialDays } : undefined;
  const hasTrial = Boolean(offer && offer.trialDays > 0);

  return (
    <>
      {offer === null ? (
        <>
          <p role="alert" className="text-center text-base font-bold leading-snug text-ink/80">
            {t("plusErrorOffer")}
          </p>
          <AuthButton type="button" onClick={load}>
            {t("plusRetry")}
          </AuthButton>
        </>
      ) : (
        <>
          {values && (
            <p className="text-balance text-center text-2xl font-extrabold leading-snug">
              {t(hasTrial ? "plusPriceTrial" : "plusPrice", values)}
            </p>
          )}
          <AuthAlert error={error} />
          <AuthButton
            type="button"
            onClick={() => void act("buy")}
            busy={!offer || busy === "buy"}
            busyLabel={t(offer ? "plusBuying" : "plusLoadingOffer")}
            disabled={busy === "restore"}
          >
            {values && hasTrial ? t("plusStartTrial", values) : t("plusSubscribe")}
          </AuthButton>
          {values && (
            <p className="mt-4 text-sm font-semibold leading-snug text-ink/70">
              {t(hasTrial ? "plusTermsTrial" : "plusTerms", values)} {t("plusCancelHow")}
            </p>
          )}
        </>
      )}

      <button
        type="button"
        onClick={() => void act("restore")}
        disabled={busy !== null}
        aria-busy={busy === "restore" || undefined}
        className="mt-3 min-h-12 w-full text-base font-extrabold text-ink/70 underline underline-offset-4 disabled:opacity-60"
      >
        {t(busy === "restore" ? "plusRestoring" : "plusRestore")}
      </button>
      {/* Sin precio no está el aviso de arriba, y restaurar también puede fallar. */}
      {offer === null && <AuthAlert error={error} />}
    </>
  );
}

/** `manageUrl` es `null` con Plus regalado: no hay suscripción que gestionar. */
function Active({ manageUrl }: { manageUrl: string | null }) {
  const { t } = useLanguage();

  return (
    <div className="text-center" role="status">
      <p className="text-2xl font-extrabold leading-snug">
        <span aria-hidden="true">✅ </span>
        {t("plusActiveTitle")}
      </p>
      <p className="mt-1 text-base font-semibold leading-snug text-ink/70">{t("plusActiveText")}</p>
      <Link
        href="/game/word-bridge"
        className="mt-5 flex min-h-14 w-full items-center justify-center break-words rounded-2xl border-b-8 border-[#9b7600] bg-sun px-5 py-3 text-xl font-extrabold leading-snug text-black shadow-lg transition-transform active:scale-95 active:border-b-4"
      >
        {t("plusPlayBridge")}
      </Link>
      {manageUrl && (
        <a
          href={manageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-12 items-center justify-center text-base font-extrabold text-ink/70 underline underline-offset-4"
        >
          {t("plusManage")}
        </a>
      )}
    </div>
  );
}
