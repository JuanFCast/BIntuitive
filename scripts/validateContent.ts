/**
 * Validación del contenido educativo del repositorio.
 *
 * Los bancos siguen siendo independientes —preguntas, Word Scramble, Word
 * Search, Typing, Agilidad visual, Parejas y Trazos— y este script no los
 * unifica: comprueba las
 * invariantes que cada uno ya asume hoy, para que romperlas falle sola en vez
 * de llegar a producción como una pregunta sin respuesta o una palabra que no
 * cabe en su tablero.
 *
 * Es validación estructural y rápida: no genera tableros ni simula partidas.
 *
 * Se ejecuta con `npm run validate:content`.
 */

import { existsSync } from "fs";
import { join } from "path";

import { hexagons } from "../src/data/categories";
import {
  COLORING_COLORS,
  COLORING_LEVELS,
  COLORING_MAX_SWATCHES,
  COLORING_PICTURES,
  COLORING_PICTURES_PER_SESSION,
  picturesForLevel,
  type ColoringLevel,
} from "../src/lib/coloringGame";
import {
  englishHexagons,
  englishOptions,
  englishQuestions,
} from "../src/data/localization";
import { questions, type CategoryId } from "../src/data/questions";
import { ROUNDS_PER_SESSION } from "../src/lib/gameEngine";
import { WORD_ALPHABET, getWordLetters } from "../src/lib/letters";
import type { Language } from "../src/lib/language";
import { MEMORY_MAX_PAIRS, MEMORY_SYMBOLS } from "../src/lib/memoryGame";
import {
  TRACING_EXERCISES,
  TRACING_EXERCISES_PER_SESSION,
  TRACING_LEVELS,
  type TracingLevel,
} from "../src/lib/tracingGame";
import {
  getTypingBank,
  TYPING_CHARS_PER_SECOND,
  TYPING_LEVELS,
  type TypingLevel,
} from "../src/lib/typingGame";
import { VISUAL_SYMBOLS, VISUAL_SYMBOLS_PER_CARD } from "../src/lib/visualGame";
import {
  WORD_BRIDGE_LEVELS,
  WORD_BRIDGE_SENTENCES,
  WORD_BRIDGE_WORDS,
  wordBridgePool,
  type WordBridgeLevel,
} from "../src/lib/wordBridge";
import {
  WORD_SCRAMBLE_LEVELS,
  WORD_SCRAMBLE_MAX_LEVEL,
  WORD_SCRAMBLE_RECENT_LIMIT,
  WORD_SCRAMBLE_WORDS_PER_SESSION,
  getWordBank,
  type WordScrambleLevel,
} from "../src/lib/wordScramble";
import {
  WORD_SEARCH_BOARDS_PER_SESSION,
  WORD_SEARCH_LEVELS,
  WORD_SEARCH_MAX_LEVEL,
  getSearchBank,
  type WordSearchLevel,
} from "../src/lib/wordSearch";

const LANGUAGES: Language[] = ["en", "es"];
const CATEGORIES: CategoryId[] = ["lugares", "numeros", "colores"];

/** Longitud que admite cada largo (`tier`) del banco de Word Scramble. */
const SCRAMBLE_LENGTH_BY_TIER: Record<number, [number, number]> = {
  1: [3, 4],
  2: [5, 6],
  3: [7, 8],
};

/** Longitud que admite cada largo (`tier`) del banco de Word Search. */
const SEARCH_LENGTH_BY_TIER: Record<number, [number, number]> = {
  1: [3, 5],
  2: [5, 7],
  3: [6, 8],
};

const SEARCH_LEVELS = Array.from(
  { length: WORD_SEARCH_MAX_LEVEL },
  (_, index) => (index + 1) as WordSearchLevel,
);

/**
 * Cuántas opciones lleva una pregunta. Tres como mínimo, porque se dan dos
 * intentos; cuatro como máximo, que es lo que `AnswerGrid` reparte en pantalla.
 */
const MIN_OPTIONS = 3;
const MAX_OPTIONS = 4;

/** Dónde viven los dibujos propios de las preguntas, y desde dónde se sirven. */
const ART_PREFIX = "/art/";
const PUBLIC_DIR = join(__dirname, "..", "..", "public");

/** Longitud mínima del texto de Type Rush, la que pide `buildTypingPassage`. */
const TYPING_MIN_PASSAGE = 240;

type Issue = { bank: string; item: string; rule: string };

const issues: Issue[] = [];

function fail(bank: string, item: string, rule: string): void {
  issues.push({ bank, item, rule });
}

function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim().length === 0;
}

/** Valores que aparecen más de una vez en la lista. */
function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

/* --------------------------------------------------------------------------
 * Preguntas: Viajes, Cálculo mental y Tonos
 *
 * El español es la fuente y el inglés una capa por id. `localizeQuestion` cae
 * en silencio al español cuando falta una traducción, así que una traducción
 * ausente no se nota jugando: solo se nota aquí.
 * ----------------------------------------------------------------------- */

