import type { Difficulty, Stars } from "./difficulty";
import type { Language } from "./language";

/**
 * Colorear: lógica pura del juego de pintar por números.
 *
 * Cada espacio del dibujo lleva un número, la paleta dice qué color es cada
 * número y se pinta en el orden que se quiera. Lo que crece con el escalón es el
 * dibujo: más espacios, más pequeños y con más colores.
 *
 * Los dibujos son láminas para adultos con aire de vitral: tinta negra sobre
 * fondo transparente, en `public/art/coloring/`. Los espacios no se escriben:
 * salen de la propia imagen, porque cada hueco cerrado por la tinta es uno
 * (`coloringRegionCells`). La lámina solo dice cuáles van juntos —las hojas, el
 * cielo, las olas—, con un punto dentro de cada uno.
 *
 * **Se pinta pasando el dedo o el Apple Pencil, con el grosor que se elija.**
 * Un toque que rellenara el espacio convertiría colorear en señalar. La pintura
 * solo agarra **dentro** del espacio, así que salirse no estropea el dibujo, y
 * lo pinta entero la mano: no se rellena solo al acercarse al final, porque ese
 * último trozo es justo la parte que se siente como terminar algo.
 *
 * **Los colores que se piden son coherentes.** Cada zona dice cuáles tiene
 * sentido pedirle —las hojas, verdes; el mar, azul o turquesa— y se elige entre
 * ellos al empezar cada ronda, así que la misma lámina sale distinta cada vez.
 * Una zona son varios espacios y todos llevan el mismo color, pero cada espacio
 * se termina por su cuenta y su número desaparece al pintarlo.
 */

export const COLORING_MAX_LEVEL = 5;

/** Cuántos dibujos tiene una sesión. */
export const COLORING_PICTURES_PER_SESSION = 2;

export type ColoringLevel = 1 | 2 | 3 | 4 | 5;

export type ColorId =
  | "rojo"
  | "azul"
  | "amarillo"
  | "verde"
  | "naranja"
  | "morado"
  | "rosado"
  | "cafe"
  | "celeste"
  | "turquesa"
  | "beige"
  | "terracota"
  | "lavanda";

/**
 * Los colores que se enseñan, no los de la marca.
 *
 * Son los mismos valores que usan los dibujos de Tonos en `public/art/colors/`:
 * si aquí se cambia uno, allí también, para que el turquesa de una pantalla sea
 * el de la otra. La paleta pastel de la interfaz (`sky`, `coral`)
 * no sirve para esto: `sky` es un celeste y `coral` un salmón.
 *
 * Ninguno es blanco ni negro a propósito: sobre el papel blanco del dibujo,
 * el blanco no se ve pintado y el negro tapa el contorno.
 */
export const COLORING_COLORS: Record<
  ColorId,
  {
    hex: string;
    label: Record<Language, string>;
    /** Claro: su número en la paleta va en tinta y no en blanco. */
    light?: true;
  }
> = {
  rojo: { hex: "#e23b2e", label: { en: "red", es: "rojo" } },
  azul: { hex: "#1f6fd0", label: { en: "blue", es: "azul" } },
  amarillo: { hex: "#f5c518", label: { en: "yellow", es: "amarillo" }, light: true },
  verde: { hex: "#3ea757", label: { en: "green", es: "verde" } },
  naranja: { hex: "#f07c1f", label: { en: "orange", es: "naranja" } },
  morado: { hex: "#8e44c8", label: { en: "purple", es: "morado" } },
  rosado: { hex: "#f58ab8", label: { en: "pink", es: "rosado" }, light: true },
  cafe: { hex: "#8b5a2b", label: { en: "brown", es: "café" } },
  celeste: { hex: "#8ecdf5", label: { en: "sky blue", es: "celeste" }, light: true },
  turquesa: { hex: "#2ec4b6", label: { en: "turquoise", es: "turquesa" }, light: true },
  beige: { hex: "#e6d3b1", label: { en: "beige", es: "beige" }, light: true },
  terracota: { hex: "#c1603a", label: { en: "terracotta", es: "terracota" } },
  lavanda: { hex: "#b9a3e3", label: { en: "lavender", es: "lavanda" }, light: true },
};

/**
 * Qué cambia en cada escalón, además del dibujo: cuántas fichas tiene la paleta
 * y con qué pinceles se pinta.
 *
 * Cuántos espacios hay lo dice el dibujo, y cada lámina declara a qué nivel
 * pertenece. `paletteSize` es el mínimo: si la lámina usa menos colores, los que
 * faltan se completan con otros que no pinta nadie.
 *
 * Del 4 en adelante el pincel grueso desaparece: con él dos pasadas tapaban casi
 * cualquier espacio.
 *
 * `coverageToFill` es 1 en los cinco, porque se pinta entero a mano. Sigue por
 * nivel para que ablandar los de abajo, si hiciera falta, sea cambiar un número.
 */
export const COLORING_LEVELS: Record<
  ColoringLevel,
  {
    paletteSize: number;
    brushes: readonly ColoringBrushId[];
    coverageToFill: number;
  }
> = {
  1: {
    paletteSize: 5,
    brushes: ["fino", "medio", "grueso"],
    coverageToFill: 1,
  },
  2: {
    paletteSize: 5,
    brushes: ["fino", "medio", "grueso"],
    coverageToFill: 1,
  },
  3: {
    paletteSize: 5,
    brushes: ["fino", "medio", "grueso"],
    coverageToFill: 1,
  },
  4: {
    paletteSize: 6,
    brushes: ["fino", "medio"],
    coverageToFill: 1,
  },
  5: {
    paletteSize: 6,
    brushes: ["fino", "medio"],
    coverageToFill: 1,
  },
};

export function clampColoringLevel(level: number): ColoringLevel {
  const rounded = Math.round(level);
  if (rounded <= 1) return 1;
  if (rounded >= COLORING_MAX_LEVEL) return COLORING_MAX_LEVEL;
  return rounded as ColoringLevel;
}

/* ───────────────────────── El pincel ─────────────────────────── */

export type ColoringBrushId = "fino" | "medio" | "grueso";

/**
 * Los tres grosores, con su radio en el lienzo de 100 × 100 del dibujo.
 *
 * Tres y no un deslizador continuo: un deslizador es un gesto fino —y con
 * el dedo cuesta parar en un valor— y además no se puede nombrar en
 * voz alta ni leer con un lector de pantalla. Tres botones sí.
 *
 * Los radios están elegidos contra las zonas de verdad, no al azar: una franja
 * del arcoíris mide unos 6 de lado a lado y el tallo de la flor unos 5, así
 * que el grueso (19 de diámetro) y el medio las cubren de una pasada y el fino
 * sirve para la ventana del cohete y la cabeza de la mariposa. Ninguno
 * estropea nada por grande, porque la pintura se recorta a la zona.
 */
export const COLORING_BRUSHES: readonly {
  id: ColoringBrushId;
  radius: number;
}[] = [
  { id: "fino", radius: 3.5 },
  { id: "medio", radius: 6 },
  { id: "grueso", radius: 9.5 },
];

/** El de en medio: cubre rápido sin pasarse de las zonas pequeñas. */
export const COLORING_DEFAULT_BRUSH: ColoringBrushId = "medio";

export function coloringBrushRadius(id: ColoringBrushId): number {
  const brush = COLORING_BRUSHES.find((option) => option.id === id);
  return brush ? brush.radius : COLORING_BRUSHES[1].radius;
}

/** Los grosores que ofrece un escalón, en el mismo orden de menor a mayor. */
export function coloringBrushesForLevel(
  level: ColoringLevel,
): readonly { id: ColoringBrushId; radius: number }[] {
  const allowed = COLORING_LEVELS[level].brushes;
  return COLORING_BRUSHES.filter((brush) => allowed.includes(brush.id));
}

