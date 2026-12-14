"use client";

import type { QuestionOption } from "@/data/questions";

export type OptionState = "idle" | "wrong" | "correct" | "revealed" | "locked";

type AnswerOptionProps = {
  option: QuestionOption;
  state: OptionState;
  onSelect: (id: string) => void;
  /** Alguna respuesta de la pregunta es una palabra larga, no una cifra. */
  longText?: boolean;
};

const stateClasses: Record<OptionState, string> = {
  idle: "bg-white border-sky/40 active:scale-95 hover:border-sky",
  // Al 80% y no al 60%: más apagada se leía como un botón roto o un castigo,
  // y el coral ya dice por sí solo "esta no era".
  wrong: "bg-coralsoft border-coral animate-shake opacity-80",
  correct: "bg-mintsoft border-mint animate-pop ring-4 ring-mint",
  revealed: "bg-mintsoft border-mint ring-4 ring-mint animate-pop",
  locked: "bg-white border-sky/30 opacity-70",
};

export default function AnswerOption({
  option,
  state,
  onSelect,
  longText = false,
}: AnswerOptionProps) {
  const disabled = state !== "idle";
  // La etiqueta acompaña al dibujo; cuando no hay dibujo, la etiqueta ES la
  // respuesta —una cifra o un país— y se pinta en grande.
  const hasArt = Boolean(option.imageSrc);

  return (
    <button
      type="button"
      aria-label={option.alt}
      disabled={disabled}
      onClick={() => onSelect(option.id)}
      className={`flex min-h-28 flex-col items-center justify-center gap-1 rounded-3xl border-4 p-4 shadow-md transition-all duration-150 sm:min-h-40 ${stateClasses[state]}`}
    >
      {option.imageSrc ? (
        /*
         * Dibujo propio, no `next/image`: son SVG planos de `public/art/`,
         * que el optimizador no puede mejorar y sí podría rasterizar.
         * Decorativo, porque el nombre accesible ya lo da el `aria-label`
         * del botón; dos lecturas del mismo dibujo serían ruido.
         */
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={option.imageSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          /*
           * En un iPad la ficha mide 360px de ancho y el dibujo se quedaba en
           * 112: medio tablero vacío. Crece con el alto de la pantalla y se
           * detiene en 11rem, que en una tableta apaisada con cuatro opciones
           * todavía deja caber las dos filas sin desplazar.
           */
          className="h-20 w-20 select-none sm:h-[min(11rem,17svh)] sm:w-[min(11rem,17svh)]"
        />
      ) : (
        <span
          aria-hidden="true"
          className={`max-w-full break-words text-center font-extrabold tabular-nums ${
            longText
              ? "text-xl leading-snug min-[400px]:text-2xl sm:text-4xl"
              : "text-4xl sm:text-6xl md:text-[min(6rem,12svh)]"
          }`}
        >
          {option.label}
        </span>
      )}
      {hasArt && option.label && (
        <span className="text-lg font-bold text-ink/80 sm:text-2xl">
          {option.label}
        </span>
      )}
    </button>
  );
}