function validateQuestions(): void {
  const bank = "preguntas";

  for (const id of duplicates(questions.map((question) => question.id))) {
    fail(bank, id, "id repetido");
  }

  for (const question of questions) {
    const at = question.id || "(pregunta sin id)";

    if (isBlank(question.id)) fail(bank, at, "id vacío");
    if (!CATEGORIES.includes(question.category)) {
      fail(bank, at, "categoría desconocida: " + question.category);
    }
    if (![1, 2, 3].includes(question.level)) {
      fail(bank, at, "nivel fuera de 1-3: " + question.level);
    }
    if (isBlank(question.instruction)) fail(bank, at, "instrucción vacía");
    if (question.hint !== undefined && isBlank(question.hint)) {
      fail(bank, at, "pista presente pero vacía");
    }
    if (
      question.instructionShort !== undefined &&
      isBlank(question.instructionShort)
    ) {
      fail(bank, at, "instructionShort presente pero vacía");
    }

    const optionIds = question.options.map((option) => option.id);
    if (
      question.options.length < MIN_OPTIONS ||
      question.options.length > MAX_OPTIONS
    ) {
      fail(
        bank,
        at,
        question.options.length +
          " opciones, fuera de " +
          MIN_OPTIONS +
          "-" +
          MAX_OPTIONS,
      );
    }
    for (const repeated of duplicates(optionIds)) {
      fail(bank, at, "id de opción repetido dentro de la pregunta: " + repeated);
    }
    for (const option of question.options) {
      if (isBlank(option.id)) fail(bank, at, "opción con id vacío");
      if (isBlank(option.alt)) {
        fail(bank, at, "opción " + option.id + " sin texto alternativo");
      }
      if (option.label !== undefined && isBlank(option.label)) {
        fail(bank, at, "opción " + option.id + " con etiqueta vacía");
      }
      // Algo tiene que quedar pintado. Una opción sin dibujo y sin etiqueta
      // es una ficha en blanco que además se puede pulsar.
      if (
        option.imageSrc === undefined &&
        isBlank(option.label)
      ) {
        fail(
          bank,
          at,
          "opción " + option.id + " sin nada que enseñar: ni dibujo ni etiqueta",
        );
      }
      // La ruta del dibujo se escribe a mano y nadie la comprueba en
      // ejecución: una errata deja la opción invisible en producción.
      if (option.imageSrc !== undefined) {
        if (!option.imageSrc.startsWith(ART_PREFIX)) {
          fail(
            bank,
            at,
            "opción " + option.id + ": el dibujo vive fuera de " + ART_PREFIX,
          );
        } else if (!existsSync(join(PUBLIC_DIR, option.imageSrc))) {
          fail(
            bank,
            at,
            "opción " + option.id + ": no existe el dibujo " + option.imageSrc,
          );
        }
      }
    }

    // Una y solo una respuesta correcta: el answerId señala una opción que
    // existe y, como los ids son únicos, no puede señalar a dos.
    const matches = optionIds.filter((id) => id === question.answerId).length;
    if (matches === 0) {
      fail(
        bank,
        at,
        "answerId " + question.answerId + " no está entre las opciones",
      );
    } else if (matches > 1) {
      fail(
        bank,
        at,
        "answerId " + question.answerId + " señala a " + matches + " opciones",
      );
    }

    // Capa inglesa de la pregunta.
    const copy = englishQuestions[question.id];
    if (!copy) {
      fail(bank, at, "sin traducción al inglés");
    } else {
      if (isBlank(copy.instruction)) {
        fail(bank, at, "traducción inglesa con instrucción vacía");
      }
      if (question.hint !== undefined && isBlank(copy.hint)) {
        fail(bank, at, "la pista no está traducida al inglés");
      }
    }
  }

  // Una sesión son 5 preguntas sin repetir: por debajo de eso la categoría no
  // puede completar una lección.
  for (const category of CATEGORIES) {
    const count = questions.filter((q) => q.category === category).length;
    if (count < ROUNDS_PER_SESSION) {
      fail(
        bank,
        category,
        "solo " +
          count +
          " preguntas, se necesitan " +
          ROUNDS_PER_SESSION +
          " para una sesión",
      );
    }
  }

  const questionIds = new Set(questions.map((question) => question.id));
  for (const id of Object.keys(englishQuestions)) {
    if (!questionIds.has(id)) {
      fail(bank, id, "traducción inglesa huérfana: la pregunta ya no existe");
    }
  }

  // Capa inglesa de las opciones. La etiqueta solo se exige cuando la española
  // es una palabra: un número como 5 se escribe igual en los dos idiomas.
  const usedOptionIds = new Set<string>();
  for (const question of questions) {
    for (const option of question.options) {
      usedOptionIds.add(option.id);
      const copy = englishOptions[option.id];
      if (!copy) {
        // Una cifra, un precio o una hora se escriben igual en los dos idiomas.
        if (!/\p{L}/u.test((option.label ?? "") + option.alt)) continue;
        fail(bank, option.id, "opción sin traducción al inglés");
        continue;
      }
      if (isBlank(copy.alt)) {
        fail(bank, option.id, "traducción inglesa sin texto alternativo");
      }
      const spanishLabelIsWord =
        option.label !== undefined && /\p{L}/u.test(option.label);
      if (spanishLabelIsWord && copy.label === undefined) {
        fail(
          bank,
          option.id,
          "la etiqueta " + option.label + " no está traducida al inglés",
        );
      }
      // Y al revés: donde el español calla, el inglés también. Una opción sin
      // etiqueta lo está porque su nombre sería la respuesta —"Green" bajo el
      // círculo verde, "4" bajo cuatro manzanas—, así que ponérsela solo en
      // inglés regalaría la respuesta a quien juega en inglés.
      if (option.label === undefined && copy.label !== undefined) {
        fail(
          bank,
          option.id,
          "el inglés le pone etiqueta (" +
            copy.label +
            ") a una opción que en español no lleva",
        );
      }
    }
  }
  for (const id of Object.keys(englishOptions)) {
    if (!usedOptionIds.has(id)) {
      fail(bank, id, "traducción de opción huérfana: ninguna pregunta la usa");
    }
  }
}


