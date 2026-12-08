"use client";

import type { QuestionOption } from "@/data/questions";
import AnswerOption, { type OptionState } from "./AnswerOption";

type AnswerGridProps = {
  options: QuestionOption[];
  getState: (optionId: string) => OptionState;
  onSelect: (id: string) => void;
};

export default function AnswerGrid({
  options,
  getState,
  onSelect,
}: AnswerGridProps) {
  // Las respuestas escritas miden todas lo que pida la más larga: "Perú" en
  // grande junto a "Guatemala" en pequeño señalaría una de las dos.
  const longText = options.some(
    (option) => !option.imageSrc && (option.label?.length ?? 0) > 5,
  );

  return (
    // Tres opciones van en una fila desde tableta: en dos, la apaisada obligaba
    // a desplazar para ver la tercera.
    <div
      className={`grid w-full max-w-3xl grid-cols-2 gap-4 sm:gap-6 ${
        options.length === 3 ? "sm:grid-cols-3" : ""
      }`}
    >
      {options.map((option) => (
        <AnswerOption
          key={option.id}
          option={option}
          state={getState(option.id)}
          onSelect={onSelect}
          longText={longText}
        />
      ))}
    </div>
  );
}