/* ──────────────────── Cuánto hay pintado ─────────────────────── */

export type ColoringPoint = { x: number; y: number };

/**
 * El paso de la rejilla con la que se mide una zona, en el lienzo de 100.
 *
 * Medir leyendo los píxeles del lienzo costaría una copia de memoria por cada
 * movimiento del dedo; esto es geometría y no lee nada: se siembra la zona de
 * puntos una vez por lámina y luego cada tramo de pincel marca los que le
 * caen debajo.
 *
 * El paso es lo que decide **qué hueco se nota**: un trozo sin pintar más fino
 * que el paso puede quedar entre dos puntos de medida y colarse como pintado.
 * Con 1 se colaba una raya blanca de unos 4 px en los espacios estrechos, así
 * que es la celda de la rejilla de zonas (100/`COLORING_GRID`): se mide todo el
 * papel que se ve. Más fino mediría la escalera del borde, no pintura.
 */
export const COLORING_SAMPLE_STEP = 0.4;

/**
 * Lo que tiene que moverse el dedo para que cuente como tramo nuevo, en el
 * lienzo de 100. Un Apple Pencil manda cientos de puntos por segundo y casi
 * pegados: sin este mínimo, un trazo de dos segundos guarda miles de puntos
 * que luego hay que repintar enteros al girar el iPad.
 */
export const COLORING_MIN_STEP = 0.4;

/**
 * Siembra una zona de puntos de medida, en el lienzo de 100 × 100.
 *
 * Los puntos salen de las **mismas celdas** que la zona (`coloringRegionCells`)
 * y no de preguntarle al navegador si cada punto cae dentro del camino. Las dos
 * cosas dan lo mismo, pero esta no necesita lienzo —así que este archivo sigue
 * compilando sin las librerías del DOM, que es lo que `validate:content`
 * comprueba— y cuesta una pasada por la rejilla en vez de un `isPointInPath`
 * por punto, que con la rejilla fina serían cientos de miles al abrir cada
 * lámina.
 *
 * **Se mide el papel que se ve, y eso lo decide la tinta.** Una zona se mete
 * `COLORING_GROW` celdas bajo la línea que la rodea, para que entre el color y
 * el contorno no asome un hilo blanco; ese reborde es suyo pero está tapado, y
 * pedir que se tape lo que ya tapa la línea dejaría la zona imposible de
 * cerrar: se vería entera pintada y el juego seguiría esperando. Por eso no
 * entra en la siembra ninguna celda que sea tinta, y sí entran todas las demás,
 * incluidas las pegadas al contorno. Hubo una versión que apartaba la rejilla
 * una distancia fija del borde en vez de mirar la tinta, y esa franja sin medir
 * era justo la que se quedaba blanca al darse la zona por hecha.
 *
 * Una zona cuyas celdas sean todas tinta devuelve la lista vacía, que es como
 * `coloringCoverage` cuenta "no hay nada que medir".
 */
export function coloringRegionSamples(
  runs: readonly ColoringRun[],
  size: number,
  ink: Readonly<Uint8Array>,
  step: number = COLORING_SAMPLE_STEP,
): ColoringPoint[] {
  const cell = 100 / size;
  const stride = Math.max(1, Math.round(step / cell));

  const mine = new Uint8Array(size * size);
  for (const { y, x0, x1 } of runs) {
    if (y < 0 || y >= size) continue;
    const from = Math.max(0, x0);
    const to = Math.min(size - 1, x1);
    for (let x = from; x <= to; x += 1) mine[y * size + x] = 1;
  }

  const samples: ColoringPoint[] = [];
  const middle = Math.floor(stride / 2);
  for (let y = middle; y < size; y += stride) {
    for (let x = middle; x < size; x += stride) {
      const index = y * size + x;
      if (mine[index] !== 1 || ink[index]) continue;
      // El centro de la celda, no su esquina: en el borde exacto de una celda
      // "dentro" depende del redondeo.
      samples.push({ x: (x + 0.5) * cell, y: (y + 0.5) * cell });
    }
  }
  return samples;
}

/**
 * Si un tramo de pincel —de `from` a `to`, con ese radio— tapa el punto.
 *
 * Es la distancia del punto al segmento, que es exactamente la forma que deja
 * un pincel redondo arrastrado en línea recta. El dedo manda muchos puntos
 * seguidos, así que la unión de los tramos es el trazo entero.
 */
export function coloringStrokeCovers(
  sample: ColoringPoint,
  from: ColoringPoint,
  to: ColoringPoint,
  radius: number,
): boolean {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy;

  // Un toque sin arrastre es un segmento de longitud cero: un círculo.
  let along = 0;
  if (lengthSquared > 0) {
    along =
      ((sample.x - from.x) * dx + (sample.y - from.y) * dy) / lengthSquared;
    along = Math.max(0, Math.min(1, along));
  }

  const nearestX = from.x + along * dx;
  const nearestY = from.y + along * dy;
  return Math.hypot(sample.x - nearestX, sample.y - nearestY) <= radius;
}

/**
 * La parte cubierta de una zona, de 0 a 1.
 *
 * Una zona sin un solo punto de muestra —no hay ninguna hoy, pero una lámina
 * nueva podría traerla— se cuenta como cubierta en cuanto se la toca: mejor
 * eso que una zona imposible de terminar.
 */
export function coloringCoverage(covered: number, total: number): number {
  if (total === 0) return 1;
  return covered / total;
}

/**
 * Si la zona ya está cubierta entera.
 *
 * **Se pinta todo a mano.** El umbral es el 100 % en los cinco escalones: una
 * zona no se da por hecha hasta que no queda un solo punto de medida sin
 * tapar. Antes se rellenaba sola al llegar al 70-85 % y la última parte la
 * ponía el juego; eso ahorraba repasar los rincones, pero también quitaba de
 * las manos justo el final de cada zona, que es la parte que se siente como
 * terminar algo.
 *
 * Llegar al 100 % no obliga a un pulso fino: la pintura va recortada a la
 * zona, así que el dedo puede barrer por encima del contorno y de las zonas
 * vecinas sin estropear nada, y el pincel tapa todo lo que le cae debajo. Lo
 * que no se puede es dejarse media zona sin tocar.
 *
 * El umbral sigue viviendo en la tabla de escalones, y no escrito aquí, para
 * que volver a ablandarlo en los escalones de abajo sea cambiar un número y no
 * tocar esta regla.
 */
export function coloringRegionIsFull(
  covered: number,
  total: number,
  level: ColoringLevel,
): boolean {
  return coloringCoverage(covered, total) >= COLORING_LEVELS[level].coverageToFill;
}

/**
 * La decisión que se está tomando: pintar **esta** zona de **este** color.
 *
 * Es lo que cuenta la precisión, y cuenta una sola vez: cubrir una zona pide
 * varias pasadas del dedo, y cobrar cada pasada como un intento habría hecho
 * que pintar bien con el pincel fino puntuara peor que pintar bien con el
 * grueso. Equivocarse también se cuenta una vez por pareja, así que seguir
 * frotando con el color que no era no hunde la sesión: lo que se mide es
 * haber elegido mal, no cuánto tardó en notarse.
 */
export function coloringAttemptKey(regionId: string, colorId: ColorId): string {
  return `${regionId}:${colorId}`;
}

/** El punto de un espacio. `small`: es estrecho y su número va más pequeño. */
export type ColoringLabel = ColoringPoint & { small?: true };

/**
 * Una zona del dibujo: los espacios que van del mismo color, cómo se llaman y
 * qué colores pueden llevar. El nombre es lo que dice un lector de pantalla.
 */
