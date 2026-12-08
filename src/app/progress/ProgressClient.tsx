"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { hexagons, type Hexagon } from "@/data/categories";
import { localizeHexagon } from "@/data/localization";
import {
  countPlayedGames,
  getProgress,
  getUnassignedGameProgress,
  hasGameProgress,
  type Progress,
  type SessionSummary,
} from "@/lib/storage";
import { UNASSIGNED_GRADE } from "@/lib/grade";
import { EXPLORE } from "@/lib/routes";
import { ROUNDS_PER_SESSION } from "@/lib/gameEngine";
import { WORD_SCRAMBLE_MAX_LEVEL } from "@/lib/wordScramble";
import { TRACING_MAX_LEVEL } from "@/lib/tracingGame";
import { MEMORY_MAX_LEVEL } from "@/lib/memoryGame";
import { COLORING_MAX_LEVEL } from "@/lib/coloringGame";
import { TYPING_MAX_LEVEL } from "@/lib/typingGame";
import { VISUAL_MAX_LEVEL } from "@/lib/visualGame";
import { WORD_SEARCH_MAX_LEVEL } from "@/lib/wordSearch";
import { WORD_BRIDGE_MAX_LEVEL } from "@/lib/wordBridge";
import { useRemoteVersion } from "@/lib/cloudSync";
import { useDocumentTitle } from "@/lib/documentTitle";
import { useLanguage, type MessageKey } from "@/lib/i18n";
import type { Language } from "@/lib/language";

/** Cuántas sesiones se enseñan de las hasta cincuenta guardadas. */
const RECENT_SESSIONS = 5;

/** Lo que se puede decir hoy de una actividad, o nada si aún no hay dato. */
type ActivityProgress = { level: string; best?: string } | null;

