import type { Stars } from "./difficulty";
import { shuffle } from "./gameEngine";
import type { Language } from "./language";
import { getWordLetters, WORD_ALPHABET } from "./letters";

export const WORD_SCRAMBLE_WORDS_PER_SESSION = 10;
export const WORD_SCRAMBLE_MAX_LEVEL = 5;

export type WordScrambleLevel = 1 | 2 | 3 | 4 | 5;

/** Largo de las palabras del banco: 3-4, 5-6 y 7-8 letras. */
export type WordTier = 1 | 2 | 3;

/**
 * Qué es cada escalón. Se elige en la introducción y queda fijo toda la
 * partida, como en Trazos, Parejas y Colorear.
 *
 * Del 1 al 3 son los tres niveles que el juego tenía antes de la escala de
 * cinco, con las mismas palabras: quien llegó al 3 lo encuentra abierto y
 * con lo mismo que jugaba, así que no pierde nada al cambiar de modelo. El 4
 * y el 5 crecen cambiando de mecánica, no de largo —no hay palabras de nueve
 * letras que quepan en un móvil—: entre las fichas aparecen letras que no son
 * de la palabra, y en el 5 además desaparece el dibujo y queda solo la pista,
 * que hay que leer o escuchar.
 */
export const WORD_SCRAMBLE_LEVELS: Record<
  WordScrambleLevel,
  { tier: WordTier; extraLetters: number; showPicture: boolean }
> = {
  1: { tier: 1, extraLetters: 0, showPicture: true },
  2: { tier: 2, extraLetters: 0, showPicture: true },
  3: { tier: 3, extraLetters: 0, showPicture: true },
  4: { tier: 3, extraLetters: 2, showPicture: true },
  5: { tier: 3, extraLetters: 3, showPicture: false },
};

export function clampScrambleLevel(level: number): WordScrambleLevel {
  const rounded = Math.round(level);
  if (!(rounded >= 1)) return 1;
  if (rounded >= WORD_SCRAMBLE_MAX_LEVEL) return WORD_SCRAMBLE_MAX_LEVEL;
  return rounded as WordScrambleLevel;
}

/**
 * Cuántas palabras recuerda el juego entre partidas para no repetirlas: dos
 * partidas. Con menos, las palabras de la partida en curso echarían de la lista
 * a las de la anterior antes de terminar. Cada nivel del banco tiene al menos
 * estas más una partida entera, así que quien se queda en un nivel juega diez
 * palabras que no vio en las dos anteriores (`validate:content` lo comprueba).
 */
export const WORD_SCRAMBLE_RECENT_LIMIT = 20;

export type ScrambleWord = {
  id: string;
  /** Palabra objetivo en mayúsculas y con su ortografía real, en NFC. */
  word: string;
  emoji: string;
  clue: string;
  tier: WordTier;
};

export type LetterTile = {
  /** Único por ficha: la misma letra puede repetirse en una palabra. */
  id: string;
  letter: string;
};

/** Alfabeto admitido por idioma, con la ortografía real del español. */
export const WORD_SCRAMBLE_ALPHABET: Record<Language, RegExp> = WORD_ALPHABET;

/**
 * Separa la palabra en letras para las fichas. La implementación es compartida
 * (`letters.ts`) porque el manejo de Unicode no es propio de este juego: NFC,
 * nunca eliminación de diacríticos, y `Ñ`, `Ü` y las vocales acentuadas como
 * una única ficha cada una.
 */
export { getWordLetters };

export type WordScrambleStats = {
  solvedWords: number;
  perfectWords: number;
  mistakes: number;
  /** 0 a 1: toques correctos sobre el total de toques. */
  accuracy: number;
};

/**
 * Banco de palabras por idioma. No es una traducción: cada idioma tiene sus
 * propias palabras, elegidas para que sean cortas, concretas e ilustrables.
 *
 * Reglas del banco:
 * - `tier` 1: 3 y 4 letras · 2: 5 y 6 letras · 3: 7 y 8 letras. Es el largo
 *   de la palabra, no el escalón: los escalones 3, 4 y 5 usan las del 3.
 *   La longitud se cuenta en letras, no en bytes: "PINGÜINO" mide 8.
 * - Ortografía real: el español se escribe con `Á É Í Ó Ú Ñ Ü` cuando toca.
 *   Es una app educativa, así que nunca se simplifica una palabra para
 *   evitar un carácter (`ÁRBOL`, no `ARBOL`). Las palabras van en NFC.
 * - Sin palabras ambiguas: cada emoji debe sugerir una sola palabra posible.
 * - Al menos `WORD_SCRAMBLE_WORDS_PER_SESSION + WORD_SCRAMBLE_RECENT_LIMIT`
 *   palabras por largo e idioma, para que no se repitan entre partidas.
 */