export type ColoringRegion = {
  id: string;
  label: Record<Language, string>;
  /**
   * Un punto dentro de cada espacio de la zona, en el lienzo de 100 × 100. Dice
   * qué hueco cerrado de la imagen es y dónde se pinta su número, así que va en
   * el punto más lejos de las líneas, no en el centro de su caja.
   */
  labelAt: ColoringLabel[];
  /**
   * Los colores que puede llevar, los que tiene en la realidad.
   *
   * Uno solo cuando no hay duda —las hojas, verdes; el mar, azul— y varios
   * cuando la cosa puede ser de muchos colores, como una pared o un pez. Al
   * escribir una lámina hay que mirar también la zona de al lado: si la
   * ventana es azul, la pared que la rodea no puede serlo, o "pinta la pared
   * de azul" pediría pintarlas iguales.
   */
  colors: readonly ColorId[];
};

/**
 * Una lámina.
 *
 * Tiene la forma de una fila de base de datos —id, nivel, nombre, dibujo y
 * zonas— por lo mismo que los ejercicios de Trazos: para que el día que el
 * contenido venga de una tabla haya que cambiar de dónde sale, no el juego.
 */
export type ColoringPicture = {
  id: string;
  level: ColoringLevel;
  name: Record<Language, string>;
  /** La tinta de la página, cuadrada y con el fondo transparente. */
  image: string;
  /**
   * Como mucho `COLORING_MAX_SWATCHES`. Cada zona prefiere un color que no lleve
   * ninguna otra, y las listas están escritas para que siempre quede uno libre:
   * dos zonas nunca salen iguales (`check:coloring`).
   */
  regions: ColoringRegion[];
};

/* ──────────────── Las zonas, sacadas de la imagen ────────────── */

/**
 * El lado de la rejilla en la que se buscan las zonas de una imagen.
 *
 * 256 es de sobra: la línea de las láminas mide unas cuatro celdas, así que
 * ningún espacio cerrado se escapa por un hueco que no existe, y la zona más
 * pequeña del banco —la cabeza de la mariposa— tiene centenares de celdas.
 * Contar en la imagen entera, de 1024, sería dieciséis veces más trabajo en
 * el momento de empezar cada lámina y no cambiaría ninguna zona.
 */
export const COLORING_GRID = 256;

/**
 * Cuántas celdas se mete cada zona dentro de la línea que la rodea.
 *
 * La pintura se recorta a la zona, y la zona en celdas tiene bordes en
 * escalera. Metiéndola un poco bajo la tinta, la escalera queda tapada por la
 * línea, que se pinta encima, y entre el color y el contorno no queda ni un
 * hilo blanco. Dos celdas son la mitad de la línea: dos zonas vecinas se
 * encuentran en el centro de la raya que las separa y ninguna asoma al otro
 * lado.
 */
export const COLORING_GROW = 2;

/** Una fila de celdas seguidas de una zona: fila, primera y última columna. */
export type ColoringRun = { y: number; x0: number; x1: number };

/**
 * Las celdas de cada zona de una lámina, en tramos de fila.
 *
 * `ink` es la rejilla de `size × size` con un 1 donde hay tinta; quien la lee
 * de la imagen es el cliente, que es quien tiene un lienzo, y aquí solo se
 * cuenta. Cada zona es el espacio cerrado —sin tinta, unido de lado a lado—
 * que contiene alguno de sus puntos; lo que no contiene ninguno es fondo y no
 * se pinta, como el cielo bajo el arco del arcoíris o el hueco entre dos
 * ruedas.
 *
 * Devuelve también lo que salió mal, en vez de callarlo: un punto que cae
 * sobre la tinta, o dos zonas que reclaman el mismo espacio porque la línea
 * que debía separarlas tiene un hueco. Las dos cosas pasan al cambiar una
 * imagen sin mirar sus puntos.
 */
export function coloringRegionCells(
  ink: Uint8Array,
  size: number,
  regions: readonly { labelAt: readonly ColoringPoint[] }[],
): { runs: ColoringRun[][]; problems: string[] } {
  const owner = new Int16Array(size * size);
  const problems: string[] = [];

  regions.forEach((region, index) => {
    const mark = index + 1;
    for (const point of region.labelAt) {
      const cx = Math.min(size - 1, Math.max(0, Math.floor((point.x / 100) * size)));
      const cy = Math.min(size - 1, Math.max(0, Math.floor((point.y / 100) * size)));
      const start = cy * size + cx;
      if (ink[start]) {
        problems.push(`zona ${index}: el punto (${point.x}, ${point.y}) cae sobre la línea`);
        continue;
      }
      if (owner[start] === mark) continue;
      if (owner[start] !== 0) {
        problems.push(`zona ${index}: comparte el espacio con la zona ${owner[start] - 1}`);
        continue;
      }

      // Relleno de cuatro vecinos: dos celdas que solo se tocan en diagonal
      // están separadas por la línea, aunque la línea sea fina en ese punto.
      const queue = [start];
      owner[start] = mark;
      for (let head = 0; head < queue.length; head += 1) {
        const cell = queue[head];
        const x = cell % size;
        const neighbours = [
          x > 0 ? cell - 1 : -1,
          x < size - 1 ? cell + 1 : -1,
          cell - size,
          cell + size,
        ];
        for (const next of neighbours) {
          if (next < 0 || next >= owner.length) continue;
          if (ink[next] || owner[next] !== 0) continue;
          owner[next] = mark;
          queue.push(next);
        }
      }
    }
  });

  // Crecer bajo la tinta, una celda por pasada y desde la foto de la pasada
  // anterior, para que ninguna zona avance dos celdas de golpe hacia un lado.
  for (let pass = 0; pass < COLORING_GROW; pass += 1) {
    const before = owner.slice();
    for (let cell = 0; cell < owner.length; cell += 1) {
      if (!ink[cell] || before[cell] !== 0) continue;
      const x = cell % size;
      const found =
        (x > 0 && before[cell - 1]) ||
        (x < size - 1 && before[cell + 1]) ||
        (cell >= size && before[cell - size]) ||
        (cell + size < owner.length && before[cell + size]) ||
        0;
      if (found) owner[cell] = found;
    }
  }

  const runs: ColoringRun[][] = regions.map(() => []);
  for (let y = 0; y < size; y += 1) {
    let x = 0;
    while (x < size) {
      const mark = owner[y * size + x];
      if (mark === 0) {
        x += 1;
        continue;
      }
      let end = x;
      while (end + 1 < size && owner[y * size + end + 1] === mark) end += 1;
      runs[mark - 1].push({ y, x0: x, x1: end });
      x = end + 1;
    }
  }

  regions.forEach((_, index) => {
    if (runs[index].length === 0) problems.push(`zona ${index}: no ocupa nada`);
  });
  return { runs, problems };
}

/**
 * Los tramos de una zona como camino SVG en el lienzo de 100 × 100: un
 * rectángulo por tramo. El mismo texto sirve para `Path2D`, que es con lo que
 * el lienzo recorta la pintura y pregunta qué zona hay bajo el dedo, y para el
 * `<path>` enfocable de la capa accesible.
 */
export function coloringRunsPath(runs: readonly ColoringRun[], size: number): string {
  const cell = 100 / size;
  const round = (value: number) => Math.round(value * 1000) / 1000;
  return runs
    .map(
      ({ y, x0, x1 }) =>
        `M${round(x0 * cell)} ${round(y * cell)}h${round((x1 - x0 + 1) * cell)}v${round(cell)}h${round(-(x1 - x0 + 1) * cell)}z`,
    )
    .join("");
}

const art = (id: string) => `/art/coloring/${id}.png`;