/* --------------------------------------------------------------------------
 * Colorear
 * ----------------------------------------------------------------------- */

function validateColoring(): void {
  const bank = "colorear";

  for (const repeated of duplicates(COLORING_PICTURES.map((p) => p.id))) {
    fail(bank, repeated, "id de lámina repetido");
  }

  for (const picture of COLORING_PICTURES) {
    const at = picture.id;
    if (isBlank(picture.id)) fail(bank, at, "lámina con id vacío");
    if (!(picture.level in COLORING_LEVELS)) {
      fail(bank, at, "nivel fuera de 1-5: " + picture.level);
    }
    for (const language of LANGUAGES) {
      if (isBlank(picture.name[language])) {
        fail(bank, at, "sin nombre en " + language);
      }
    }

    // La imagen es la lámina entera: sin ella no hay zonas que pintar, y la
    // ruta se escribe a mano como la de cualquier otro dibujo.
    if (!picture.image.startsWith(ART_PREFIX)) {
      fail(bank, at, "el dibujo vive fuera de " + ART_PREFIX);
    } else if (!existsSync(join(PUBLIC_DIR, picture.image))) {
      fail(bank, at, "no existe el dibujo " + picture.image);
    }

    if (picture.regions.length < 2) {
      fail(bank, at, "una lámina necesita al menos dos zonas que pintar");
    }
    // Cada zona pone a lo sumo un color en la paleta: con más zonas que
    // fichas caben en una fila, la paleta podría no caber.
    if (picture.regions.length > COLORING_MAX_SWATCHES) {
      fail(
        bank,
        at,
        picture.regions.length + " zonas, y la paleta no pasa de " + COLORING_MAX_SWATCHES,
      );
    }
    for (const repeated of duplicates(picture.regions.map((r) => r.id))) {
      fail(bank, at, "id de zona repetido: " + repeated);
    }

    for (const region of picture.regions) {
      const where = at + "/" + region.id;
      for (const language of LANGUAGES) {
        if (isBlank(region.label[language])) {
          fail(bank, where, "zona sin nombre en " + language);
        }
      }
      // Los puntos dicen qué espacio de la imagen es la zona y dónde va su
      // número: sin ninguno la zona no existe, y fuera del lienzo no se vería.
      // Si caen en el espacio correcto lo dice el juego al cargar la imagen,
      // porque leerla necesita un lienzo.
      if (region.labelAt.length === 0) {
        fail(bank, where, "zona sin ningún punto");
      }
      for (const { x, y } of region.labelAt) {
        if (x < 0 || x > 100 || y < 0 || y > 100) {
          fail(bank, where, "un punto cae fuera del lienzo");
        }
      }
      if (region.colors.length === 0) {
        fail(bank, where, "zona sin colores posibles");
      }
      for (const repeated of duplicates([...region.colors])) {
        fail(bank, where, "color repetido: " + repeated);
      }
      for (const colorId of region.colors) {
        if (!COLORING_COLORS[colorId]) fail(bank, where, "color desconocido: " + colorId);
      }
    }
  }

  for (const key of Object.keys(COLORING_LEVELS)) {
    const level = Number(key) as ColoringLevel;
    const { paletteSize } = COLORING_LEVELS[level];
    const pictures = picturesForLevel(level);

    if (pictures.length < COLORING_PICTURES_PER_SESSION) {
      fail(
        bank,
        "nivel " + level,
        pictures.length +
          " láminas, y una sesión son " +
          COLORING_PICTURES_PER_SESSION,
      );
    }

    // Con menos de dos fichas no hay nada que elegir, y con más de las que
    // caben en una fila la paleta saltaría a dos.
    if (paletteSize < 2 || paletteSize > COLORING_MAX_SWATCHES) {
      fail(
        bank,
        "nivel " + level,
        "la paleta debe tener entre 2 y " + COLORING_MAX_SWATCHES + " fichas",
      );
    }
  }
}

/* --------------------------------------------------------------------------
 * Hexágonos de Explore
 * ----------------------------------------------------------------------- */