const WORD_BANK: Record<Language, ScrambleWord[]> = {
  en: [
    { id: "en-sun", word: "SUN", emoji: "☀️", clue: "The closest star to Earth.", tier: 1 },
    { id: "en-cat", word: "CAT", emoji: "🐱", clue: "It ignores you until dinner time.", tier: 1 },
    { id: "en-dog", word: "DOG", emoji: "🐶", clue: "Known as a person's best friend.", tier: 1 },
    { id: "en-star", word: "STAR", emoji: "⭐", clue: "A celebrity, or a distant sun.", tier: 1 },
    { id: "en-fish", word: "FISH", emoji: "🐟", clue: "Famous for a short memory it does not really have.", tier: 1 },
    { id: "en-tree", word: "TREE", emoji: "🌳", clue: "Its rings give away its age.", tier: 1 },
    { id: "en-moon", word: "MOON", emoji: "🌙", clue: "Twelve people have walked on it.", tier: 1 },
    { id: "en-cake", word: "CAKE", emoji: "🎂", clue: "When something is easy, it is a piece of this.", tier: 1 },
    { id: "en-frog", word: "FROG", emoji: "🐸", clue: "Its legs appear on French menus.", tier: 1 },
    { id: "en-milk", word: "MILK", emoji: "🥛", clue: "Some people pour it before the cereal.", tier: 1 },
    { id: "en-bee", word: "BEE", emoji: "🐝", clue: "Without it there would be no honey.", tier: 1 },
    { id: "en-taxi", word: "TAXI", emoji: "🚕", clue: "You raise your arm and hope it stops.", tier: 1 },
    { id: "en-jazz", word: "JAZZ", emoji: "🎷", clue: "Born in New Orleans and full of improvisation.", tier: 1 },
    { id: "en-hat", word: "HAT", emoji: "🎩", clue: "You take it off to show respect.", tier: 1 },
    { id: "en-bus", word: "BUS", emoji: "🚌", clue: "You wait for one and two arrive.", tier: 1 },
    { id: "en-car", word: "CAR", emoji: "🚗", clue: "It spends most of its life parked.", tier: 1 },
    { id: "en-egg", word: "EGG", emoji: "🥚", clue: "You break it before you use it.", tier: 1 },
    { id: "en-key", word: "KEY", emoji: "🔑", clue: "It always hides at the bottom of the bag.", tier: 1 },
    { id: "en-bed", word: "BED", emoji: "🛏️", clue: "The hardest place to leave on a Monday.", tier: 1 },
    { id: "en-owl", word: "OWL", emoji: "🦉", clue: "A symbol of wisdom, and of late nights.", tier: 1 },
    { id: "en-ant", word: "ANT", emoji: "🐜", clue: "It lifts many times its own weight.", tier: 1 },
    { id: "en-book", word: "BOOK", emoji: "📖", clue: "You should not judge one by its cover.", tier: 1 },
    { id: "en-ring", word: "RING", emoji: "💍", clue: "It often comes with a big question.", tier: 1 },
    { id: "en-rice", word: "RICE", emoji: "🍚", clue: "Sushi would fall apart without it.", tier: 1 },
    { id: "en-boat", word: "BOAT", emoji: "⛵", clue: "It has a bow, a stern and an anchor.", tier: 1 },
    { id: "en-bear", word: "BEAR", emoji: "🐻", clue: "On Wall Street, the opposite of a bull.", tier: 1 },
    { id: "en-lion", word: "LION", emoji: "🦁", clue: "Its roar carries for miles across the savanna.", tier: 1 },
    { id: "en-sock", word: "SOCK", emoji: "🧦", clue: "The dryer always seems to keep one.", tier: 1 },
    { id: "en-drum", word: "DRUM", emoji: "🥁", clue: "Your neighbors know when you practice it.", tier: 1 },
    { id: "en-mail", word: "MAIL", emoji: "📬", clue: "It used to be letters; now it is mostly ads.", tier: 1 },
    { id: "en-corn", word: "CORN", emoji: "🌽", clue: "Eaten on the cob at summer cookouts.", tier: 1 },
    { id: "en-snow", word: "SNOW", emoji: "❄️", clue: "Beautiful until you have to shovel it.", tier: 1 },
    { id: "en-house", word: "HOUSE", emoji: "🏠", clue: "The biggest purchase many people ever make.", tier: 2 },
    { id: "en-apple", word: "APPLE", emoji: "🍎", clue: "One a day keeps the doctor away.", tier: 2 },
    { id: "en-tiger", word: "TIGER", emoji: "🐯", clue: "No two have the same stripes.", tier: 2 },
    { id: "en-train", word: "TRAIN", emoji: "🚂", clue: "It stops at every station but never leaves its tracks.", tier: 2 },
    { id: "en-flower", word: "FLOWER", emoji: "🌸", clue: "It says sorry, or I love you, without words.", tier: 2 },
    { id: "en-pencil", word: "PENCIL", emoji: "✏️", clue: "Its mistakes are easy to erase.", tier: 2 },
    { id: "en-rocket", word: "ROCKET", emoji: "🚀", clue: "It leaves when the countdown reaches zero.", tier: 2 },
    { id: "en-guitar", word: "GUITAR", emoji: "🎸", clue: "Six strings and many unfinished lessons.", tier: 2 },
    { id: "en-banana", word: "BANANA", emoji: "🍌", clue: "Its peel is the oldest joke in comedy.", tier: 2 },
    { id: "en-carrot", word: "CARROT", emoji: "🥕", clue: "The gentle alternative to the stick.", tier: 2 },
    { id: "en-zebra", word: "ZEBRA", emoji: "🦓", clue: "Nobody agrees if it is white on black or black on white.", tier: 2 },
    { id: "en-horse", word: "HORSE", emoji: "🐴", clue: "Engines still measure their power against it.", tier: 2 },
    { id: "en-snake", word: "SNAKE", emoji: "🐍", clue: "It changes its whole skin at once.", tier: 2 },
    { id: "en-mouse", word: "MOUSE", emoji: "🐭", clue: "One runs from cats; another sits by your keyboard.", tier: 2 },
    { id: "en-sheep", word: "SHEEP", emoji: "🐑", clue: "You count them when you cannot sleep.", tier: 2 },
    { id: "en-clock", word: "CLOCK", emoji: "🕐", clue: "It has hands but cannot clap.", tier: 2 },
    { id: "en-pizza", word: "PIZZA", emoji: "🍕", clue: "Round, in a square box, cut into triangles.", tier: 2 },
    { id: "en-bread", word: "BREAD", emoji: "🍞", clue: "Flour, water, salt and patience.", tier: 2 },
    { id: "en-grapes", word: "GRAPES", emoji: "🍇", clue: "Leave them in the sun and you get raisins.", tier: 2 },
    { id: "en-lemon", word: "LEMON", emoji: "🍋", clue: "When life gives you one, make a cold drink.", tier: 2 },
    { id: "en-cherry", word: "CHERRY", emoji: "🍒", clue: "The finishing touch on top of a sundae.", tier: 2 },
    { id: "en-turtle", word: "TURTLE", emoji: "🐢", clue: "It carries its home and may outlive you.", tier: 2 },
    { id: "en-coffee", word: "COFFEE", emoji: "☕", clue: "Many mornings do not start without it.", tier: 2 },
    { id: "en-ticket", word: "TICKET", emoji: "🎫", clue: "You look for it just when they ask to see it.", tier: 2 },
    { id: "en-spider", word: "SPIDER", emoji: "🕷️", clue: "It rebuilds its web almost every day.", tier: 2 },
    { id: "en-castle", word: "CASTLE", emoji: "🏰", clue: "Stone walls, a moat and terrible heating.", tier: 2 },
    { id: "en-cloud", word: "CLOUD", emoji: "☁️", clue: "It can hold rain, or your files.", tier: 2 },
    { id: "en-robot", word: "ROBOT", emoji: "🤖", clue: "It may already vacuum your living room.", tier: 2 },
    { id: "en-candle", word: "CANDLE", emoji: "🕯️", clue: "The longer it works, the shorter it gets.", tier: 2 },
    { id: "en-planet", word: "PLANET", emoji: "🪐", clue: "Pluto lost this title in 2006.", tier: 2 },
    { id: "en-rainbow", word: "RAINBOW", emoji: "🌈", clue: "Sun and rain, in seven colors.", tier: 3 },
    { id: "en-penguin", word: "PENGUIN", emoji: "🐧", clue: "Always dressed for a gala, but it never flies there.", tier: 3 },
    { id: "en-dolphin", word: "DOLPHIN", emoji: "🐬", clue: "It sleeps with half its brain awake.", tier: 3 },
    { id: "en-suitcase", word: "SUITCASE", emoji: "🧳", clue: "It never closes on the way back.", tier: 3 },
    { id: "en-giraffe", word: "GIRAFFE", emoji: "🦒", clue: "Its long neck has only seven bones, like yours.", tier: 3 },
    { id: "en-elephant", word: "ELEPHANT", emoji: "🐘", clue: "The one in the room that nobody mentions.", tier: 3 },
    { id: "en-mountain", word: "MOUNTAIN", emoji: "🏔️", clue: "Some people climb it just because it is there.", tier: 3 },
    { id: "en-umbrella", word: "UMBRELLA", emoji: "☂️", clue: "You remember it when the sun is out.", tier: 3 },
    { id: "en-airplane", word: "AIRPLANE", emoji: "✈️", clue: "People fight over its armrests.", tier: 3 },
    { id: "en-sandwich", word: "SANDWICH", emoji: "🥪", clue: "Named after an English earl.", tier: 3 },
    { id: "en-octopus", word: "OCTOPUS", emoji: "🐙", clue: "Three hearts and eight arms.", tier: 3 },
    { id: "en-pumpkin", word: "PUMPKIN", emoji: "🎃", clue: "In the fall it becomes a pie or a lantern.", tier: 3 },
    { id: "en-volcano", word: "VOLCANO", emoji: "🌋", clue: "The islands of Hawaii owe their existence to it.", tier: 3 },
    { id: "en-dinosaur", word: "DINOSAUR", emoji: "🦕", clue: "Its distant relatives now sing in the trees.", tier: 3 },
    { id: "en-kangaroo", word: "KANGAROO", emoji: "🦘", clue: "It finds it very hard to walk backward.", tier: 3 },
    { id: "en-chicken", word: "CHICKEN", emoji: "🐔", clue: "Did it come before the egg?", tier: 3 },
    { id: "en-unicorn", word: "UNICORN", emoji: "🦄", clue: "A mythical animal, or a startup worth a billion.", tier: 3 },
    { id: "en-notebook", word: "NOTEBOOK", emoji: "📓", clue: "Bought for big plans, used for shopping lists.", tier: 3 },
    { id: "en-lobster", word: "LOBSTER", emoji: "🦞", clue: "It turns red when it is cooked.", tier: 3 },
    { id: "en-tractor", word: "TRACTOR", emoji: "🚜", clue: "It turns a field into rows.", tier: 3 },
    { id: "en-bicycle", word: "BICYCLE", emoji: "🚲", clue: "They say you never forget how to ride it.", tier: 3 },
    { id: "en-cupcake", word: "CUPCAKE", emoji: "🧁", clue: "A birthday dessert for one.", tier: 3 },
    { id: "en-popcorn", word: "POPCORN", emoji: "🍿", clue: "Half of it is gone before the movie starts.", tier: 3 },
    { id: "en-broccoli", word: "BROCCOLI", emoji: "🥦", clue: "A green vegetable that some love and others hide.", tier: 3 },
    { id: "en-scissors", word: "SCISSORS", emoji: "✂️", clue: "They beat paper and lose to rock.", tier: 3 },
    { id: "en-hedgehog", word: "HEDGEHOG", emoji: "🦔", clue: "It rolls into a ball when it has had enough.", tier: 3 },
    { id: "en-flamingo", word: "FLAMINGO", emoji: "🦩", clue: "Its pink color comes from what it eats.", tier: 3 },
    { id: "en-peacock", word: "PEACOCK", emoji: "🦚", clue: "It opens its best suit to impress.", tier: 3 },
    { id: "en-squirrel", word: "SQUIRREL", emoji: "🐿️", clue: "It hides food and forgets where.", tier: 3 },
    { id: "en-gorilla", word: "GORILLA", emoji: "🦍", clue: "The largest of the great apes.", tier: 3 },
  ],
  es: [
    { id: "es-sol", word: "SOL", emoji: "☀️", clue: "La estrella más cercana a la Tierra.", tier: 1 },
    { id: "es-pan", word: "PAN", emoji: "🍞", clue: "Harina, agua, sal y paciencia.", tier: 1 },
    { id: "es-oso", word: "OSO", emoji: "🐻", clue: "Duerme casi todo el invierno. Qué envidia.", tier: 1 },
    { id: "es-luna", word: "LUNA", emoji: "🌙", clue: "Doce personas han caminado sobre ella.", tier: 1 },
    { id: "es-taxi", word: "TAXI", emoji: "🚕", clue: "Levantas la mano y esperas que pare.", tier: 1 },
    { id: "es-casa", word: "CASA", emoji: "🏠", clue: "La compra más grande de muchas vidas.", tier: 1 },
    { id: "es-gato", word: "GATO", emoji: "🐱", clue: "Te ignora hasta la hora de comer.", tier: 1 },
    { id: "es-leon", word: "LEÓN", emoji: "🦁", clue: "Su rugido se oye a kilómetros en la sabana.", tier: 1 },
    { id: "es-pina", word: "PIÑA", emoji: "🍍", clue: "En la pizza, divide familias.", tier: 1 },
    { id: "es-cafe", word: "CAFÉ", emoji: "☕", clue: "Muchas mañanas no empiezan sin él.", tier: 1 },
    { id: "es-pez", word: "PEZ", emoji: "🐟", clue: "Tiene fama de mala memoria, y es injusta.", tier: 1 },
    { id: "es-uva", word: "UVA", emoji: "🍇", clue: "En España se comen doce en Nochevieja.", tier: 1 },
    { id: "es-ojo", word: "OJO", emoji: "👁️", clue: "Lo que es carísimo cuesta uno de la cara.", tier: 1 },
    { id: "es-pie", word: "PIE", emoji: "🦶", clue: "Si el día va mal, te levantaste con el izquierdo.", tier: 1 },
    { id: "es-rey", word: "REY", emoji: "🤴", clue: "En ajedrez, si cae, se acaba la partida.", tier: 1 },
    { id: "es-arte", word: "ARTE", emoji: "🎨", clue: "Llena museos y provoca discusiones.", tier: 1 },
    { id: "es-rana", word: "RANA", emoji: "🐸", clue: "Sus ancas aparecen en algunos menús.", tier: 1 },
    { id: "es-cama", word: "CAMA", emoji: "🛏️", clue: "Lo más difícil de dejar un lunes.", tier: 1 },
    { id: "es-nube", word: "NUBE", emoji: "☁️", clue: "Trae lluvia o guarda tus archivos.", tier: 1 },
    { id: "es-loro", word: "LORO", emoji: "🦜", clue: "Repite justo lo que no debía oír.", tier: 1 },
    { id: "es-bota", word: "BOTA", emoji: "👢", clue: "Es la forma de Italia en el mapa.", tier: 1 },
    { id: "es-dado", word: "DADO", emoji: "🎲", clue: "Decide la jugada con sus seis caras.", tier: 1 },
    { id: "es-rosa", word: "ROSA", emoji: "🌹", clue: "La flor de San Valentín, con espinas.", tier: 1 },
    { id: "es-mono", word: "MONO", emoji: "🐵", clue: "Un pariente nuestro con mejor equilibrio.", tier: 1 },
    { id: "es-coco", word: "COCO", emoji: "🥥", clue: "Duro por fuera y con agua por dentro.", tier: 1 },
    { id: "es-tren", word: "TREN", emoji: "🚂", clue: "Para en cada estación y nunca deja la vía.", tier: 1 },
    { id: "es-yoga", word: "YOGA", emoji: "🧘", clue: "Respirar, estirarse y no mirar el reloj.", tier: 1 },
    { id: "es-miel", word: "MIEL", emoji: "🍯", clue: "Puede durar siglos sin echarse a perder.", tier: 1 },
    { id: "es-buho", word: "BÚHO", emoji: "🦉", clue: "Símbolo de sabiduría y de trasnochar.", tier: 1 },
    { id: "es-sopa", word: "SOPA", emoji: "🍲", clue: "Mafalda no la soportaba.", tier: 1 },
    { id: "es-perro", word: "PERRO", emoji: "🐶", clue: "Dicen que es el mejor amigo de las personas.", tier: 2 },
    { id: "es-libro", word: "LIBRO", emoji: "📚", clue: "No deberías juzgarlo por su portada.", tier: 2 },
    { id: "es-reloj", word: "RELOJ", emoji: "⌚", clue: "Tiene manecillas, pero no manos.", tier: 2 },
    { id: "es-queso", word: "QUESO", emoji: "🧀", clue: "El suizo lleva agujeros.", tier: 2 },
    { id: "es-fresa", word: "FRESA", emoji: "🍓", clue: "Lleva las semillas por fuera.", tier: 2 },
    { id: "es-boleto", word: "BOLETO", emoji: "🎫", clue: "Lo buscas justo cuando te lo piden.", tier: 2 },
    { id: "es-zapato", word: "ZAPATO", emoji: "👟", clue: "Solo tú sabes dónde te aprieta.", tier: 2 },
    { id: "es-arbol", word: "ÁRBOL", emoji: "🌳", clue: "Sus anillos delatan su edad.", tier: 2 },
    { id: "es-arana", word: "ARAÑA", emoji: "🕷️", clue: "Rehace su tela casi cada día.", tier: 2 },
    { id: "es-sandia", word: "SANDÍA", emoji: "🍉", clue: "Casi toda es agua, y sabe a verano.", tier: 2 },
    { id: "es-cerdo", word: "CERDO", emoji: "🐷", clue: "En la cocina dicen que de él se aprovecha todo.", tier: 2 },
    { id: "es-oveja", word: "OVEJA", emoji: "🐑", clue: "La cuentas una y otra vez cuando no puedes dormir.", tier: 2 },
    { id: "es-tigre", word: "TIGRE", emoji: "🐯", clue: "No hay dos con las mismas rayas.", tier: 2 },
    { id: "es-cebra", word: "CEBRA", emoji: "🦓", clue: "Nadie sabe si es blanca con rayas negras o al revés.", tier: 2 },
    { id: "es-raton", word: "RATÓN", emoji: "🐭", clue: "Uno huye del gato y otro vive junto al teclado.", tier: 2 },
    { id: "es-camion", word: "CAMIÓN", emoji: "🚚", clue: "Casi todo lo que compras viajó en él.", tier: 2 },
    { id: "es-barco", word: "BARCO", emoji: "🚢", clue: "Tiene proa, popa y ancla.", tier: 2 },
    { id: "es-avion", word: "AVIÓN", emoji: "✈️", clue: "En él se pelea por el apoyabrazos.", tier: 2 },
    { id: "es-llave", word: "LLAVE", emoji: "🔑", clue: "Siempre está en el fondo del bolso.", tier: 2 },
    { id: "es-maleta", word: "MALETA", emoji: "🧳", clue: "Nunca cierra a la vuelta del viaje.", tier: 2 },
    { id: "es-limon", word: "LIMÓN", emoji: "🍋", clue: "Si la vida te lo da, prepara una bebida fría.", tier: 2 },
    { id: "es-cereza", word: "CEREZA", emoji: "🍒", clue: "El toque final encima del pastel.", tier: 2 },
    { id: "es-huevo", word: "HUEVO", emoji: "🥚", clue: "Se rompe antes de usarlo.", tier: 2 },
    { id: "es-tambor", word: "TAMBOR", emoji: "🥁", clue: "Tus vecinos saben cuándo lo practicas.", tier: 2 },
    { id: "es-cohete", word: "COHETE", emoji: "🚀", clue: "Despega cuando la cuenta llega a cero.", tier: 2 },
    { id: "es-robot", word: "ROBOT", emoji: "🤖", clue: "Quizá ya aspira tu sala.", tier: 2 },
    { id: "es-nieve", word: "NIEVE", emoji: "❄️", clue: "Preciosa hasta que hay que palearla.", tier: 2 },
    { id: "es-pizza", word: "PIZZA", emoji: "🍕", clue: "Redonda, en caja cuadrada y cortada en triángulos.", tier: 2 },
    { id: "es-dragon", word: "DRAGÓN", emoji: "🐉", clue: "Un animal mítico del horóscopo chino.", tier: 2 },
    { id: "es-regalo", word: "REGALO", emoji: "🎁", clue: "Lo envuelves con prisa en el último momento.", tier: 2 },
    { id: "es-delfin", word: "DELFÍN", emoji: "🐬", clue: "Duerme con medio cerebro despierto.", tier: 2 },
    { id: "es-pulpo", word: "PULPO", emoji: "🐙", clue: "Tres corazones y ocho brazos.", tier: 2 },
    { id: "es-volcan", word: "VOLCÁN", emoji: "🌋", clue: "Muchas islas nacieron de él.", tier: 2 },
    { id: "es-gorila", word: "GORILA", emoji: "🦍", clue: "El mayor de los grandes simios.", tier: 2 },
    { id: "es-helado", word: "HELADO", emoji: "🍦", clue: "En verano es una carrera contra el calor.", tier: 2 },
    { id: "es-manzana", word: "MANZANA", emoji: "🍎", clue: "Una al día, dice el refrán, y adiós al médico.", tier: 3 },
    { id: "es-caballo", word: "CABALLO", emoji: "🐴", clue: "Los motores aún se miden con su fuerza.", tier: 3 },
    { id: "es-tortuga", word: "TORTUGA", emoji: "🐢", clue: "Lleva la casa a cuestas y puede vivir más que tú.", tier: 3 },
    { id: "es-montana", word: "MONTAÑA", emoji: "🏔️", clue: "Hay quien la sube solo porque está ahí.", tier: 3 },
    { id: "es-corazon", word: "CORAZÓN", emoji: "❤️", clue: "Late unas cien mil veces al día.", tier: 3 },
    { id: "es-autobus", word: "AUTOBÚS", emoji: "🚌", clue: "Esperas uno y llegan dos.", tier: 3 },
    { id: "es-estrella", word: "ESTRELLA", emoji: "⭐", clue: "Una celebridad, o un sol lejano.", tier: 3 },
    { id: "es-elefante", word: "ELEFANTE", emoji: "🐘", clue: "El que está en la habitación y nadie menciona.", tier: 3 },
    { id: "es-mariposa", word: "MARIPOSA", emoji: "🦋", clue: "Hay quien la siente en el estómago al enamorarse.", tier: 3 },
    { id: "es-pinguino", word: "PINGÜINO", emoji: "🐧", clue: "Siempre va de gala, pero no vuela.", tier: 3 },
    { id: "es-gallina", word: "GALLINA", emoji: "🐔", clue: "¿Fue antes que el huevo?", tier: 3 },
    { id: "es-platano", word: "PLÁTANO", emoji: "🍌", clue: "Su cáscara es el chiste más viejo del cine.", tier: 3 },
    { id: "es-castillo", word: "CASTILLO", emoji: "🏰", clue: "Muros de piedra, foso y pésima calefacción.", tier: 3 },
    { id: "es-cangrejo", word: "CANGREJO", emoji: "🦀", clue: "Para avanzar, camina de lado.", tier: 3 },
    { id: "es-calabaza", word: "CALABAZA", emoji: "🎃", clue: "En otoño acaba en sopa o en linterna.", tier: 3 },
    { id: "es-canguro", word: "CANGURO", emoji: "🦘", clue: "Le cuesta mucho caminar hacia atrás.", tier: 3 },
    { id: "es-tractor", word: "TRACTOR", emoji: "🚜", clue: "Convierte un campo en surcos.", tier: 3 },
    { id: "es-paraguas", word: "PARAGUAS", emoji: "☂️", clue: "Te acuerdas de él cuando hace sol.", tier: 3 },
    { id: "es-guitarra", word: "GUITARRA", emoji: "🎸", clue: "Seis cuerdas y muchas clases sin terminar.", tier: 3 },
    { id: "es-arcoiris", word: "ARCOÍRIS", emoji: "🌈", clue: "Sol y lluvia, en siete colores.", tier: 3 },
    { id: "es-camello", word: "CAMELLO", emoji: "🐫", clue: "En sus jorobas guarda grasa, no agua.", tier: 3 },
    { id: "es-tiburon", word: "TIBURÓN", emoji: "🦈", clue: "Una película de 1975 le dio mala fama.", tier: 3 },
    { id: "es-ballena", word: "BALLENA", emoji: "🐋", clue: "La azul es el animal más grande que ha existido.", tier: 3 },
    { id: "es-hormiga", word: "HORMIGA", emoji: "🐜", clue: "Levanta muchas veces su propio peso.", tier: 3 },
    { id: "es-caracol", word: "CARACOL", emoji: "🐌", clue: "El más lento del jardín, con casa propia.", tier: 3 },
    { id: "es-telefono", word: "TELÉFONO", emoji: "📱", clue: "Muchos lo miran nada más despertar.", tier: 3 },
    { id: "es-campana", word: "CAMPANA", emoji: "🔔", clue: "Da las doce en la plaza.", tier: 3 },
    { id: "es-cebolla", word: "CEBOLLA", emoji: "🧅", clue: "Te hace llorar sin romperte el corazón.", tier: 3 },
    { id: "es-ardilla", word: "ARDILLA", emoji: "🐿️", clue: "Esconde comida y olvida dónde.", tier: 3 },
    { id: "es-lagarto", word: "LAGARTO", emoji: "🦎", clue: "Reptil que se pasa el día al sol.", tier: 3 },
  ],
};