export const COLORING_PICTURES: ColoringPicture[] = [
  // ─── Nivel 1: unos 25 espacios ───
  {
    id: "taza",
    level: 1,
    name: { en: "Coffee by the window", es: "Café junto a la ventana" },
    image: art("taza"),
    regions: [
      {
        id: "cortina",
        label: { en: "the curtain", es: "la cortina" },
        labelAt: [
          { x: 11.5, y: 12.7 },
          { x: 25.6, y: 13.5 },
          { x: 8, y: 71.3 },
          { x: 16.2, y: 72.5 },
        ],
        colors: ["rojo", "terracota", "morado"],
      },
      {
        id: "cielo",
        label: { en: "the sky", es: "el cielo" },
        labelAt: [
          { x: 43.2, y: 15 },
          { x: 66.2, y: 12.7 },
          { x: 49.4, y: 28.7 },
          { x: 36.5, y: 39.6 },
          { x: 51.4, y: 36.1, small: true },
          { x: 64.3, y: 40.4 },
        ],
        colors: ["celeste"],
      },
      {
        id: "colinas",
        label: { en: "the hills", es: "las colinas" },
        labelAt: [
          { x: 83.8, y: 51.8 },
          { x: 23.6, y: 52.1 },
          { x: 71.3, y: 67.4 },
        ],
        colors: ["verde"],
      },
      {
        id: "vapor",
        label: { en: "the cloud and the steam", es: "la nube y el vapor" },
        labelAt: [
          { x: 86.5, y: 19.3 },
          { x: 47.9, y: 40 },
        ],
        colors: ["beige", "lavanda", "rosado"],
      },
      {
        id: "madera",
        label: { en: "the wood and the coffee", es: "la madera y el café" },
        labelAt: [
          { x: 55.7, y: 23.2 },
          { x: 76.8, y: 31.4 },
          { x: 8.4, y: 49.8 },
          { x: 48.6, y: 59.6 },
          { x: 83.4, y: 86.9 },
        ],
        colors: ["cafe"],
      },
      {
        id: "taza",
        label: { en: "the cup", es: "la taza" },
        labelAt: [
          { x: 34.2, y: 56.4 },
          { x: 63.1, y: 56.4 },
          { x: 77.1, y: 61.5 },
          { x: 52.9, y: 73.6 },
          { x: 32.6, y: 83.4 },
        ],
        colors: ["amarillo", "azul", "naranja", "turquesa"],
      },
    ],
  },
  {
    id: "monstera",
    level: 1,
    name: { en: "Monstera", es: "Monstera" },
    image: art("monstera"),
    regions: [
      {
        id: "hojas",
        label: { en: "the leaves", es: "las hojas" },
        labelAt: [
          { x: 37.7, y: 33.4 },
          { x: 56.8, y: 18.9 },
          { x: 25.6, y: 40 },
          { x: 71.7, y: 42 },
          { x: 34.6, y: 47.9 },
          { x: 48.2, y: 55.3, small: true },
          { x: 70.5, y: 54.1 },
          { x: 46.7, y: 65, small: true },
          { x: 51, y: 65, small: true },
        ],
        colors: ["verde"],
      },
      {
        id: "pared",
        label: { en: "the wall", es: "la pared" },
        labelAt: [
          { x: 20.1, y: 27.5 },
          { x: 85.4, y: 31.1 },
          { x: 65.4, y: 22.9 },
          { x: 44.7, y: 47.9 },
        ],
        colors: ["beige", "celeste"],
      },
      {
        id: "esquinas",
        label: { en: "the background curves", es: "las curvas del fondo" },
        labelAt: [
          { x: 14.3, y: 14.3 },
          { x: 80.3, y: 13.9 },
          { x: 19.7, y: 81.4 },
          { x: 72.9, y: 83 },
        ],
        colors: ["lavanda", "rosado", "amarillo"],
      },
      {
        id: "maceta",
        label: { en: "the pot", es: "la maceta" },
        labelAt: [
          { x: 44.3, y: 73.2 },
          { x: 42.8, y: 90 },
        ],
        colors: ["terracota", "naranja", "azul"],
      },
      {
        id: "franja",
        label: { en: "the stripe on the pot", es: "la franja de la maceta" },
        labelAt: [
          { x: 58.4, y: 80.3 },
        ],
        colors: ["turquesa", "rojo", "morado"],
      },
      {
        id: "mesa",
        label: { en: "the soil and the table", es: "la tierra y la mesa" },
        labelAt: [
          { x: 41.6, y: 65.8 },
          { x: 55.3, y: 65.8 },
          { x: 27.5, y: 91.6 },
          { x: 67.4, y: 91.6 },
        ],
        colors: ["cafe"],
      },
    ],
  },
  // ─── Nivel 2: unos 27 ───
  {
    id: "velero",
    level: 2,
    name: { en: "Sailboat at sunset", es: "Velero al atardecer" },
    image: art("velero"),
    regions: [
      {
        id: "cielo",
        label: { en: "the sky", es: "el cielo" },
        labelAt: [
          { x: 29.9, y: 12.7 },
          { x: 71.7, y: 13.9 },
          { x: 80.7, y: 37.7 },
          { x: 17, y: 39.3 },
          { x: 91.6, y: 52.1 },
        ],
        colors: ["rosado", "lavanda"],
      },
      {
        id: "rayos",
        label: { en: "the sun rays", es: "los rayos de sol" },
        labelAt: [
          { x: 51.8, y: 15.4 },
          { x: 87.7, y: 10 },
          { x: 40.8, y: 43.6, small: true },
          { x: 88.9, y: 43.6 },
          { x: 31.8, y: 60.7 },
          { x: 47.5, y: 60.4, small: true },
        ],
        colors: ["amarillo"],
      },
      {
        id: "velas",
        label: { en: "the sails and the clouds", es: "las velas y las nubes" },
        labelAt: [
          { x: 16.2, y: 22.1 },
          { x: 87.7, y: 24.8 },
          { x: 29.9, y: 48.6 },
          { x: 48.6, y: 51.4 },
          { x: 10.7, y: 49.8 },
        ],
        colors: ["beige"],
      },
      {
        id: "sol",
        label: { en: "the sun and the hull", es: "el sol y el casco" },
        labelAt: [
          { x: 70.1, y: 47.9 },
          { x: 52.1, y: 67.4 },
        ],
        colors: ["naranja", "rojo", "terracota"],
      },
      {
        id: "mar-claro",
        label: { en: "the light waves", es: "las olas claras" },
        labelAt: [
          { x: 69.7, y: 60.7 },
          { x: 10, y: 61.5 },
          { x: 15.8, y: 83 },
          { x: 85, y: 81.1 },
          { x: 33.4, y: 90 },
        ],
        colors: ["turquesa", "celeste"],
      },
      {
        id: "mar-oscuro",
        label: { en: "the dark waves", es: "las olas oscuras" },
        labelAt: [
          { x: 70.5, y: 72.5 },
          { x: 8.8, y: 73.6 },
          { x: 56.1, y: 88.5 },
        ],
        colors: ["azul"],
      },
    ],
  },
  {
    id: "lago",
    level: 2,
    name: { en: "Mountain lake", es: "Lago de montaña" },
    image: art("lago"),
    regions: [
      {
        id: "cielo",
        label: { en: "the sky", es: "el cielo" },
        labelAt: [
          { x: 43.2, y: 11.9 },
          { x: 82.2, y: 14.3 },
          { x: 13.9, y: 29.1 },
        ],
        colors: ["rosado", "lavanda"],
      },
      {
        id: "rayos",
        label: { en: "the sun rays", es: "los rayos de sol" },
        labelAt: [
          { x: 25.6, y: 14.3 },
          { x: 68.2, y: 10.4 },
          { x: 87.7, y: 29.5 },
        ],
        colors: ["naranja", "terracota"],
      },
      {
        id: "sol",
        label: { en: "the sun and the shore", es: "el sol y la orilla" },
        labelAt: [
          { x: 50.6, y: 24.4 },
          { x: 59.2, y: 88.1 },
        ],
        colors: ["amarillo"],
      },
      {
        id: "montanas",
        label: { en: "the mountains and the trunks", es: "las montañas y los troncos" },
        labelAt: [
          { x: 56.4, y: 42.8 },
          { x: 26.4, y: 45.5 },
          { x: 7.6, y: 46.3 },
          { x: 67, y: 51.4 },
          { x: 23.6, y: 56.4 },
          { x: 14.6, y: 77.5, small: true },
          { x: 28.3, y: 81.4, small: true },
        ],
        colors: ["cafe", "morado"],
      },
      {
        id: "agua",
        label: { en: "the lake and the snow", es: "el lago y la nieve" },
        labelAt: [
          { x: 60.7, y: 29.9 },
          { x: 24.4, y: 36.5 },
          { x: 77.9, y: 41.2 },
          { x: 6.8, y: 63.1 },
          { x: 45.5, y: 74 },
          { x: 8.4, y: 75.6 },
          { x: 18.9, y: 74.8 },
        ],
        colors: ["celeste", "turquesa"],
      },
      {
        id: "bosque",
        label: { en: "the pines and the hills", es: "los pinos y las colinas" },
        labelAt: [
          { x: 14.6, y: 63.9 },
          { x: 87.7, y: 58 },
          { x: 37.7, y: 59.2 },
          { x: 29.1, y: 67 },
          { x: 13.1, y: 87.7 },
          { x: 88.1, y: 88.9 },
        ],
        colors: ["verde"],
      },
    ],
  },
  // ─── Nivel 3: de 33 a 37 ───
  {
    id: "globo",
    level: 3,
    name: { en: "Hot-air balloon", es: "Globo aerostático" },
    image: art("globo"),
    regions: [
      {
        id: "franjas",
        label: { en: "the dark stripes of the balloon", es: "las franjas oscuras del globo" },
        labelAt: [
          { x: 44.7, y: 20.5 },
          { x: 63.9, y: 28.3 },
          { x: 26.4, y: 29.9 },
          { x: 37.7, y: 38.1 },
          { x: 52.1, y: 37.7 },
          { x: 44.7, y: 49 },
        ],
        colors: ["rojo", "morado", "azul"],
      },
      {
        id: "franjas-claras",
        label: { en: "the light stripes and the sun", es: "las franjas claras y el sol" },
        labelAt: [
          { x: 32.6, y: 20.5 },
          { x: 56.8, y: 20.9 },
          { x: 44.7, y: 37.7 },
          { x: 33, y: 40.4 },
          { x: 56.4, y: 40 },
          { x: 56.1, y: 63.1 },
        ],
        colors: ["amarillo", "naranja"],
      },
      {
        id: "cielo",
        label: { en: "the sky and the river", es: "el cielo y el río" },
        labelAt: [
          { x: 80.7, y: 46.3 },
          { x: 52.9, y: 52.9 },
          { x: 10.7, y: 53.7 },
          { x: 55.7, y: 89.6 },
        ],
        colors: ["celeste", "turquesa"],
      },
      {
        id: "nubes",
        label: { en: "the clouds and the sun rays", es: "las nubes y los rayos" },
        labelAt: [
          { x: 86.5, y: 29.1 },
          { x: 12.3, y: 39.3 },
          { x: 65.4, y: 43.2 },
          { x: 31.8, y: 50.6 },
          { x: 89.6, y: 55.7 },
          { x: 41.2, y: 54.5, small: true },
          { x: 44.7, y: 54.1 },
          { x: 48.2, y: 54.5, small: true },
        ],
        colors: ["rosado", "lavanda", "beige"],
      },
      {
        id: "campos",
        label: { en: "the fields", es: "los campos" },
        labelAt: [
          { x: 11.5, y: 74 },
          { x: 88.9, y: 75.2 },
          { x: 65.4, y: 79.9 },
          { x: 36.5, y: 79.1 },
          { x: 10, y: 86.5 },
          { x: 87.3, y: 88.9 },
        ],
        colors: ["verde"],
      },
      {
        id: "montanas",
        label: { en: "the mountains and the basket", es: "las montañas y la cesta" },
        labelAt: [
          { x: 18.2, y: 63.9 },
          { x: 44.7, y: 60.4 },
          { x: 81.1, y: 66.6 },
          { x: 34.2, y: 91.2 },
        ],
        colors: ["cafe", "terracota"],
      },
    ],
  },
  {
    id: "mandala",
    level: 3,
    name: { en: "Mandala", es: "Mandala" },
    image: art("mandala"),
    regions: [
      {
        id: "petalos",
        label: { en: "the inner petals", es: "los pétalos de dentro" },
        labelAt: [
          { x: 38.5, y: 39.3 },
          { x: 61.5, y: 39.3 },
          { x: 38.1, y: 60.7 },
          { x: 61.9, y: 60.7 },
        ],
        colors: ["rojo", "naranja", "amarillo", "rosado"],
      },
      {
        id: "puntas",
        label: { en: "the inner points", es: "las puntas de dentro" },
        labelAt: [
          { x: 49.8, y: 32.6 },
          { x: 31.1, y: 50.2 },
          { x: 68.9, y: 50.2 },
          { x: 49.8, y: 67.4 },
        ],
        colors: ["morado", "azul", "turquesa"],
      },
      {
        id: "hojas",
        label: { en: "the large leaves", es: "las hojas grandes" },
        labelAt: [
          { x: 26, y: 27.1 },
          { x: 74, y: 27.1 },
          { x: 25.6, y: 72.9 },
          { x: 74.4, y: 72.9 },
        ],
        colors: ["verde", "turquesa", "celeste"],
      },
      {
        id: "petalos-grandes",
        label: { en: "the large petals", es: "los pétalos grandes" },
        labelAt: [
          { x: 51.4, y: 15 },
          { x: 13.5, y: 51 },
          { x: 85.4, y: 48.2 },
          { x: 51.8, y: 84.6 },
        ],
        colors: ["rosado", "lavanda", "naranja", "terracota"],
      },
      {
        id: "borde",
        label: { en: "the edge", es: "el borde" },
        labelAt: [
          { x: 28.7, y: 16.2 },
          { x: 71.3, y: 16.2 },
          { x: 15, y: 31.1 },
          { x: 85, y: 29.5 },
          { x: 15, y: 71.3 },
          { x: 85, y: 70.5 },
          { x: 28.3, y: 83.4 },
          { x: 71.3, y: 83.4 },
        ],
        colors: ["celeste", "beige", "amarillo"],
      },
      {
        id: "centro",
        label: { en: "the center and the tips", es: "el centro y las esquinas" },
        labelAt: [
          { x: 39.6, y: 10.7 },
          { x: 60.4, y: 10.7 },
          { x: 10, y: 40.8 },
          { x: 90, y: 40.8 },
          { x: 49.8, y: 50.2 },
          { x: 9.6, y: 59.2 },
          { x: 90.4, y: 59.2 },
          { x: 39.6, y: 88.9 },
          { x: 60.4, y: 88.9 },
        ],
        colors: ["azul", "morado", "rojo", "cafe"],
      },
    ],
  },
  {
    id: "arbol",
    level: 3,
    name: { en: "Oak at sunrise", es: "Roble al amanecer" },
    image: art("arbol"),
    regions: [
      {
        id: "hojas",
        label: { en: "the leaves and the hills", es: "las hojas y las colinas" },
        labelAt: [
          { x: 45.9, y: 15.4 },
          { x: 73.2, y: 23.6 },
          { x: 15.8, y: 27.5 },
          { x: 82.2, y: 38.1 },
          { x: 12.3, y: 45.1 },
          { x: 12.7, y: 67 },
          { x: 51.8, y: 76.8 },
          { x: 90, y: 82.6 },
          { x: 79.5, y: 90.4 },
        ],
        colors: ["verde"],
      },
      {
        id: "tronco",
        label: { en: "the trunk", es: "el tronco" },
        labelAt: [
          { x: 33.8, y: 42.8 },
          { x: 54.9, y: 36.1 },
          { x: 27.5, y: 60.4 },
          { x: 26.8, y: 43.6 },
          { x: 28.3, y: 74.4 },
          { x: 36.9, y: 74.8 },
          { x: 20.5, y: 76 },
        ],
        colors: ["cafe"],
      },
      {
        id: "cielo",
        label: { en: "the sky", es: "el cielo" },
        labelAt: [
          { x: 50.2, y: 28.7 },
          { x: 37.7, y: 26.4 },
          { x: 33, y: 29.1 },
          { x: 63.1, y: 31.4 },
          { x: 27.5, y: 36.1 },
          { x: 18.2, y: 36.1, small: true },
          { x: 40.4, y: 36.9 },
          { x: 63.5, y: 45.1 },
          { x: 86.9, y: 50.2 },
          { x: 43.6, y: 56.8 },
          { x: 10.7, y: 57.2 },
        ],
        colors: ["celeste"],
      },
      {
        id: "rayos",
        label: { en: "the sun rays", es: "los rayos de sol" },
        labelAt: [
          { x: 74.8, y: 49 },
          { x: 52.1, y: 50.6 },
          { x: 21.3, y: 54.5 },
          { x: 90.4, y: 59.6 },
        ],
        colors: ["rosado", "lavanda", "beige"],
      },
      {
        id: "sol",
        label: { en: "the sun and the fields", es: "el sol y los campos" },
        labelAt: [
          { x: 65, y: 61.1 },
          { x: 41.6, y: 67 },
          { x: 84.6, y: 69.7 },
          { x: 8.4, y: 77.5 },
          { x: 25.2, y: 86.5 },
        ],
        colors: ["amarillo", "naranja"],
      },
      {
        id: "rio",
        label: { en: "the river", es: "el río" },
        labelAt: [
          { x: 76.4, y: 80.3 },
        ],
        colors: ["azul", "turquesa"],
      },
    ],
  },
  // ─── Nivel 4: unos 40 ───
  {
    id: "faro",
    level: 4,
    name: { en: "Lighthouse", es: "Faro" },
    image: art("faro"),
    regions: [
      {
        id: "cielo",
        label: { en: "the sky", es: "el cielo" },
        labelAt: [
          { x: 13.9, y: 13.9 },
          { x: 51.4, y: 13.1 },
          { x: 86.1, y: 13.5 },
          { x: 52.9, y: 35 },
          { x: 22.9, y: 39.6 },
          { x: 89.6, y: 42.8 },
          { x: 11.5, y: 58.4 },
          { x: 52.9, y: 61.9 },
        ],
        colors: ["celeste", "lavanda"],
      },
      {
        id: "nubes",
        label: { en: "the clouds and the tower", es: "las nubes y la torre" },
        labelAt: [
          { x: 27.9, y: 22.5 },
          { x: 87.3, y: 30.3 },
          { x: 70.5, y: 23.6, small: true },
          { x: 63.5, y: 24, small: true },
          { x: 77.1, y: 24, small: true },
          { x: 70.1, y: 32.2 },
          { x: 35.4, y: 36.9 },
          { x: 11.9, y: 43.9 },
          { x: 54.1, y: 51.8 },
          { x: 72.5, y: 50.6 },
          { x: 79.9, y: 58 },
        ],
        colors: ["beige", "rosado"],
      },
      {
        id: "franjas",
        label: { en: "the stripe and the roofs", es: "la franja y los tejados" },
        labelAt: [
          { x: 70.5, y: 12.3 },
          { x: 70.5, y: 26.8, small: true },
          { x: 70.5, y: 40.8 },
          { x: 83.8, y: 50.6 },
          { x: 68.2, y: 57.6 },
        ],
        colors: ["rojo", "terracota"],
      },
      {
        id: "luz",
        label: { en: "the sun and the lights", es: "el sol y las luces" },
        labelAt: [
          { x: 70.5, y: 8.8, small: true },
          { x: 66.6, y: 18.2, small: true },
          { x: 70.5, y: 18.2 },
          { x: 74.4, y: 18.2, small: true },
          { x: 29.9, y: 58.8 },
          { x: 84.6, y: 58, small: true },
        ],
        colors: ["amarillo"],
      },
      {
        id: "mar",
        label: { en: "the sea", es: "el mar" },
        labelAt: [
          { x: 32.2, y: 68.9 },
          { x: 16.2, y: 75.6 },
          { x: 23.2, y: 84.6 },
          { x: 30.7, y: 90.8 },
        ],
        colors: ["azul", "turquesa"],
      },
      {
        id: "rocas",
        label: { en: "the rocks", es: "las rocas" },
        labelAt: [
          { x: 77.5, y: 72.1 },
          { x: 63.1, y: 68.9 },
          { x: 51, y: 76.4 },
          { x: 87.7, y: 80.3 },
          { x: 72.5, y: 86.9 },
          { x: 45.5, y: 89.3 },
        ],
        colors: ["cafe", "morado"],
      },
    ],
  },
  {
    id: "cactus",
    level: 4,
    name: { en: "Cacti on a shelf", es: "Cactus en la repisa" },
    image: art("cactus"),
    regions: [
      {
        id: "cactus",
        label: { en: "the cacti", es: "los cactus" },
        labelAt: [
          { x: 41.2, y: 42.8 },
          { x: 57.6, y: 43.6 },
          { x: 18.9, y: 37.7 },
          { x: 85.4, y: 54.5 },
          { x: 19.3, y: 53.3 },
          { x: 67.8, y: 54.9 },
        ],
        colors: ["verde"],
      },
      {
        id: "cactus-claro",
        label: { en: "the light part of the cacti", es: "la parte clara de los cactus" },
        labelAt: [
          { x: 49.4, y: 45.1 },
          { x: 27.9, y: 43.9 },
          { x: 76.8, y: 55.7 },
        ],
        colors: ["turquesa"],
      },
      {
        id: "flores",
        label: { en: "the flowers and the pot patterns", es: "las flores y los dibujos" },
        labelAt: [
          { x: 50.2, y: 25.6 },
          { x: 44.7, y: 26.8 },
          { x: 18.6, y: 27.9, small: true },
          { x: 54.9, y: 28.3 },
          { x: 22.5, y: 28.7, small: true },
          { x: 15, y: 29.5, small: true },
          { x: 41.6, y: 29.5 },
          { x: 76.8, y: 40.8 },
          { x: 81.1, y: 42.8 },
          { x: 72.5, y: 43.2 },
          { x: 16.2, y: 70.9 },
          { x: 77.1, y: 74.8 },
        ],
        colors: ["rosado", "rojo", "morado"],
      },
      {
        id: "macetas",
        label: { en: "the pots and the shelf", es: "las macetas y la repisa" },
        labelAt: [
          { x: 48.6, y: 61.5 },
          { x: 27.9, y: 65.4 },
          { x: 71.7, y: 68.6 },
          { x: 49, y: 72.9 },
          { x: 18.2, y: 77.5 },
          { x: 49.8, y: 83 },
          { x: 16.6, y: 88.9 },
          { x: 83, y: 88.9 },
        ],
        colors: ["terracota", "cafe"],
      },
      {
        id: "fondo",
        label: { en: "the background", es: "el fondo" },
        labelAt: [
          { x: 41.6, y: 10 },
          { x: 10.7, y: 22.1 },
          { x: 87.3, y: 24 },
          { x: 89.3, y: 38.9 },
          { x: 9.6, y: 45.9 },
          { x: 33.4, y: 54.1 },
          { x: 30.3, y: 90.4 },
        ],
        colors: ["beige", "celeste", "lavanda"],
      },
      {
        id: "sol",
        label: { en: "the sun and its rays", es: "el sol y sus rayos" },
        labelAt: [
          { x: 27.9, y: 14.6 },
          { x: 72.1, y: 14.6 },
          { x: 63.5, y: 31.8 },
          { x: 68.2, y: 90.4 },
        ],
        colors: ["amarillo", "naranja"],
      },
    ],
  },
  // ─── Nivel 5: unos 60 ───
  {
    id: "ciudad",
    level: 5,
    name: { en: "City at night", es: "Ciudad de noche" },
    image: art("ciudad"),
    regions: [
      {
        id: "noche",
        label: { en: "the night sky and the river", es: "el cielo de noche y el río" },
        labelAt: [
          { x: 51.4, y: 14.3 },
          { x: 33, y: 15.4 },
          { x: 70.1, y: 18.9 },
          { x: 53.3, y: 34.2 },
          { x: 30.3, y: 39.3 },
          { x: 22.5, y: 66.2, small: true },
          { x: 77.1, y: 67, small: true },
          { x: 60.7, y: 80.3 },
          { x: 9.6, y: 87.3 },
          { x: 90.4, y: 87.7 },
        ],
        colors: ["azul", "morado"],
      },
      {
        id: "luna",
        label: { en: "the moon and the lit buildings", es: "la luna y los edificios con luz" },
        labelAt: [
          { x: 61.5, y: 27.9 },
          { x: 45.1, y: 39.6, small: true },
          { x: 63.5, y: 62.7 },
        ],
        colors: ["amarillo"],
      },
      {
        id: "nubes",
        label: { en: "the clouds and the water", es: "las nubes y el agua" },
        labelAt: [
          { x: 22.9, y: 25.2 },
          { x: 81.8, y: 27.9 },
          { x: 11.1, y: 36.9 },
          { x: 87.3, y: 40.8 },
          { x: 28.7, y: 67.8, small: true },
          { x: 16.2, y: 68.9 },
          { x: 71.7, y: 68.6, small: true },
          { x: 83, y: 68.9, small: true },
          { x: 33.8, y: 69.3 },
          { x: 67.4, y: 69.7, small: true },
          { x: 87.7, y: 71.3 },
          { x: 11.1, y: 71.3, small: true },
          { x: 15.4, y: 79.9 },
          { x: 84.2, y: 80.3 },
          { x: 47.5, y: 87.3 },
        ],
        colors: ["celeste", "lavanda"],
      },
      {
        id: "edificios",
        label: { en: "the buildings", es: "los edificios" },
        labelAt: [
          { x: 39.6, y: 44.3 },
          { x: 17.4, y: 47.9 },
          { x: 60.7, y: 42.8 },
          { x: 79.9, y: 49.4 },
          { x: 30.3, y: 53.7 },
          { x: 51.4, y: 59.6 },
          { x: 67.4, y: 56.1 },
          { x: 6.1, y: 61.1, small: true },
          { x: 93.6, y: 63.1, small: true },
        ],
        colors: ["terracota", "rosado"],
      },
      {
        id: "edificios-claros",
        label: { en: "the light buildings", es: "los edificios claros" },
        labelAt: [
          { x: 42, y: 35 },
          { x: 45.9, y: 55.3 },
          { x: 24.4, y: 49.4 },
          { x: 56.8, y: 56.8 },
          { x: 72.9, y: 51.8 },
          { x: 10.7, y: 57.2 },
          { x: 36.5, y: 58 },
          { x: 88.1, y: 58.4 },
        ],
        colors: ["turquesa", "beige"],
      },
      {
        id: "puente",
        label: { en: "the bridge", es: "el puente" },
        labelAt: [
          { x: 22.1, y: 57.2 },
          { x: 77.1, y: 58 },
          { x: 34.6, y: 65, small: true },
          { x: 9.6, y: 67.8 },
          { x: 67, y: 65.8, small: true },
          { x: 86.5, y: 65.4 },
          { x: 48.6, y: 73.2, small: true },
          { x: 33, y: 73.6, small: true },
          { x: 63.9, y: 73.6, small: true },
          { x: 22.1, y: 76 },
          { x: 77.9, y: 76.4 },
          { x: 10.4, y: 75.2, small: true },
          { x: 90, y: 75.6, small: true },
          { x: 27.9, y: 78.7 },
          { x: 71.7, y: 79.5 },
        ],
        colors: ["rojo", "cafe"],
      },
    ],
  },
  {
    id: "koi",
    level: 5,
    name: { en: "Koi and water lilies", es: "Koi y nenúfares" },
    image: art("koi"),
    regions: [
      {
        id: "agua",
        label: { en: "the dark water", es: "el agua oscura" },
        labelAt: [
          { x: 10, y: 10 },
          { x: 91.6, y: 8.4 },
          { x: 46.7, y: 21.3 },
          { x: 6.8, y: 31.4 },
          { x: 88.9, y: 52.1 },
          { x: 10, y: 56.4 },
          { x: 4.9, y: 80.7, small: true },
          { x: 90, y: 90.4 },
        ],
        colors: ["azul", "turquesa"],
      },
      {
        id: "agua-clara",
        label: { en: "the light water", es: "el agua clara" },
        labelAt: [
          { x: 48.6, y: 8.4 },
          { x: 12.3, y: 22.5 },
          { x: 93.9, y: 24.8 },
          { x: 42.8, y: 36.5 },
          { x: 10, y: 40.4 },
          { x: 93.6, y: 43.9 },
          { x: 15, y: 65.8 },
          { x: 86.9, y: 77.1 },
          { x: 5.7, y: 94.3, small: true },
        ],
        colors: ["celeste"],
      },
      {
        id: "manchas",
        label: { en: "the patches and the fins", es: "las manchas y las aletas" },
        labelAt: [
          { x: 27.5, y: 17 },
          { x: 34.6, y: 27.5 },
          { x: 21.7, y: 41.6 },
          { x: 42, y: 44.7 },
          { x: 51, y: 52.9 },
          { x: 32.2, y: 54.1 },
          { x: 78.7, y: 63.5 },
          { x: 48.2, y: 66.2 },
          { x: 68.2, y: 71.7 },
          { x: 47.1, y: 78.7 },
          { x: 52.1, y: 86.1 },
        ],
        colors: ["naranja", "rojo"],
      },
      {
        id: "cuerpo",
        label: { en: "the body and the inner petals", es: "el cuerpo y los pétalos de dentro" },
        labelAt: [
          { x: 37.3, y: 18.6 },
          { x: 74.8, y: 18.6 },
          { x: 78.7, y: 24 },
          { x: 70.5, y: 24.8 },
          { x: 18.6, y: 44.3 },
          { x: 24.4, y: 56.1 },
          { x: 40, y: 49 },
          { x: 37.3, y: 61.9 },
          { x: 71.7, y: 66.6 },
          { x: 70.1, y: 61.5 },
          { x: 53.7, y: 70.5 },
          { x: 59.6, y: 75.2 },
          { x: 20.1, y: 77.5 },
          { x: 16.6, y: 81.4 },
          { x: 23.2, y: 81.4 },
          { x: 43.6, y: 84.6 },
        ],
        colors: ["beige", "amarillo"],
      },
      {
        id: "flores",
        label: { en: "the water lilies", es: "los nenúfares" },
        labelAt: [
          { x: 74.4, y: 10 },
          { x: 83.8, y: 13.5 },
          { x: 65.8, y: 15.8 },
          { x: 90, y: 20.9 },
          { x: 59.2, y: 21.7 },
          { x: 85, y: 31.4 },
          { x: 65, y: 31.8 },
          { x: 19.7, y: 70.5 },
          { x: 13.1, y: 73.2 },
          { x: 27.1, y: 73.6 },
          { x: 9.2, y: 80.3 },
          { x: 31.1, y: 80.7 },
          { x: 12.7, y: 87.7 },
          { x: 29.1, y: 88.1 },
        ],
        colors: ["rosado", "lavanda"],
      },
      {
        id: "hojas",
        label: { en: "the lily pads", es: "las hojas del nenúfar" },
        labelAt: [
          { x: 85.4, y: 40.4 },
          { x: 53.7, y: 38.5 },
          { x: 72.9, y: 40.4 },
          { x: 12.3, y: 93.2 },
          { x: 34.6, y: 93.2 },
          { x: 20.5, y: 92.4 },
        ],
        colors: ["verde"],
      },
    ],
  },
];