function validateHexagons(): void {
  const bank = "hexágonos";

  for (const id of duplicates(hexagons.map((hexagon) => hexagon.id))) {
    fail(bank, id, "id repetido");
  }
  for (const hexagon of hexagons) {
    if (isBlank(hexagon.name)) fail(bank, hexagon.id, "nombre vacío");
    if (isBlank(hexagon.description)) {
      fail(bank, hexagon.id, "descripción vacía");
    }
    // Igual que en las preguntas: la ruta se escribe a mano, y una errata
    // dejaría la ficha del panal sin dibujo en producción.
    if (!hexagon.image.startsWith(ART_PREFIX)) {
      fail(bank, hexagon.id, "el dibujo vive fuera de " + ART_PREFIX);
    } else if (!existsSync(join(PUBLIC_DIR, hexagon.image))) {
      fail(bank, hexagon.id, "no existe el dibujo " + hexagon.image);
    }

    const english = englishHexagons[hexagon.id];
    if (!english) {
      fail(bank, hexagon.id, "sin traducción al inglés");
      continue;
    }
    if (isBlank(english.name)) fail(bank, hexagon.id, "nombre inglés vacío");
    if (isBlank(english.description)) {
      fail(bank, hexagon.id, "descripción inglesa vacía");
    }
  }
}

/* --------------------------------------------------------------------------
 * Word Scramble
 *
 * Banco propio por idioma: NO es una traducción, así que no se exige
 * correspondencia entre en y es. Cada idioma se valida por separado.
 * ----------------------------------------------------------------------- */

function validateWordScramble(): void {
  const bank = "word-scramble";
  const allIds: string[] = [];

  for (const language of LANGUAGES) {
    const words = getWordBank(language);
    allIds.push(...words.map((word) => word.id));

    for (const repeated of duplicates(words.map((word) => word.word))) {
      fail(bank, language + "/" + repeated, "palabra repetida en el idioma");
    }

    for (const entry of words) {
      const at = language + "/" + (entry.id || "(sin id)");

      if (isBlank(entry.id)) fail(bank, at, "id vacío");
      if (!entry.id.startsWith(language + "-")) {
        fail(bank, at, "el id no lleva el prefijo " + language + "- de su idioma");
      }
      if (isBlank(entry.word)) {
        fail(bank, at, "palabra vacía");
        continue;
      }
      if (isBlank(entry.clue)) fail(bank, at, "pista vacía");
      if (isBlank(entry.emoji)) fail(bank, at, "emoji vacío");

      if (entry.word !== entry.word.normalize("NFC")) {
        fail(bank, at, entry.word + " no está en NFC");
      }
      if (!WORD_ALPHABET[language].test(entry.word)) {
        fail(
          bank,
          at,
          entry.word + " usa caracteres fuera del alfabeto de " + language,
        );
      }

      const range = SCRAMBLE_LENGTH_BY_TIER[entry.tier];
      if (!range) {
        fail(bank, at, "largo (`tier`) fuera de 1-3: " + entry.tier);
      } else {
        // Las tildes, la Ñ y la Ü cuentan como una sola letra.
        const length = getWordLetters(entry.word).length;
        if (length < range[0] || length > range[1]) {
          fail(
            bank,
            at,
            entry.word +
              " mide " +
              length +
              " letras; el largo " +
              entry.tier +
              " admite " +
              range[0] +
              "-" +
              range[1],
          );
        }
      }
    }

    if (words.length < WORD_SCRAMBLE_WORDS_PER_SESSION) {
      fail(
        bank,
        language,
        "solo " +
          words.length +
          " palabras, se necesitan " +
          WORD_SCRAMBLE_WORDS_PER_SESSION +
          " para una sesión sin repetir",
      );
    }
    // Quien se queda en un escalón tiene que poder jugar una partida entera
    // sin ver ninguna de las que recuerda el juego de las partidas anteriores.
    // Los escalones 3, 4 y 5 comparten el largo 3, así que esto se mide por
    // el largo de cada escalón.
    const perLevel = WORD_SCRAMBLE_WORDS_PER_SESSION + WORD_SCRAMBLE_RECENT_LIMIT;
    for (let level = 1; level <= WORD_SCRAMBLE_MAX_LEVEL; level += 1) {
      const { tier, extraLetters } =
        WORD_SCRAMBLE_LEVELS[level as WordScrambleLevel];
      const count = words.filter((word) => word.tier === tier).length;
      if (count < perLevel) {
        fail(
          bank,
          language + "/nivel " + level,
          "solo " +
            count +
            " palabras de largo " +
            tier +
            "; hacen falta " +
            perLevel +
            " para no repetir las de las últimas partidas",
        );
      }
      // Las letras que sobran nunca repiten una de la palabra, así que el
      // alfabeto tiene que dejar siempre las suficientes fuera de ella.
      const alphabet = language === "es" ? 23 : 26;
      const worst = Math.max(
        ...words
          .filter((word) => word.tier === tier)
          .map((word) => new Set(getWordLetters(word.word)).size),
      );
      if (alphabet - worst < extraLetters) {
        fail(
          bank,
          language + "/nivel " + level,
          "no quedan " + extraLetters + " letras que no sean de la palabra",
        );
      }
    }
  }

  for (const repeated of duplicates(allIds)) {
    fail(bank, repeated, "id repetido entre idiomas");
  }
}

/* --------------------------------------------------------------------------
 * Word Search
 *
 * Banco separado del de Word Scramble a propósito: comparten reglas de letras,
 * no palabras. Tampoco es una traducción entre idiomas.
 * ----------------------------------------------------------------------- */