export function getWordBank(language: Language): ScrambleWord[] {
  return WORD_BANK[language];
}

/**
 * Elige la siguiente palabra del idioma actual, prefiriendo el largo pedido
 * (`tier`) y cayendo al más cercano cuando ya no quedan palabras sin usar.
 * `usedIds` acumula las palabras ya jugadas, así que ninguna se repite dentro
 * de una misma partida. Sigue el mismo criterio de selección que usa
 * `pickNextQuestion` en el motor de lecciones, aplicado a palabras.
 *
 * `recentIds` son las de partidas anteriores, de la más antigua a la más
 * reciente. Pesan menos que el largo: dentro de él se prefiere una que no
 * salió hace poco y, si ya salieron todas, la que lleva más tiempo sin salir.
 * Cambiar de largo para no repetir cambiaría la dificultad del escalón que se
 * eligió.
 */
export function pickNextWord(
  language: Language,
  tier: WordTier,
  usedIds: string[],
  recentIds: string[] = [],
): ScrambleWord | null {
  const available = WORD_BANK[language].filter(
    (candidate) => !usedIds.includes(candidate.id),
  );
  if (available.length === 0) return null;

  const sorted = [...available].sort(
    (a, b) => Math.abs(a.tier - tier) - Math.abs(b.tier - tier),
  );
  const bestDistance = Math.abs(sorted[0].tier - tier);
  const candidates = sorted.filter(
    (candidate) => Math.abs(candidate.tier - tier) === bestDistance,
  );

  const fresh = candidates.filter(
    (candidate) => !recentIds.includes(candidate.id),
  );
  if (fresh.length > 0) {
    return fresh[Math.floor(Math.random() * fresh.length)];
  }
  return candidates.reduce((oldest, candidate) =>
    recentIds.indexOf(candidate.id) < recentIds.indexOf(oldest.id)
      ? candidate
      : oldest,
  );
}