/** Las láminas de un escalón. */
export function picturesForLevel(level: ColoringLevel): ColoringPicture[] {
  return COLORING_PICTURES.filter((picture) => picture.level === level);
}

export function shuffleColoringItems<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

/** Un espacio cerrado del dibujo: un pedazo de una zona, que se pinta por su cuenta. */
export type ColoringSpace = ColoringRegion & { regionIndex: number };

/**
 * Los espacios de una lámina, uno por cada punto de sus zonas.
 *
 * Una zona agrupa lo que va del mismo color, y puede tener diez pedazos. Pintar
 * y medir se hace pedazo a pedazo: con la zona entera como unidad, los números ya
 * pintados seguirían a la vista hasta acabar el último.
 */
export function coloringSpaces(picture: ColoringPicture): ColoringSpace[] {
  return picture.regions.flatMap((region, regionIndex) =>
    region.labelAt.map((point, piece) => ({
      ...region,
      id: `${region.id}-${piece + 1}`,
      labelAt: [point],
      regionIndex,
    })),
  );
}

/** Un espacio ya repartido: el color que le toca y el número con el que se pide. */
export type ColoringTask = ColoringSpace & {
  colorId: ColorId;
  /** 1..n, el mismo número que lleva su color en la paleta. */
  key: number;
};

