export type CategoryId = "lugares" | "numeros" | "colores";

export type QuestionOption = {
  id: string;
  /**
   * El nombre que se lee debajo del dibujo.
   *
   * Es opcional, y no por comodidad: **una opción no puede llevar escrita la
   * respuesta**. En Tonos, un "Turquesa" bajo el turquesa convierte "¿cuál es
   * turquesa?" en una lectura de palabras, así que la etiqueta se omite y el
   * color es toda la opción.
   *
   * Donde el nombre **no** es la respuesta sí se escribe, porque entonces
   * enseña vocabulario: "Desierto" bajo el dibujo cuando lo que se pregunta es
   * qué paisaje domina en el Sahara.
   *
   * Cuando la opción no trae `imageSrc`, la etiqueta es lo único que hay que
   * pintar —una cifra o el nombre de un país— y entonces es
   * obligatoria. `validate:content` lo comprueba.
   */
  label?: string;
  /**
   * Dibujo propio, servido desde `public/art/`. El emoji no sirve aquí: cada
   * sistema dibuja los suyos, así que una lección de tonos no puede dejar el
   * color en manos de la fuente del teléfono, y ningún emoji dice "selva".
   */
  imageSrc?: string;
  alt: string;
};

export type Question = {
  id: string;
  category: CategoryId;
  level: 1 | 2 | 3;
  instruction: string;
  instructionShort?: string;
  answerId: string;
  options: QuestionOption[];
  hint?: string;
};

/**
 * El nivel mide lo que hay que saber o calcular, no solo cuántas opciones se
 * descartan: tres opciones en el 1 y cuatro en el 2 y el 3. Nunca dos, porque
 * se dan dos intentos y acertar estaría garantizado.
 *
 * Los ids de categoría (`lugares`, `numeros`, `colores`) son los de siempre
 * aunque las lecciones se llamen Viajes, Cálculo mental y Tonos: con ellos está
 * guardado el progreso.
 */

/** Una respuesta escrita. Su inglés va en `englishOptions`. */
const word = (id: string, label: string): QuestionOption => ({ id, label, alt: label });

/** Una cifra, un precio o una hora: se escribe igual en los dos idiomas. */
const figure = (label: string): QuestionOption => ({ id: label, label, alt: label });

/** Un paisaje con su dibujo y su nombre. */
const landscape = (id: string, label: string, alt: string): QuestionOption => ({
  id,
  label,
  imageSrc: `/art/places/${id}.png`,
  alt,
});

/**
 * Un color sin nombre escrito, que sería la respuesta. Es SVG y no una imagen
 * para que el tono que se pregunta sea exactamente el que se ve.
 */
const swatch = (id: string, alt: string): QuestionOption => ({
  id,
  imageSrc: `/art/colors/${id}.svg`,
  alt,
});