/**
 * Apunta una palabra recién jugada al final de las recientes y olvida las más
 * antiguas por encima de `WORD_SCRAMBLE_RECENT_LIMIT`.
 */
export function rememberScrambleWord(
  recentIds: string[],
  id: string,
): string[] {
  return [...recentIds.filter((recent) => recent !== id), id].slice(
    -WORD_SCRAMBLE_RECENT_LIMIT,
  );
}

/**
 * Letras de las que salen las que sobran en los escalones 4 y 5. Sin tildes ni
 * `Ñ` ni `Ü`: una ficha así destacaría entre las demás y se descartaría a
 * simple vista, sin pensar en la palabra.
 */
const EXTRA_LETTERS: Record<Language, string[]> = {
  en: getWordLetters("ABCDEFGHIJKLMNOPQRSTUVWXYZ"),
  es: getWordLetters("ABCDEFGHIJLMNOPQRSTUVYZ"),
};

/**
 * Desordena las letras de la palabra. Cada ficha guarda su posición original
 * en el id para que las letras repetidas sigan siendo fichas distintas.
 *
 * `extraLetters` añade fichas que no son de la palabra (escalones 4 y 5).
 * Nunca repiten una letra que la palabra ya tiene: si lo hicieran, tocar la
 * que sobra contaría como acierto y la ficha de verdad se quedaría sin usar,
 * así que lo que se pide —distinguir qué letras forman la palabra— dejaría de
 * pedirse. Tocar una de las que sobran es un error, como cualquier letra que
 * no toca, y la palabra se termina sin usarlas.
 */