export type ColoringRound = {
  picture: ColoringPicture;
  /** La paleta de esta ronda, en el orden en que se enseña. */
  palette: ColorId[];
  tasks: ColoringTask[];
};

/**
 * Reparte los colores de una lámina.
 *
 * Cada zona elige al azar entre sus colores de verdad (`colors`), y entre
 * ellos prefiere uno que todavía no lleve ninguna otra zona: así el dibujo
 * sale variado y dos zonas vecinas casi nunca coinciden sin tener que
 * escribir quién toca a quién. Si todos sus colores ya están usados, evita al
 * menos el de la zona anterior; y si ni eso puede —el tallo y la hoja de la
 * flor no pueden ser más que verdes—, repite, porque la realidad manda más que
 * la variedad.
 *
 * La paleta son los colores usados, completados hasta `paletteSize` con otros
 * que no pinta nadie y revueltos. El número de cada zona es el de su color en
 * esa paleta, así que dos zonas del mismo color llevan el mismo número.
 */
export function buildColoringRound(
  picture: ColoringPicture,
  level: ColoringLevel,
): ColoringRound {
  const { paletteSize } = COLORING_LEVELS[level];

  const used = new Set<ColorId>();
  let previous: ColorId | null = null;
  const chosen = picture.regions.map((region) => {
    const fresh = region.colors.filter((colorId) => !used.has(colorId));
    const notPrevious = region.colors.filter((colorId) => colorId !== previous);
    const pool =
      fresh.length > 0 ? fresh : notPrevious.length > 0 ? notPrevious : region.colors;
    const colorId = pool[Math.floor(Math.random() * pool.length)];
    used.add(colorId);
    previous = colorId;
    return colorId;
  });

  const spare = shuffleColoringItems(
    (Object.keys(COLORING_COLORS) as ColorId[]).filter((colorId) => !used.has(colorId)),
  );
  const palette = shuffleColoringItems([
    ...used,
    ...spare.slice(0, Math.max(0, paletteSize - used.size)),
  ]);

  const tasks = coloringSpaces(picture).map((space) => {
    const colorId = chosen[space.regionIndex];
    return { ...space, colorId, key: palette.indexOf(colorId) + 1 };
  });

  return { picture, palette, tasks };
}