function validateWordSearch(): void {
  const bank = "word-search";
  const allIds: string[] = [];

  for (const language of LANGUAGES) {
    const words = getSearchBank(language);
    allIds.push(...words.map((word) => word.id));

    for (const repeated of duplicates(words.map((word) => word.word))) {
      fail(bank, language + "/" + repeated, "palabra repetida en el idioma");
    }

    for (const entry of words) {
      const at = language + "/" + (entry.id || "(sin id)");

      if (isBlank(entry.id)) fail(bank, at, "id vacío");
      if (!entry.id.startsWith(language + "-")) {
        fail(bank, at, "el id no lleva el prefijo " + language + "- de su idioma");
      }
      if (isBlank(entry.word)) {
        fail(bank, at, "palabra vacía");
        continue;
      }
      if (isBlank(entry.emoji)) fail(bank, at, "emoji vacío");

      if (entry.word !== entry.word.normalize("NFC")) {
        fail(bank, at, entry.word + " no está en NFC");
      }
      if (!WORD_ALPHABET[language].test(entry.word)) {
        fail(
          bank,
          at,
          entry.word + " usa caracteres fuera del alfabeto de " + language,
        );
      }

      const range = SEARCH_LENGTH_BY_TIER[entry.tier];
      if (!range) {
        fail(bank, at, "largo (`tier`) fuera de 1-3: " + entry.tier);
        continue;
      }
      const length = getWordLetters(entry.word).length;
      if (length < range[0] || length > range[1]) {
        fail(
          bank,
          at,
          entry.word +
            " mide " +
            length +
            " letras; el largo " +
            entry.tier +
            " admite " +
            range[0] +
            "-" +
            range[1],
        );
      }

      // La palabra tiene que caber en el tablero de todo escalón que saque de
      // su largo; si no, pickSearchWords la descarta siempre allí.
      for (const level of SEARCH_LEVELS) {
        const config = WORD_SEARCH_LEVELS[level];
        if (config.tiers.includes(entry.tier) && length > config.size) {
          fail(
            bank,
            at,
            entry.word +
              " mide " +
              length +
              " letras y el tablero del nivel " +
              level +
              " es de " +
              config.size,
          );
        }
      }
    }

    // Un tablero de nivel N se llena con las palabras que quepan en su tamaño.
    for (const level of SEARCH_LEVELS) {
      const config = WORD_SEARCH_LEVELS[level];
      const fitting = words.filter(
        (word) => getWordLetters(word.word).length <= config.size,
      ).length;
      if (fitting < config.words) {
        fail(
          bank,
          language + "/nivel " + level,
          "solo " +
            fitting +
            " palabras caben en un tablero de " +
            config.size +
            "; hacen falta " +
            config.words,
        );
      }

      // Dos partidas enteras del nivel sin tirar de otros largos: es lo que
      // deja jugar una sin repetir nada de la anterior.
      const own = words.filter((word) => config.tiers.includes(word.tier)).length;
      const perSession = WORD_SEARCH_BOARDS_PER_SESSION * config.words;
      if (own < perSession * 2) {
        fail(
          bank,
          language + "/nivel " + level,
          "solo " +
            own +
            " palabras propias; una partida usa " +
            perSession +
            " y hacen falta " +
            perSession * 2 +
            " para no repetir las de la anterior",
        );
      }
    }
  }

  for (const repeated of duplicates(allIds)) {
    fail(bank, repeated, "id repetido entre idiomas");
  }
}

/* --------------------------------------------------------------------------
 * Type Rush
 *
 * Las frases de cada idioma son contenido propio, no traducciones. Se escriben
 * a teclado, así que no admiten caracteres que no estén en uno.
 * ----------------------------------------------------------------------- */