export function createLetterTiles(
  word: string,
  extraLetters = 0,
  language: Language = "en",
): LetterTile[] {
  const letters = getWordLetters(word);
  const solution = letters.join("");
  const extras = shuffle(
    EXTRA_LETTERS[language].filter((letter) => !letters.includes(letter)),
  )
    .slice(0, extraLetters)
    .map((letter, index) => ({ id: `extra-${index}-${letter}`, letter }));
  const tiles = [
    ...letters.map((letter, index) => ({
      id: `${index}-${letter}`,
      letter,
    })),
    ...extras,
  ];

  // Evita entregar la palabra ya resuelta, también con las que sobran
  // intercaladas; se rinde si todas las letras son iguales.
  const readsSolution = (order: LetterTile[]) =>
    order
      .filter((tile) => !tile.id.startsWith("extra-"))
      .map((tile) => tile.letter)
      .join("") === solution;
  let shuffled = shuffle(tiles);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    if (!readsSolution(shuffled)) break;
    shuffled = shuffle(tiles);
  }
  return shuffled;
}

/**
 * La valoración de una partida terminada, de 0 a 3, por la precisión de los
 * toques (0 a 1). Dos estrellas abren el escalón siguiente.
 *
 * Una palabra de siete letras con un error es un 0,875, así que el 0,9 de las
 * tres estrellas deja unos siete errores en toda la partida: se puede fallar
 * y seguir siendo una partida excelente. Las letras que sobran en el 4 y el 5
 * no cambian la cuenta: tocar una es un error más, que es lo que deben ser.
 * Abandonar no llega a valorarse.
 */
export function scrambleSessionStars(accuracy: number): Stars {
  if (accuracy >= 0.9) return 3;
  if (accuracy >= 0.75) return 2;
  return 1;
}

export function computeWordScrambleStats(
  solvedWords: number,
  perfectWords: number,
  correctTaps: number,
  mistakes: number,
): WordScrambleStats {
  const totalTaps = correctTaps + mistakes;
  return {
    solvedWords,
    perfectWords,
    mistakes,
    accuracy: totalTaps === 0 ? 1 : correctTaps / totalTaps,
  };
}