/** Las láminas de una sesión, al azar y sin repetir dentro de la sesión. */
export function buildColoringSession(level: ColoringLevel): ColoringRound[] {
  const available = shuffleColoringItems(picturesForLevel(level));
  return available
    .slice(0, COLORING_PICTURES_PER_SESSION)
    .map((picture) => buildColoringRound(picture, level));
}

/**
 * Cuánto puede fallar el dedo al empezar un trazo, en el lienzo de 100. Hay
 * espacios de tres unidades de ancho —diez píxeles en un teléfono—, y tocar la
 * línea o el de al lado no puede contar como elegir mal el color.
 */
export const COLORING_TOUCH_SLACK = 3;

/**
 * El espacio que se quiso tocar: el sin terminar que lleva el color elegido y
 * tiene algún punto a menos de `COLORING_TOUCH_SLACK`. `null` si no hay ninguno.
 */
export function coloringSpaceNear(
  point: ColoringPoint,
  samples: readonly (readonly ColoringPoint[])[],
  wanted: (index: number) => boolean,
): number | null {
  let best: number | null = null;
  let nearest = COLORING_TOUCH_SLACK;
  samples.forEach((space, index) => {
    if (!wanted(index)) return;
    for (const sample of space) {
      const distance = Math.hypot(sample.x - point.x, sample.y - point.y);
      if (distance <= nearest) {
        nearest = distance;
        best = index;
      }
    }
  });
  return best;
}