const TYPING_ALLOWED = /^[\p{L}\p{N} .,;:'"¿?¡!()\-]+$/u;

/**
 * Lo mínimo que puede tener un banco de Type Rush para que una ronda no dé
 * vueltas sobre las mismas tres entradas.
 *
 * Ocho es el tamaño del banco de frases largas, que es el que lleva publicado
 * desde que existe el juego: sirve de suelo medido, no de número elegido. Lo
 * que de verdad protege una ronda larga es la regla de caracteres de abajo.
 */
const TYPING_MIN_ENTRIES = 8;

/** Todos los escalones de Type Rush, leídos de su tabla. */
const TYPING_LEVELS_IN_USE = Object.keys(TYPING_LEVELS)
  .map(Number)
  .sort((a, b) => a - b) as TypingLevel[];

/**
 * Un escalón por cada banco distinto, para recorrer los bancos sin revisar dos
 * veces el que comparten el cuarto y el quinto.
 */
const TYPING_SOURCE_LEVELS = [
  ...new Map(
    TYPING_LEVELS_IN_USE.map((level) => [TYPING_LEVELS[level].source, level]),
  ).values(),
];

function validateTyping(): void {
  const bank = "typing";

  for (const language of LANGUAGES) {
    // Cada banco se revisa una vez, aunque lo compartan dos escalones.
    for (const level of TYPING_SOURCE_LEVELS) {
      const source = TYPING_LEVELS[level].source;
      const entries = getTypingBank(language, level);
      const where = language + "/" + source;

      // buildTypingPassage recorre entries[index % entries.length]: con el
      // banco vacío la división es por cero y el bucle no termina nunca.
      if (entries.length === 0) {
        fail(bank, where, "banco vacío: el generador de textos no terminaría");
        continue;
      }

      for (const repeated of duplicates(entries)) {
        fail(bank, where + "/" + repeated.slice(0, 32), "entrada repetida");
      }

      /*
       * Los tres primeros escalones son para quien todavía busca las teclas,
       * así que su texto va **en minúscula y sin un solo signo**: una mayúscula
       * o un punto obligan a una tecla que ahí no toca. Las tildes y la Ñ sí,
       * que son ortografía. El cuarto y el quinto son justo lo contrario, y por
       * eso no se les aplica esta regla.
       */
      const mustBePlain = source !== "phrases";

      entries.forEach((entry, index) => {
        const at = where + "/" + (index + 1);
        if (isBlank(entry)) {
          fail(bank, at, "entrada vacía");
          return;
        }
        if (entry !== entry.trim()) {
          fail(bank, at, "empieza o termina con espacios");
        }
        if (entry.length > TYPING_MIN_PASSAGE) {
          fail(
            bank,
            at,
            "mide " +
              entry.length +
              " caracteres y un texto entero son " +
              TYPING_MIN_PASSAGE +
              ": llenaría la ronda ella sola",
          );
        }
        if (!TYPING_ALLOWED.test(entry)) {
          const offenders = [...entry].filter(
            (character) => !TYPING_ALLOWED.test(character),
          );
          fail(
            bank,
            at,
            "caracteres que no se escriben con un teclado: " +
              [...new Set(offenders)]
                .map((character) => JSON.stringify(character))
                .join(", "),
          );
        }
        if (mustBePlain) {
          if (entry !== entry.toLocaleLowerCase(language)) {
            fail(
              bank,
              at,
              '"' + entry + '" lleva mayúsculas y este escalón es solo letras',
            );
          }
          const punctuation = [...entry].filter((character) =>
            /[.,;:!?¡¿"'()]/.test(character),
          );
          if (punctuation.length > 0) {
            fail(
              bank,
              at,
              '"' +
                entry +
                '" lleva signos (' +
                [...new Set(punctuation)].join("") +
                ") y este escalón es solo letras",
            );
          }
        }
      });
    }

    for (const level of TYPING_LEVELS_IN_USE) {
      const source = TYPING_LEVELS[level].source;
      const entries = getTypingBank(language, level);

      if (entries.length < TYPING_MIN_ENTRIES) {
        fail(
          bank,
          language + "/nivel " + level,
          "solo " +
            entries.length +
            " entradas: la ronda daría vueltas sobre las mismas",
        );
        continue;
      }

      /*
       * Llenar el texto sin repetir solo se le pide a los bancos de **frases**:
       * volver a leer la misma frase dentro de una ronda aburre y deja de medir
       * nada. En los de palabras sueltas repetir es lo normal —y deseable: se
       * está practicando dónde están esas letras—, así que ahí basta con que
       * haya variedad suficiente, que es lo que comprueba el mínimo de arriba.
       */
      if (source !== "shortWords" && source !== "longWords") {
        const wanted = TYPING_LEVELS[level].seconds * TYPING_CHARS_PER_SECOND;
        const total = entries.reduce((sum, entry) => sum + entry.length + 1, 0);
        if (total < wanted) {
          fail(
            bank,
            language + "/nivel " + level,
            "el banco suma " +
              total +
              " caracteres y los " +
              TYPING_LEVELS[level].seconds +
              " segundos de este escalón piden " +
              wanted +
              ": se repetiría dentro de la misma ronda",
          );
        }
      }
    }
  }
}

/* --------------------------------------------------------------------------
 * Agilidad visual
 *
 * Contenido neutro: el símbolo es un emoji igual en los dos idiomas y solo la
 * etiqueta accesible se traduce.
 * ----------------------------------------------------------------------- */

function validateVisual(): void {
  const bank = "visual";

  for (const id of duplicates(VISUAL_SYMBOLS.map((symbol) => symbol.id))) {
    fail(bank, id, "id repetido");
  }
  // Dos símbolos con el mismo emoji harían ambigua la carta: el niño ve dos
  // iguales y solo uno cuenta como el correcto.
  for (const emoji of duplicates(
    VISUAL_SYMBOLS.map((symbol) => symbol.emoji),
  )) {
    fail(bank, emoji, "emoji repetido: la carta quedaría ambigua");
  }

  for (const symbol of VISUAL_SYMBOLS) {
    const at = symbol.id || "(símbolo sin id)";
    if (isBlank(symbol.id)) fail(bank, at, "id vacío");
    if (isBlank(symbol.emoji)) fail(bank, at, "emoji vacío");
    for (const language of LANGUAGES) {
      if (isBlank(symbol.label[language])) {
        fail(bank, at, "etiqueta " + language + " vacía");
      }
    }
  }

  // La segunda carta repite un símbolo de la primera y necesita ocho
  // distractores que no estén en ella.
  const needed = VISUAL_SYMBOLS_PER_CARD * 2 - 1;
  if (VISUAL_SYMBOLS.length < needed) {
    fail(
      bank,
      "banco",
      VISUAL_SYMBOLS.length +
        " símbolos; hacen falta " +
        needed +
        " para formar dos cartas con un único símbolo en común",
    );
  }
}

/* --------------------------------------------------------------------------
 * Parejas
 *
 * Contenido neutro como el de Agilidad visual: el dibujo es un emoji igual en
 * los dos idiomas y solo el nombre, que ademas se dice en voz alta al acertar,
 * se traduce.
 * ----------------------------------------------------------------------- */

function validateMemory(): void {
  const bank = "memory";

  for (const id of duplicates(MEMORY_SYMBOLS.map((symbol) => symbol.id))) {
    fail(bank, id, "id repetido");
  }
  // Aqui un emoji repetido es peor que en Agilidad visual: dos simbolos
  // distintos con el mismo dibujo formarian una pareja que el juego no da por
  // buena, y el niño la estaria viendo.
  for (const emoji of duplicates(
    MEMORY_SYMBOLS.map((symbol) => symbol.emoji),
  )) {
    fail(bank, emoji, "emoji repetido: seria una pareja que no cuenta");
  }

  for (const symbol of MEMORY_SYMBOLS) {
    const at = symbol.id || "(simbolo sin id)";
    if (isBlank(symbol.id)) fail(bank, at, "id vacio");
    if (isBlank(symbol.emoji)) fail(bank, at, "emoji vacio");
    for (const language of LANGUAGES) {
      if (isBlank(symbol.label[language])) {
        fail(bank, at, "etiqueta " + language + " vacia");
      }
    }
  }

  // El tablero mas grande toma tantos simbolos distintos como parejas tiene su
  // escalon. Con justo esos, todas las partidas de ese escalon serian iguales.
  if (MEMORY_SYMBOLS.length <= MEMORY_MAX_PAIRS) {
    fail(
      bank,
      "banco",
      MEMORY_SYMBOLS.length +
        " simbolos para tableros de " +
        MEMORY_MAX_PAIRS +
        " parejas: hacen falta mas para que dos partidas no sean iguales",
    );
  }
}

/* --------------------------------------------------------------------------
 * Trazos
 *
 * Un ejercicio es una pareja de figuras y una forma de camino. Lo que se
 * comprueba es que la forma corresponda al nivel que dice tener —de eso
 * dependen la dificultad y la tolerancia— y que haya bastantes ejercicios por
 * nivel para armar una sesion sin repetir ninguno.
 * ----------------------------------------------------------------------- */

function validateTracing(): void {
  const bank = "tracing";
  const levels: TracingLevel[] = [1, 2, 3, 4, 5];

  for (const id of duplicates(TRACING_EXERCISES.map((exercise) => exercise.id))) {
    fail(bank, id, "id repetido");
  }

  for (const exercise of TRACING_EXERCISES) {
    const at = exercise.id || "(ejercicio sin id)";
    if (isBlank(exercise.id)) fail(bank, at, "id vacio");

    for (const [side, figure] of [
      ["salida", exercise.start],
      ["destino", exercise.target],
    ] as const) {
      if (isBlank(figure.emoji)) fail(bank, at, side + " sin emoji");
      for (const language of LANGUAGES) {
        if (isBlank(figure.word[language])) {
          fail(bank, at, side + " sin palabra en " + language);
        }
      }
    }

    if (exercise.start.emoji === exercise.target.emoji) {
      fail(bank, at, "salida y destino con el mismo dibujo");
    }

    const allowed = TRACING_LEVELS[exercise.level].pathTypes;
    if (!allowed.includes(exercise.pathType)) {
      fail(
        bank,
        at,
        "camino " +
          exercise.pathType +
          " en el nivel " +
          exercise.level +
          ": ese nivel usa " +
          allowed.join(" o "),
      );
    }
  }

  for (const level of levels) {
    const count = TRACING_EXERCISES.filter(
      (exercise) => exercise.level === level,
    ).length;
    if (count < TRACING_EXERCISES_PER_SESSION) {
      fail(
        bank,
        "nivel " + level,
        count +
          " ejercicios; una sesion son " +
          TRACING_EXERCISES_PER_SESSION +
          " y tendria que repetir o bajar de nivel",
      );
    }
  }
}


/* --------------------------------------------------------------------------
 * Puente de palabras
 *
 * Cada entrada es una pareja de idiomas, así que una palabra repetida en un
 * idioma con dos traducciones distintas daría un tablero con dos respuestas
 * buenas. Las frases tienen que admitir un solo orden y no llevar puntuación,
 * porque la pantalla rechaza al momento la ficha que no toca.
 * ----------------------------------------------------------------------- */

const BRIDGE_LETTERS: Record<Language, RegExp> = {
  en: /^[A-Za-z']+$/,
  es: /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+$/,
};

/** Lo único que va en mayúscula en mitad de una frase. */
const BRIDGE_CAPITALIZED = new Set(["I", "English", "Spanish"]);

function validateWordBridge(): void {
  const bank = "bridge";

  for (const id of duplicates(WORD_BRIDGE_WORDS.map((word) => word.id))) {
    fail(bank, id, "id repetido");
  }
  for (const language of LANGUAGES) {
    for (const text of duplicates(
      WORD_BRIDGE_WORDS.map((word) => word[language].toLocaleLowerCase(language)),
    )) {
      fail(bank, text, "palabra repetida en " + language + ": dos parejas con la misma");
    }
  }

  for (const word of WORD_BRIDGE_WORDS) {
    const at = word.id || "(palabra sin id)";
    for (const language of LANGUAGES) {
      const text = word[language];
      if (isBlank(text)) fail(bank, at, language + " vacío");
      else if (text !== text.normalize("NFC")) fail(bank, at, language + " no está en NFC");
      else if (!BRIDGE_LETTERS[language].test(text)) {
        fail(bank, at, language + " lleva caracteres fuera del alfabeto: " + text);
      }
    }
    // Los dos primeros tramos se juegan con dibujo; el tercero, sin.
    if (word.tier < 3 && isBlank(word.emoji)) fail(bank, at, "tramo " + word.tier + " sin dibujo");
    if (word.tier === 3 && word.emoji !== undefined) {
      fail(bank, at, "el tramo 3 no lleva dibujo: se juega sin él");
    }
    if (word.en.toLocaleLowerCase("en") === word.es.toLocaleLowerCase("es")) {
      fail(bank, at, "se escribe igual en los dos idiomas: la pareja se une sin saber nada");
    }
  }

  // Cada escalón tiene que poder armar una sesión entera sin repetir.
  for (const level of [1, 2, 3, 4, 5] as WordBridgeLevel[]) {
    const config = WORD_BRIDGE_LEVELS[level];
    if (config.mode === "match") {
      const needed = config.pairs * config.rounds;
      const available = wordBridgePool(config.tiers).length;
      if (available < needed) {
        fail(bank, "nivel " + level, available + " palabras para " + needed + " parejas");
      }
    } else if (config.mode === "listen") {
      const pool = wordBridgePool(config.tiers);
      if (pool.length < config.rounds) {
        fail(bank, "nivel " + level, pool.length + " palabras para " + config.rounds + " rondas");
      }
      for (const tier of config.tiers) {
        if (pool.filter((word) => word.tier === tier).length < config.options) {
          fail(bank, "nivel " + level, "el tramo " + tier + " no da para " + config.options + " respuestas");
        }
      }
    } else if (WORD_BRIDGE_SENTENCES.length < config.rounds) {
      fail(bank, "nivel " + level, WORD_BRIDGE_SENTENCES.length + " frases para " + config.rounds + " rondas");
    }
  }

  for (const id of duplicates(WORD_BRIDGE_SENTENCES.map((sentence) => sentence.id))) {
    fail(bank, id, "frase repetida");
  }
  for (const sentence of WORD_BRIDGE_SENTENCES) {
    for (const language of LANGUAGES) {
      const words = sentence[language];
      const at = sentence.id + " (" + language + ")";
      if (words.length < 2) fail(bank, at, "una frase necesita al menos dos palabras");
      for (const word of words) {
        if (word !== word.normalize("NFC")) fail(bank, at, word + " no está en NFC");
        if (!BRIDGE_LETTERS[language].test(word)) {
          fail(bank, at, "\"" + word + "\" lleva signos o espacios: las frases van sin puntuación");
        }
        const capitalized = word.charAt(0) !== word.charAt(0).toLocaleLowerCase(language);
        if (capitalized && !BRIDGE_CAPITALIZED.has(word)) {
          fail(bank, at, "\"" + word + "\" en mayúscula: la mayúscula inicial la pone la pantalla");
        }
      }
    }
  }
}

/* ----------------------------------------------------------------------- */

validateQuestions();
validateHexagons();
validateColoring();
validateWordScramble();
validateWordSearch();
validateTyping();
validateVisual();
validateMemory();
validateTracing();
validateWordBridge();

if (issues.length > 0) {
  console.error("Content validation failed — " + issues.length + " issue(s)\n");
  let currentBank = "";
  for (const issue of issues) {
    if (issue.bank !== currentBank) {
      currentBank = issue.bank;
      console.error("  " + currentBank);
    }
    console.error("    " + issue.item + ": " + issue.rule);
  }
  console.error("");
  process.exit(1);
}

const counts = [
  questions.length + " questions",
  hexagons.length + " hexagons",
  LANGUAGES.reduce((sum, l) => sum + getWordBank(l).length, 0) +
    " scramble words",
  LANGUAGES.reduce((sum, l) => sum + getSearchBank(l).length, 0) +
    " search words",
  LANGUAGES.reduce(
    (sum, l) =>
      sum +
      TYPING_SOURCE_LEVELS.reduce(
        (count, level) => count + getTypingBank(l, level).length,
        0,
      ),
    0,
  ) + " typing entries",
  VISUAL_SYMBOLS.length + " visual symbols",
  MEMORY_SYMBOLS.length + " memory symbols",
  TRACING_EXERCISES.length + " tracing exercises",
  COLORING_PICTURES.length + " coloring pictures",
  WORD_BRIDGE_WORDS.length + " bridge words",
  WORD_BRIDGE_SENTENCES.length + " bridge sentences",
].join(", ");

console.log("Content validation passed — " + counts);