export const questions: Question[] = [
  // ─── VIAJES ───
  {
    id: "lugares-sahara",
    category: "lugares",
    level: 1,
    instruction: "¿Qué paisaje domina en el Sahara?",
    answerId: "desierto",
    options: [
      landscape("desierto", "Desierto", "Desierto con cactus"),
      landscape("selva", "Selva", "Selva con árboles espesos"),
      landscape("ciudad", "Ciudad", "Ciudad con edificios"),
    ],
    hint: "Allí casi nunca llueve.",
  },
  {
    id: "lugares-amazonas",
    category: "lugares",
    level: 1,
    instruction: "¿Qué paisaje rodea al río Amazonas?",
    answerId: "selva",
    options: [
      landscape("selva", "Selva", "Selva con árboles espesos"),
      landscape("desierto", "Desierto", "Desierto con cactus"),
      landscape("montana", "Montaña", "Montaña con nieve"),
    ],
    hint: "Es húmedo y muy verde.",
  },
  {
    id: "lugares-alpes",
    category: "lugares",
    level: 1,
    instruction: "Viajas a los Alpes. ¿Qué paisaje te espera?",
    answerId: "montana",
    options: [
      landscape("montana", "Montaña", "Montaña con nieve"),
      landscape("playa", "Playa", "Playa con mar y sombrilla"),
      landscape("desierto", "Desierto", "Desierto con cactus"),
    ],
    hint: "Lleva ropa de abrigo y botas.",
  },
  {
    id: "lugares-surf",
    category: "lugares",
    level: 1,
    instruction: "¿Dónde tomarías una clase de surf?",
    answerId: "playa",
    options: [
      landscape("playa", "Playa", "Playa con mar y sombrilla"),
      landscape("montana", "Montaña", "Montaña con nieve"),
      landscape("ciudad", "Ciudad", "Ciudad con edificios"),
    ],
    hint: "Hacen falta olas.",
  },
  {
    id: "lugares-manhattan",
    category: "lugares",
    level: 1,
    instruction: "¿Qué paisaje verías en Manhattan?",
    answerId: "ciudad",
    options: [
      landscape("ciudad", "Ciudad", "Ciudad con edificios"),
      landscape("selva", "Selva", "Selva con árboles espesos"),
      landscape("desierto", "Desierto", "Desierto con cactus"),
    ],
    hint: "Piensa en rascacielos.",
  },
  {
    id: "lugares-eiffel",
    category: "lugares",
    level: 1,
    instruction: "¿En qué país está la Torre Eiffel?",
    answerId: "francia",
    options: [
      word("francia", "Francia"),
      word("italia", "Italia"),
      word("espana", "España"),
    ],
    hint: "Su capital es París.",
  },
  {
    id: "lugares-guiza",
    category: "lugares",
    level: 1,
    instruction: "¿En qué país están las pirámides de Guiza?",
    answerId: "egipto",
    options: [
      word("egipto", "Egipto"),
      word("grecia", "Grecia"),
      word("peru", "Perú"),
    ],
    hint: "Lo cruza el río Nilo.",
  },
  {
    id: "lugares-japon",
    category: "lugares",
    level: 1,
    instruction: "¿Cuál es la capital de Japón?",
    answerId: "tokio",
    options: [
      word("tokio", "Tokio"),
      word("seul", "Seúl"),
      word("pekin", "Pekín"),
    ],
    hint: "Dio nombre a los Juegos Olímpicos de 2020.",
  },
  {
    id: "lugares-machu-picchu",
    category: "lugares",
    level: 2,
    instruction: "¿En qué país está Machu Picchu?",
    answerId: "peru",
    options: [
      word("peru", "Perú"),
      word("bolivia", "Bolivia"),
      word("ecuador", "Ecuador"),
      word("mexico", "México"),
    ],
    hint: "Su capital es Lima.",
  },
  {
    id: "lugares-coliseo",
    category: "lugares",
    level: 2,
    instruction: "¿En qué ciudad está el Coliseo?",
    answerId: "roma",
    options: [
      word("roma", "Roma"),
      word("atenas", "Atenas"),
      word("florencia", "Florencia"),
      word("estambul", "Estambul"),
    ],
    hint: "La llaman la Ciudad Eterna.",
  },
  {
    id: "lugares-taj-mahal",
    category: "lugares",
    level: 2,
    instruction: "¿En qué país está el Taj Mahal?",
    answerId: "india",
    options: [
      word("india", "India"),
      word("nepal", "Nepal"),
      word("pakistan", "Pakistán"),
      word("iran", "Irán"),
    ],
    hint: "Su capital es Nueva Delhi.",
  },
  {
    id: "lugares-canada",
    category: "lugares",
    level: 2,
    instruction: "¿Cuál es la capital de Canadá?",
    answerId: "ottawa",
    options: [
      word("ottawa", "Ottawa"),
      word("toronto", "Toronto"),
      word("montreal", "Montreal"),
      word("vancouver", "Vancouver"),
    ],
    hint: "No es la ciudad más grande del país.",
  },
  {
    id: "lugares-moneda",
    category: "lugares",
    level: 2,
    instruction: "¿Qué moneda se usa en el Reino Unido?",
    answerId: "libra",
    options: [
      word("libra", "Libra"),
      word("euro", "Euro"),
      word("corona", "Corona"),
      word("franco", "Franco"),
    ],
    hint: "Su símbolo es £.",
  },
  {
    id: "lugares-chichen-itza",
    category: "lugares",
    level: 2,
    instruction: "¿En qué país está Chichén Itzá?",
    answerId: "mexico",
    options: [
      word("mexico", "México"),
      word("guatemala", "Guatemala"),
      word("peru", "Perú"),
      word("honduras", "Honduras"),
    ],
    hint: "Está en la península de Yucatán.",
  },
  {
    id: "lugares-brasil-idioma",
    category: "lugares",
    level: 2,
    instruction: "¿Cuál es el idioma oficial de Brasil?",
    answerId: "portugues",
    options: [
      word("portugues", "Portugués"),
      word("espanol", "Español"),
      word("frances", "Francés"),
      word("italiano", "Italiano"),
    ],
    hint: "También se habla en Lisboa.",
  },
  {
    id: "lugares-londres-rio",
    category: "lugares",
    level: 2,
    instruction: "¿Qué río pasa por Londres?",
    answerId: "tamesis",
    options: [
      word("tamesis", "Támesis"),
      word("sena", "Sena"),
      word("danubio", "Danubio"),
      word("tiber", "Tíber"),
    ],
    hint: "El Big Ben está junto a él.",
  },
  {
    id: "lugares-australia",
    category: "lugares",
    level: 3,
    instruction: "¿Cuál es la capital de Australia?",
    answerId: "canberra",
    options: [
      word("canberra", "Canberra"),
      word("sidney", "Sídney"),
      word("melbourne", "Melbourne"),
      word("perth", "Perth"),
    ],
    hint: "Está entre las dos ciudades más grandes del país.",
  },
  {
    id: "lugares-petra",
    category: "lugares",
    level: 3,
    instruction: "¿En qué país está la antigua ciudad de Petra?",
    answerId: "jordania",
    options: [
      word("jordania", "Jordania"),
      word("egipto", "Egipto"),
      word("turquia", "Turquía"),
      word("marruecos", "Marruecos"),
    ],
    hint: "Su capital es Amán.",
  },
  {
    id: "lugares-angkor",
    category: "lugares",
    level: 3,
    instruction: "¿En qué país está el templo de Angkor Wat?",
    answerId: "camboya",
    options: [
      word("camboya", "Camboya"),
      word("tailandia", "Tailandia"),
      word("vietnam", "Vietnam"),
      word("laos", "Laos"),
    ],
    hint: "El templo aparece en su bandera.",
  },
  {
    id: "lugares-turquia-capital",
    category: "lugares",
    level: 3,
    instruction: "¿Cuál es la capital de Turquía?",
    answerId: "ankara",
    options: [
      word("ankara", "Ankara"),
      word("estambul", "Estambul"),
      word("esmirna", "Esmirna"),
      word("antalya", "Antalya"),
    ],
    hint: "Está en el interior, lejos del mar.",
  },
  {
    id: "lugares-pais-pequeno",
    category: "lugares",
    level: 3,
    instruction: "¿Cuál es el país más pequeño del mundo?",
    answerId: "vaticano",
    options: [
      word("vaticano", "Ciudad del Vaticano"),
      word("monaco", "Mónaco"),
      word("san-marino", "San Marino"),
      word("malta", "Malta"),
    ],
    hint: "Está rodeado por una sola ciudad.",
  },
  {
    id: "lugares-marruecos-capital",
    category: "lugares",
    level: 3,
    instruction: "¿Cuál es la capital de Marruecos?",
    answerId: "rabat",
    options: [
      word("rabat", "Rabat"),
      word("casablanca", "Casablanca"),
      word("marrakech", "Marrakech"),
      word("fez", "Fez"),
    ],
    hint: "Está en la costa atlántica y no es la más poblada.",
  },
  {
    id: "lugares-kilimanjaro",
    category: "lugares",
    level: 3,
    instruction: "¿En qué país está el monte Kilimanjaro?",
    answerId: "tanzania",
    options: [
      word("tanzania", "Tanzania"),
      word("kenia", "Kenia"),
      word("etiopia", "Etiopía"),
      word("uganda", "Uganda"),
    ],
    hint: "También es el país del archipiélago de Zanzíbar.",
  },
  {
    id: "lugares-brasil-capital",
    category: "lugares",
    level: 3,
    instruction: "¿Cuál es la capital de Brasil?",
    answerId: "brasilia",
    options: [
      word("brasilia", "Brasilia"),
      word("rio", "Río de Janeiro"),
      word("sao-paulo", "São Paulo"),
      word("salvador", "Salvador"),
    ],
    hint: "Se inauguró en 1960, lejos de la costa.",
  },
  // ─── CÁLCULO MENTAL ───
  {
    id: "numeros-suma",
    category: "numeros",
    level: 1,
    instruction: "¿Cuánto es 17 + 8?",
    answerId: "25",
    options: [
      figure("25"),
      figure("24"),
      figure("26"),
    ],
    hint: "Llega primero a 20.",
  },
  {
    id: "numeros-mitad",
    category: "numeros",
    level: 1,
    instruction: "¿Cuál es la mitad de 90?",
    answerId: "45",
    options: [
      figure("45"),
      figure("40"),
      figure("50"),
    ],
    hint: "La mitad de 80 es 40.",
  },
  {
    id: "numeros-diez-por-ciento",
    category: "numeros",
    level: 1,
    instruction: "¿Cuánto es el 10% de 250?",
    answerId: "25",
    options: [
      figure("25"),
      figure("20"),
      figure("50"),
    ],
    hint: "Divide entre 10.",
  },
  {
    id: "numeros-cambio",
    category: "numeros",
    level: 1,
    instruction: "Pagas $7 con un billete de $20. ¿Cuánto te devuelven?",
    answerId: "$13",
    options: [
      figure("$13"),
      figure("$12"),
      figure("$17"),
    ],
    hint: "De 7 a 10 van 3.",
  },
  {
    id: "numeros-serie-tres",
    category: "numeros",
    level: 1,
    instruction: "¿Qué número sigue? 3, 6, 9, 12…",
    answerId: "15",
    options: [
      figure("15"),
      figure("14"),
      figure("18"),
    ],
    hint: "Siempre suma lo mismo.",
  },
  {
    id: "numeros-producto",
    category: "numeros",
    level: 1,
    instruction: "¿Cuánto es 6 × 7?",
    answerId: "42",
    options: [
      figure("42"),
      figure("44"),
      figure("48"),
    ],
    hint: "6 × 6 es 36.",
  },
  {
    id: "numeros-minutos",
    category: "numeros",
    level: 1,
    instruction: "¿Cuántos minutos hay en dos horas?",
    answerId: "120",
    options: [
      figure("120"),
      figure("90"),
      figure("200"),
    ],
    hint: "Una hora tiene 60.",
  },
  {
    id: "numeros-cincuenta-por-ciento",
    category: "numeros",
    level: 1,
    instruction: "¿Cuánto es el 50% de 64?",
    answerId: "32",
    options: [
      figure("32"),
      figure("34"),
      figure("36"),
    ],
    hint: "Es lo mismo que la mitad.",
  },
  {
    id: "numeros-quince-por-ciento",
    category: "numeros",
    level: 2,
    instruction: "¿Cuánto es el 15% de 60?",
    answerId: "9",
    options: [
      figure("9"),
      figure("6"),
      figure("12"),
      figure("15"),
    ],
    hint: "Suma el 10% y la mitad del 10%.",
  },
  {
    id: "numeros-propina",
    category: "numeros",
    level: 2,
    instruction: "Una cena cuesta $40. ¿Cuánto es una propina del 20%?",
    answerId: "$8",
    options: [
      figure("$8"),
      figure("$4"),
      figure("$6"),
      figure("$10"),
    ],
    hint: "Calcula el 10% y duplícalo.",
  },
  {
    id: "numeros-serie-doble",
    category: "numeros",
    level: 2,
    instruction: "¿Qué número sigue? 2, 4, 8, 16…",
    answerId: "32",
    options: [
      figure("32"),
      figure("20"),
      figure("24"),
      figure("30"),
    ],
    hint: "Cada número es el doble del anterior.",
  },
  {
    id: "numeros-descuento",
    category: "numeros",
    level: 2,
    instruction: "Una camisa de $50 tiene un 30% de descuento. ¿Cuánto pagas?",
    answerId: "$35",
    options: [
      figure("$35"),
      figure("$15"),
      figure("$20"),
      figure("$30"),
    ],
    hint: "El descuento es de $15.",
  },
  {
    id: "numeros-division",
    category: "numeros",
    level: 2,
    instruction: "¿Cuánto es 144 ÷ 12?",
    answerId: "12",
    options: [
      figure("12"),
      figure("11"),
      figure("14"),
      figure("16"),
    ],
    hint: "12 × 10 es 120.",
  },
  {
    id: "numeros-reunion",
    category: "numeros",
    level: 2,
    instruction: "Una reunión empieza a las 10:45 y dura 50 minutos. ¿A qué hora termina?",
    answerId: "11:35",
    options: [
      figure("11:35"),
      figure("11:15"),
      figure("11:25"),
      figure("11:45"),
    ],
    hint: "Suma una hora y resta 10 minutos.",
  },
  {
    id: "numeros-tres-cuartos",
    category: "numeros",
    level: 2,
    instruction: "¿Cuánto es tres cuartos de 80?",
    answerId: "60",
    options: [
      figure("60"),
      figure("45"),
      figure("50"),
      figure("65"),
    ],
    hint: "Un cuarto es 20.",
  },
  {
    id: "numeros-cuenta",
    category: "numeros",
    level: 2,
    instruction: "Cuatro personas dividen una cuenta de $92. ¿Cuánto paga cada una?",
    answerId: "$23",
    options: [
      figure("$23"),
      figure("$21"),
      figure("$24"),
      figure("$26"),
    ],
    hint: "Divide entre 2 dos veces.",
  },
  {
    id: "numeros-fibonacci",
    category: "numeros",
    level: 3,
    instruction: "¿Qué número sigue? 1, 1, 2, 3, 5, 8…",
    answerId: "13",
    options: [
      figure("13"),
      figure("11"),
      figure("12"),
      figure("16"),
    ],
    hint: "Cada número es la suma de los dos anteriores.",
  },
  {
    id: "numeros-producto-grande",
    category: "numeros",
    level: 3,
    instruction: "¿Cuánto es 25 × 16?",
    answerId: "400",
    options: [
      figure("400"),
      figure("350"),
      figure("425"),
      figure("450"),
    ],
    hint: "Cuatro veces 25 es 100.",
  },
  {
    id: "numeros-subida",
    category: "numeros",
    level: 3,
    instruction: "Un precio sube de $80 a $100. ¿Qué porcentaje subió?",
    answerId: "25%",
    options: [
      figure("25%"),
      figure("15%"),
      figure("20%"),
      figure("30%"),
    ],
    hint: "Compara la subida con el precio inicial.",
  },
  {
    id: "numeros-viaje",
    category: "numeros",
    level: 3,
    instruction: "Conduces 150 millas a 60 millas por hora. ¿Cuántas horas tardas?",
    answerId: "2.5",
    options: [
      figure("2.5"),
      figure("2"),
      figure("3"),
      figure("3.5"),
    ],
    hint: "En dos horas haces 120 millas.",
  },
  {
    id: "numeros-serie-tercio",
    category: "numeros",
    level: 3,
    instruction: "¿Qué número sigue? 81, 27, 9, 3…",
    answerId: "1",
    options: [
      figure("1"),
      figure("0"),
      figure("2"),
      figure("6"),
    ],
    hint: "Cada número es un tercio del anterior.",
  },
  {
    id: "numeros-doce-por-ciento",
    category: "numeros",
    level: 3,
    instruction: "¿Cuánto es el 12% de 350?",
    answerId: "42",
    options: [
      figure("42"),
      figure("36"),
      figure("38"),
      figure("45"),
    ],
    hint: "Suma el 10% y el 2%.",
  },
  {
    id: "numeros-cafes",
    category: "numeros",
    level: 3,
    instruction: "Tres cafés y un jugo cuestan $17. El jugo cuesta $5. ¿Cuánto cuesta cada café?",
    answerId: "$4",
    options: [
      figure("$4"),
      figure("$3"),
      figure("$5"),
      figure("$6"),
    ],
    hint: "Quita primero el jugo.",
  },
  {
    id: "numeros-raiz",
    category: "numeros",
    level: 3,
    instruction: "¿Cuál es la raíz cuadrada de 196?",
    answerId: "14",
    options: [
      figure("14"),
      figure("11"),
      figure("13"),
      figure("16"),
    ],
    hint: "Está entre 10 y 15, y es par.",
  },
  // ─── TONOS ───
  {
    id: "colores-turquesa",
    category: "colores",
    level: 1,
    instruction: "¿Cuál es turquesa?",
    answerId: "tono-turquesa",
    options: [
      swatch("tono-turquesa", "Turquesa"),
      swatch("tono-mostaza", "Mostaza"),
      swatch("tono-vino", "Vino"),
    ],
    hint: "Está entre el azul y el verde.",
  },
  {
    id: "colores-lavanda",
    category: "colores",
    level: 1,
    instruction: "¿Cuál es lavanda?",
    answerId: "tono-lavanda",
    options: [
      swatch("tono-lavanda", "Lavanda"),
      swatch("tono-coral", "Coral"),
      swatch("tono-oliva", "Verde oliva"),
    ],
    hint: "Es un morado muy claro.",
  },
  {
    id: "colores-mostaza",
    category: "colores",
    level: 1,
    instruction: "¿Cuál es mostaza?",
    answerId: "tono-mostaza",
    options: [
      swatch("tono-mostaza", "Mostaza"),
      swatch("tono-marino", "Azul marino"),
      swatch("tono-menta", "Verde menta"),
    ],
    hint: "Es un amarillo apagado.",
  },
  {
    id: "colores-marino",
    category: "colores",
    level: 1,
    instruction: "¿Cuál es azul marino?",
    answerId: "tono-marino",
    options: [
      swatch("tono-marino", "Azul marino"),
      swatch("tono-celeste", "Celeste"),
      swatch("tono-terracota", "Terracota"),
    ],
    hint: "Es casi negro.",
  },
  {
    id: "colores-coral",
    category: "colores",
    level: 1,
    instruction: "¿Cuál es coral?",
    answerId: "tono-coral",
    options: [
      swatch("tono-coral", "Coral"),
      swatch("tono-turquesa", "Turquesa"),
      swatch("tono-lavanda", "Lavanda"),
    ],
    hint: "Está entre el rosado y el naranja.",
  },
  {
    id: "colores-beige",
    category: "colores",
    level: 1,
    instruction: "¿Cuál es beige?",
    answerId: "tono-beige",
    options: [
      swatch("tono-beige", "Beige"),
      swatch("tono-vino", "Vino"),
      swatch("tono-esmeralda", "Verde esmeralda"),
    ],
    hint: "Es un café muy claro.",
  },
  {
    id: "colores-fucsia",
    category: "colores",
    level: 1,
    instruction: "¿Cuál es fucsia?",
    answerId: "tono-fucsia",
    options: [
      swatch("tono-fucsia", "Fucsia"),
      swatch("tono-oliva", "Verde oliva"),
      swatch("tono-celeste", "Celeste"),
    ],
    hint: "Es un rosado muy intenso.",
  },
  {
    id: "colores-azul-oscuro",
    category: "colores",
    level: 1,
    instruction: "¿Cuál es el azul más oscuro?",
    answerId: "tono-marino",
    options: [
      swatch("tono-marino", "Azul marino"),
      swatch("tono-rey", "Azul rey"),
      swatch("tono-celeste", "Celeste"),
    ],
    hint: "Es el que más se acerca al negro.",
  },
  {
    id: "colores-oliva",
    category: "colores",
    level: 2,
    instruction: "¿Cuál es verde oliva?",
    answerId: "tono-oliva",
    options: [
      swatch("tono-oliva", "Verde oliva"),
      swatch("tono-esmeralda", "Verde esmeralda"),
      swatch("tono-menta", "Verde menta"),
      swatch("tono-bosque", "Verde bosque"),
    ],
    hint: "Tira a amarillo y a café.",
  },
  {
    id: "colores-vino",
    category: "colores",
    level: 2,
    instruction: "¿Cuál es color vino?",
    answerId: "tono-vino",
    options: [
      swatch("tono-vino", "Vino"),
      swatch("tono-terracota", "Terracota"),
      swatch("tono-fucsia", "Fucsia"),
      swatch("tono-chocolate", "Chocolate"),
    ],
    hint: "Es un rojo muy oscuro.",
  },
  {
    id: "colores-terracota",
    category: "colores",
    level: 2,
    instruction: "¿Cuál es terracota?",
    answerId: "tono-terracota",
    options: [
      swatch("tono-terracota", "Terracota"),
      swatch("tono-coral", "Coral"),
      swatch("tono-mostaza", "Mostaza"),
      swatch("tono-chocolate", "Chocolate"),
    ],
    hint: "Es el color de una maceta de barro.",
  },
  {
    id: "colores-celeste",
    category: "colores",
    level: 2,
    instruction: "¿Cuál es celeste?",
    answerId: "tono-celeste",
    options: [
      swatch("tono-celeste", "Celeste"),
      swatch("tono-turquesa", "Turquesa"),
      swatch("tono-lavanda", "Lavanda"),
      swatch("tono-rey", "Azul rey"),
    ],
    hint: "Es el color de un cielo despejado.",
  },
  {
    id: "colores-menta",
    category: "colores",
    level: 2,
    instruction: "¿Cuál es verde menta?",
    answerId: "tono-menta",
    options: [
      swatch("tono-menta", "Verde menta"),
      swatch("tono-turquesa", "Turquesa"),
      swatch("tono-esmeralda", "Verde esmeralda"),
      swatch("tono-celeste", "Celeste"),
    ],
    hint: "Es un verde muy claro.",
  },
  {
    id: "colores-mezcla-verde",
    category: "colores",
    level: 2,
    instruction: "Mezclas pintura azul y amarilla. ¿Qué color obtienes?",
    answerId: "circulo-verde",
    options: [
      swatch("circulo-verde", "Verde"),
      swatch("circulo-morado", "Morado"),
      swatch("circulo-naranja", "Naranja"),
      swatch("circulo-cafe", "Café"),
    ],
    hint: "Es el color de las hojas.",
  },
  {
    id: "colores-mezcla-morado",
    category: "colores",
    level: 2,
    instruction: "Mezclas pintura azul y roja. ¿Qué color obtienes?",
    answerId: "circulo-morado",
    options: [
      swatch("circulo-morado", "Morado"),
      swatch("circulo-verde", "Verde"),
      swatch("circulo-naranja", "Naranja"),
      swatch("circulo-amarillo", "Amarillo"),
    ],
    hint: "Es el color de la berenjena.",
  },
  {
    id: "colores-mezcla-rosado",
    category: "colores",
    level: 2,
    instruction: "Mezclas pintura roja y blanca. ¿Qué color obtienes?",
    answerId: "circulo-rosado",
    options: [
      swatch("circulo-rosado", "Rosado"),
      swatch("circulo-naranja", "Naranja"),
      swatch("circulo-morado", "Morado"),
      swatch("circulo-cafe", "Café"),
    ],
    hint: "El blanco aclara el rojo.",
  },
  {
    id: "colores-opuesto-azul",
    category: "colores",
    level: 3,
    instruction: "En la rueda de color de los pintores, ¿qué color está frente al azul?",
    answerId: "circulo-naranja",
    options: [
      swatch("circulo-naranja", "Naranja"),
      swatch("circulo-verde", "Verde"),
      swatch("circulo-morado", "Morado"),
      swatch("circulo-amarillo", "Amarillo"),
    ],
    hint: "Sale de mezclar los otros dos primarios.",
  },
  {
    id: "colores-opuesto-rojo",
    category: "colores",
    level: 3,
    instruction: "En la rueda de color de los pintores, ¿qué color está frente al rojo?",
    answerId: "circulo-verde",
    options: [
      swatch("circulo-verde", "Verde"),
      swatch("circulo-azul", "Azul"),
      swatch("circulo-morado", "Morado"),
      swatch("circulo-amarillo", "Amarillo"),
    ],
    hint: "Sale de mezclar los otros dos primarios.",
  },
  {
    id: "colores-opuesto-amarillo",
    category: "colores",
    level: 3,
    instruction: "En la rueda de color de los pintores, ¿qué color está frente al amarillo?",
    answerId: "circulo-morado",
    options: [
      swatch("circulo-morado", "Morado"),
      swatch("circulo-azul", "Azul"),
      swatch("circulo-rojo", "Rojo"),
      swatch("circulo-verde", "Verde"),
    ],
    hint: "Sale de mezclar los otros dos primarios.",
  },
  {
    id: "colores-frio",
    category: "colores",
    level: 3,
    instruction: "Tres de estos tonos son cálidos. ¿Cuál es frío?",
    answerId: "tono-turquesa",
    options: [
      swatch("tono-turquesa", "Turquesa"),
      swatch("tono-coral", "Coral"),
      swatch("tono-mostaza", "Mostaza"),
      swatch("tono-terracota", "Terracota"),
    ],
    hint: "Los fríos recuerdan al agua.",
  },
  {
    id: "colores-calido",
    category: "colores",
    level: 3,
    instruction: "Tres de estos tonos son fríos. ¿Cuál es cálido?",
    answerId: "tono-terracota",
    options: [
      swatch("tono-terracota", "Terracota"),
      swatch("tono-turquesa", "Turquesa"),
      swatch("tono-marino", "Azul marino"),
      swatch("tono-esmeralda", "Verde esmeralda"),
    ],
    hint: "Los cálidos recuerdan al fuego.",
  },
  {
    id: "colores-verde-oscuro",
    category: "colores",
    level: 3,
    instruction: "¿Cuál es el verde más oscuro?",
    answerId: "tono-bosque",
    options: [
      swatch("tono-bosque", "Verde bosque"),
      swatch("tono-oliva", "Verde oliva"),
      swatch("tono-esmeralda", "Verde esmeralda"),
      swatch("tono-menta", "Verde menta"),
    ],
    hint: "Parece la sombra entre los pinos.",
  },
  {
    id: "colores-no-azul",
    category: "colores",
    level: 3,
    instruction: "Tres de estos tonos son azules. ¿Cuál no lo es?",
    answerId: "tono-lavanda",
    options: [
      swatch("tono-lavanda", "Lavanda"),
      swatch("tono-celeste", "Celeste"),
      swatch("tono-rey", "Azul rey"),
      swatch("tono-marino", "Azul marino"),
    ],
    hint: "Uno de ellos tira a morado.",
  },
  {
    id: "colores-carbon",
    category: "colores",
    level: 3,
    instruction: "¿Cuál es gris carbón?",
    answerId: "tono-carbon",
    options: [
      swatch("tono-carbon", "Gris carbón"),
      swatch("tono-marino", "Azul marino"),
      swatch("tono-bosque", "Verde bosque"),
      swatch("tono-chocolate", "Chocolate"),
    ],
    hint: "No tira a azul, ni a verde, ni a café.",
  },
];