/**
 * Cuántas de las decisiones —zona y color, contadas una vez cada una por
 * `coloringAttemptKey`— dieron en la zona correcta. Sin ninguna aún es 100: la
 * sesión empieza perfecta y se estropea sola, igual que en Parejas.
 */
export function coloringAccuracy(attempts: number, painted: number): number {
  if (attempts === 0) return 100;
  return Math.round((painted / attempts) * 100);
}

/**
 * La valoración de la sesión, de cero a tres estrellas, por la precisión.
 *
 * Sin terminar vale cero: abandonar no abre nada. Terminada, una estrella es
 * haberla acabado; dos, acertar al menos dos de cada tres toques; tres, más de
 * ocho de cada diez. El listón está algo más alto que en Parejas porque aquí
 * no hay azar: la zona que toca está dicha o numerada, y fallar es haber
 * elegido mal el color, no haber tenido mala suerte.
 */
export function coloringSessionStars(
  accuracy: number,
  completed: boolean,
): Stars {
  if (!completed) return 0;
  if (accuracy >= 85) return 3;
  if (accuracy >= 66) return 2;
  return 1;
}

/**
 * Pausa tras terminar una zona, para verla acabada antes de seguir.
 *
 * Se llamaba `COLORING_FILL_MS` cuando era el tiempo de enseñar el relleno que
 * ponía el juego. Ya no hay relleno: lo que se mira en esa pausa es lo que
 * pintó la mano.
 */
export const COLORING_DONE_MS = 420;

/**
 * El tope de fichas de la paleta. Con seis, las fichas de 48 px de un teléfono
 * de 375 caben en una sola fila; con más, la última bajaría sola a otra fila
 * y el tablero saltaría. Como cada zona pone a lo sumo un color, una lámina
 * no puede tener más zonas que esto, y `validate:content` lo comprueba.
 */
export const COLORING_MAX_SWATCHES = 6;

export type { Difficulty };