export default function ProgressClient() {
  const { language, t } = useLanguage();
  useDocumentTitle(t("navProgress"));
  const [progress, setProgress] = useState<Progress | null>(null);

  // Se vuelve a leer si llega algo jugado en otro aparato con la pantalla abierta.
  const remoteVersion = useRemoteVersion();
  useEffect(() => {
    setProgress(getProgress());
  }, [remoteVersion]);

  // Vacío es no haber jugado a nada: ni lecciones, ni estrellas, ni ninguna
  // actividad con dificultad guardada. Enseñar ceros y "Nivel 1" a quien acaba
  // de llegar no informa de nada.
  //
  // Las actividades se cuentan ya desde `byGrade`, que recoge tanto lo que
  // escriben los juegos hoy como lo que hubiera guardado de antes.
  const hasProgress = Boolean(
    progress &&
      (progress.sessions.length > 0 ||
        progress.totalStars > 0 ||
        countPlayedGames(progress, UNASSIGNED_GRADE) > 0),
  );

  if (!progress) {
    return (
      <ProgressLayout t={t}>
        <div className="mt-7 h-44 animate-pulse rounded-3xl bg-white/60" />
      </ProgressLayout>
    );
  }

  if (!hasProgress) {
    return (
      <ProgressLayout t={t}>
        <section className="mt-7 rounded-3xl border-2 border-dashed border-sun bg-white/70 px-6 py-10 text-center shadow-sm sm:py-14">
          <span className="text-5xl" aria-hidden="true">
            🌱
          </span>
          <h2 className="mt-3 text-2xl font-extrabold">
            {t("progressEmptyTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-md font-semibold text-ink/60">
            {t("progressEmptyText")}
          </p>
          <Link
            href={EXPLORE}
            className="mt-6 inline-flex min-h-14 items-center justify-center rounded-2xl border-b-8 border-[#9b7600] bg-sun px-8 py-3 text-xl font-extrabold text-black shadow-lg transition-transform active:scale-95 active:border-b-4"
          >
            {t("progressEmptyCta")}
          </Link>
        </section>
      </ProgressLayout>
    );
  }

  const recent = [...progress.sessions].reverse().slice(0, RECENT_SESSIONS);

  return (
    <ProgressLayout t={t}>
      <Section title={t("progressSummary")}>
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          <SummaryStat
            icon="⭐"
            label={t("progressStars")}
            value={progress.totalStars}
          />
          <SummaryStat
            icon="🎯"
            label={t("progressLessons")}
            value={progress.sessions.length}
          />
        </div>
      </Section>

      <Section title={t("progressByActivity")}>
        <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm">
          {hexagons.map((hexagon, index) => (
            <ActivityRow
              key={hexagon.id}
              hexagon={hexagon}
              progress={progress}
              language={language}
              t={t}
              first={index === 0}
            />
          ))}
        </div>
      </Section>

      {recent.length > 0 && (
        <Section title={t("progressRecent")}>
          <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm">
            {recent.map((session, index) => (
              <SessionRow
                key={`${session.date}-${index}`}
                session={session}
                language={language}
                t={t}
                first={index === 0}
              />
            ))}
          </div>
        </Section>
      )}

      <p className="mt-5 text-center text-xs font-semibold text-ink/40 sm:text-sm">
        {t("progressLocalNote")}
      </p>
    </ProgressLayout>
  );
}

type Translate = (key: MessageKey, params?: Record<string, string | number>) => string;

function ProgressLayout({
  t,
  children,
}: {
  t: Translate;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-full bg-cream px-4 py-6 text-ink sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-3xl">
        <header className="text-center">
          <p className="text-5xl" aria-hidden="true">
            🏆
          </p>
          <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
            {t("progressHeading")}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-base font-semibold text-ink/60 sm:text-lg">
            {t("progressIntro")}
          </p>
        </header>
        {children}
      </div>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-7">
      <h2 className="px-1 pb-2 text-lg font-extrabold text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}

function SummaryStat({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-3xl border-2 border-sun bg-white px-3 py-6 text-center shadow-sm sm:px-6 sm:py-8">
      <span className="text-4xl" aria-hidden="true">
        {icon}
      </span>
      <p className="mt-2 text-4xl font-extrabold tabular-nums">{value}</p>
      <p className="mt-1 hyphens-auto break-words text-sm font-bold leading-snug text-ink/55 sm:text-base">
        {label}
      </p>
    </div>
  );
}

/**
 * Lo que se sabe de cada actividad, leído del modelo por grado.
 *
 * Todo sale ya de `byGrade`, bajo `unassigned`, que es donde vive el progreso
 * de quien todavía no ha elegido curso. Lo que había guardado de antes llega
 * aquí sin que esta pantalla tenga que saber de campos antiguos.
 *
 * Cuántos escalones tiene cada juego lo sigue diciendo el juego, no la escala
 * compartida: mientras solo ofrezca tres, enseñar "de 5" sería prometer dos
 * que no se pueden jugar. Cuando cada juego suba su tope, esto le sigue solo.
 *
 * Devuelve `null` solo para una actividad a la que todavía no se ha jugado: no
 * merece una tarjeta que hable de lo que falta. Un juego nuevo necesita su caso
 * aquí; sin él guardaría su progreso y esta pantalla diría "sigue jugando".
 */
function readActivity(
  hexagon: Hexagon,
  progress: Progress,
  t: Translate,
): ActivityProgress {
  if (!hasGameProgress(progress, UNASSIGNED_GRADE, hexagon.id)) return null;

  if (hexagon.id === "scramble") {
    const stored = getUnassignedGameProgress(progress, "scramble");
    return {
      // Se elige nivel, como en Trazos: cuenta hasta dónde llegó, no qué
      // estaba repitiendo la última vez.
      level: t("progressLevel", {
        level: stored.unlocked,
        total: WORD_SCRAMBLE_MAX_LEVEL,
      }),
      best: t("progressBestScramble", {
        count: stored.best.perfectWords ?? 0,
      }),
    };
  }

  if (hexagon.id === "search") {
    const stored = getUnassignedGameProgress(progress, "search");
    return {
      // Lo mismo que Word Scramble: lo desbloqueado, no lo último jugado.
      level: t("progressLevel", {
        level: stored.unlocked,
        total: WORD_SEARCH_MAX_LEVEL,
      }),
      best: t("progressBestSearch", { count: stored.best.wordsFound ?? 0 }),
    };
  }

  if (hexagon.id === "tracing") {
    const stored = getUnassignedGameProgress(progress, "tracing");
    return {
      // Trazos ya deja elegir nivel, así que lo que cuenta aquí es hasta
      // dónde llegó y no qué estaba repitiendo la última vez: enseñar "Nivel
      // 1" a quien tiene abierto el 5 por haber repetido el primero sería
      // decirle que ha perdido lo que ganó.
      level: t("progressLevel", {
        level: stored.unlocked,
        total: TRACING_MAX_LEVEL,
      }),
      best:
        stored.stars > 0
          ? t("progressBestTracingStars", {
              accuracy: stored.best.accuracy ?? 0,
              stars: stored.stars,
            })
          : t("progressBestTracing", { accuracy: stored.best.accuracy ?? 0 }),
    };
  }

  // Parejas, como Trazos, deja elegir nivel: cuenta hasta dónde llegó.
  if (hexagon.id === "memory") {
    const stored = getUnassignedGameProgress(progress, "memory");
    const accuracy = stored.best.accuracy ?? 0;
    return {
      level: t("progressLevel", {
        level: stored.unlocked,
        total: MEMORY_MAX_LEVEL,
      }),
      best:
        stored.stars > 0
          ? t("progressBestMemoryStars", { accuracy, stars: stored.stars })
          : t("progressBestMemory", { accuracy }),
    };
  }

  // Puente de palabras: hasta dónde llegó, la mejor precisión y el total de
  // palabras acertadas, que es lo que crece de verdad sesión a sesión.
  if (hexagon.id === "bridge") {
    const stored = getUnassignedGameProgress(progress, "bridge");
    return {
      level: t("progressLevel", { level: stored.unlocked, total: WORD_BRIDGE_MAX_LEVEL }),
      best: t("progressBestBridge", {
        accuracy: stored.best.accuracy ?? 0,
        words: stored.best.words ?? 0,
      }),
    };
  }

  // Las marcas de tiempo y de velocidad van con el escalón en que se hicieron:
  // sin él, un récord del primero parecería mejor que una partida difícil.
  if (hexagon.id === "visual") {
    const { unlocked, best } = getUnassignedGameProgress(progress, "visual");
    return {
      level: t("progressLevel", { level: unlocked, total: VISUAL_MAX_LEVEL }),
      best:
        best.fastestMs !== null && best.fastestLevel !== null
          ? t("progressBestVisual", {
              seconds: (best.fastestMs / 1000).toFixed(1),
              level: best.fastestLevel,
            })
          : undefined,
    };
  }

  if (hexagon.id === "typing") {
    const { unlocked, best } = getUnassignedGameProgress(progress, "typing");
    return {
      level: t("progressLevel", { level: unlocked, total: TYPING_MAX_LEVEL }),
      best:
        best.wpm !== null && best.wpmLevel !== null
          ? t("progressBestTyping", { wpm: best.wpm, level: best.wpmLevel })
          : undefined,
    };
  }

  if (hexagon.id === "coloring") {
    const { unlocked, best } = getUnassignedGameProgress(progress, "coloring");
    return {
      level: t("progressLevel", { level: unlocked, total: COLORING_MAX_LEVEL }),
      best: t("progressBestColoring", {
        accuracy: best.accuracy ?? 0,
        pictures: best.pictures ?? 0,
      }),
    };
  }

  // Las tres categorías de preguntas, que todavía tienen tres escalones.
  if (!("href" in hexagon)) {
    const stored = getUnassignedGameProgress(progress, hexagon.id);
    return {
      level: t("progressLevel", { level: stored.difficulty, total: 3 }),
    };
  }

  return null;
}

function ActivityRow({
  hexagon,
  progress,
  language,
  t,
  first,
}: {
  hexagon: Hexagon;
  progress: Progress;
  language: Language;
  t: Translate;
  first: boolean;
}) {
  const localized = localizeHexagon(hexagon, language);
  const activity = readActivity(hexagon, progress, t);

  return (
    <div
      className={`flex items-start gap-3 p-4 sm:items-center sm:gap-4 sm:p-5 ${
        first ? "" : "border-t border-ink/8"
      }`}
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sunsoft"
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={localized.image} alt="" draggable={false} className="h-8 w-8" />
      </span>
      {/*
        En un móvil estrecho el nivel se coloca debajo del nombre: como chip a
        la derecha le robaba el ancho, y con el texto en grande el nombre se
        partía en trocitos. A partir de 640px vuelven a la misma línea.
      */}
      <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <span className="min-w-0">
          <span className="block break-words text-lg font-extrabold">
            {localized.name}
          </span>
          {activity?.best && (
            <span className="mt-0.5 block break-words text-sm font-semibold leading-snug text-ink/50">
              {activity.best}
            </span>
          )}
        </span>
        <span
          className={`w-fit shrink-0 rounded-full px-3 py-1 text-sm font-extrabold ${
            activity
              ? "border-2 border-mint bg-mintsoft text-ink"
              : "border border-ink/10 bg-cream text-ink/45"
          }`}
        >
          {activity ? activity.level : t("progressKeepPlaying")}
        </span>
      </span>
    </div>
  );
}

/**
 * Una sesión guardada. Solo existen para Lugares, Números y Colores: son las
 * únicas que llaman a `saveSession`. Los otros juegos no aparecen aquí porque
 * no hay sesiones suyas que enseñar, no porque se hayan omitido.
 */
function SessionRow({
  session,
  language,
  t,
  first,
}: {
  session: SessionSummary;
  language: Language;
  t: Translate;
  first: boolean;
}) {
  const category = hexagons.find((hexagon) => hexagon.id === session.category);
  const localized = category ? localizeHexagon(category, language) : null;
  const date = new Date(session.date);
  const day = Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString(language === "en" ? "en-US" : "es-ES", {
        day: "numeric",
        month: "short",
      });

  return (
    <div
      className={`flex items-center gap-3 p-4 sm:gap-4 sm:p-5 ${
        first ? "" : "border-t border-ink/8"
      }`}
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-skysoft text-xl"
        aria-hidden="true"
      >
        {localized ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={localized.image} alt="" draggable={false} className="h-8 w-8" />
        ) : (
          "🎯"
        )}
      </span>
      {/*
        Sin recortar: el nombre de la categoría envuelve antes que perder
        letras, que con el texto en grande dejaba "Núme…" en pantalla.
      */}
      <span className="min-w-0 flex-1 break-words text-lg font-extrabold leading-snug">
        {localized?.name ?? session.category}
      </span>
      {day && (
        <span className="shrink-0 text-sm font-semibold text-ink/45">{day}</span>
      )}
      <span
        className="shrink-0 rounded-full border-2 border-sun bg-sunsoft px-3 py-1 text-sm font-extrabold tabular-nums text-ink"
        aria-label={t("resultsStarsAria", {
          stars: session.stars,
          total: session.total || ROUNDS_PER_SESSION,
        })}
      >
        <span aria-hidden="true">
          ⭐ {session.stars}/{session.total || ROUNDS_PER_SESSION}
        </span>
      </span>
    </div>
  );
}
