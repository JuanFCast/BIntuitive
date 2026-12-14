import type { Hexagon } from "./categories";
import type { Question, QuestionOption } from "./questions";
import type { Language } from "@/lib/language";

// Exportado para que `validate:content` pueda comprobar la capa inglesa.
export const englishHexagons: Record<
  Hexagon["id"],
  Pick<Hexagon, "name" | "description">
> = {
  lugares: {
    name: "Travel",
    description: "Countries, capitals, and landscapes",
  },
  numeros: {
    name: "Mental Math",
    description: "Percentages, change, and patterns",
  },
  colores: {
    name: "Shades",
    description: "Turquoise, burgundy, lavender...",
  },
  visual: {
    name: "Visual Agility",
    description: "Find the matching symbol",
  },
  typing: {
    name: "Type Rush",
    description: "Type quickly and accurately",
  },
  scramble: {
    name: "Word Scramble",
    description: "Unscramble the letters to form the word.",
  },
  search: {
    name: "Word Search",
    description: "Find the hidden words in the letter grid.",
  },
  memory: {
    name: "Memory",
    description: "Turn the cards over and find the pairs.",
  },
  tracing: {
    name: "Steady Hand",
    description: "Follow the path without leaving the line.",
  },
  coloring: {
    name: "Coloring",
    description: "Paint each area with the colour it needs.",
  },
  bridge: {
    name: "Word Bridge",
    description: "Match each word with its translation.",
  },
};

type QuestionCopy = {
  instruction: string;
  hint?: string;
};

export const englishQuestions: Record<string, QuestionCopy> = {
  // ─── TRAVEL ───
  "lugares-sahara": {
    instruction: "Which landscape covers the Sahara?",
    hint: "It hardly ever rains there.",
  },
  "lugares-amazonas": {
    instruction: "Which landscape surrounds the Amazon River?",
    hint: "It is humid and very green.",
  },
  "lugares-alpes": {
    instruction: "You are traveling to the Alps. Which landscape awaits you?",
    hint: "Pack a warm coat and boots.",
  },
  "lugares-surf": {
    instruction: "Where would you take a surfing lesson?",
    hint: "You need waves.",
  },
  "lugares-manhattan": {
    instruction: "Which view would you find in Manhattan?",
    hint: "Think of skyscrapers.",
  },
  "lugares-eiffel": {
    instruction: "Which country is home to the Eiffel Tower?",
    hint: "Its capital is Paris.",
  },
  "lugares-guiza": {
    instruction: "Which country is home to the pyramids of Giza?",
    hint: "The Nile runs through it.",
  },
  "lugares-japon": {
    instruction: "What is the capital of Japan?",
    hint: "It gave its name to the 2020 Olympic Games.",
  },
  "lugares-machu-picchu": {
    instruction: "Which country is home to Machu Picchu?",
    hint: "Its capital is Lima.",
  },
  "lugares-coliseo": {
    instruction: "In which city is the Colosseum?",
    hint: "It is called the Eternal City.",
  },
  "lugares-taj-mahal": {
    instruction: "Which country is home to the Taj Mahal?",
    hint: "Its capital is New Delhi.",
  },
  "lugares-canada": {
    instruction: "What is the capital of Canada?",
    hint: "It is not the largest city in the country.",
  },
  "lugares-moneda": {
    instruction: "Which currency is used in the United Kingdom?",
    hint: "Its symbol is £.",
  },
  "lugares-chichen-itza": {
    instruction: "Which country is home to Chichén Itzá?",
    hint: "It is on the Yucatán Peninsula.",
  },
  "lugares-brasil-idioma": {
    instruction: "What is the official language of Brazil?",
    hint: "It is also spoken in Lisbon.",
  },
  "lugares-londres-rio": {
    instruction: "Which river runs through London?",
    hint: "Big Ben stands next to it.",
  },
  "lugares-australia": {
    instruction: "What is the capital of Australia?",
    hint: "It lies between the country's two largest cities.",
  },
  "lugares-petra": {
    instruction: "Which country is home to the ancient city of Petra?",
    hint: "Its capital is Amman.",
  },
  "lugares-angkor": {
    instruction: "Which country is home to the temple of Angkor Wat?",
    hint: "The temple appears on its flag.",
  },
  "lugares-turquia-capital": {
    instruction: "What is the capital of Turkey?",
    hint: "It is inland, far from the sea.",
  },
  "lugares-pais-pequeno": {
    instruction: "What is the smallest country in the world?",
    hint: "A single city surrounds it.",
  },
  "lugares-marruecos-capital": {
    instruction: "What is the capital of Morocco?",
    hint: "It is on the Atlantic coast and is not the most populous.",
  },
  "lugares-kilimanjaro": {
    instruction: "Which country is home to Mount Kilimanjaro?",
    hint: "The Zanzibar islands belong to it too.",
  },
  "lugares-brasil-capital": {
    instruction: "What is the capital of Brazil?",
    hint: "It was inaugurated in 1960, far from the coast.",
  },
  // ─── MENTAL MATH ───
  "numeros-suma": {
    instruction: "What is 17 + 8?",
    hint: "Get to 20 first.",
  },
  "numeros-mitad": {
    instruction: "What is half of 90?",
    hint: "Half of 80 is 40.",
  },
  "numeros-diez-por-ciento": {
    instruction: "What is 10% of 250?",
    hint: "Divide by 10.",
  },
  "numeros-cambio": {
    instruction: "You pay for a $7 item with a $20 bill. How much change do you get?",
    hint: "From 7 to 10 is 3.",
  },
  "numeros-serie-tres": {
    instruction: "What comes next? 3, 6, 9, 12…",
    hint: "It always adds the same amount.",
  },
  "numeros-producto": {
    instruction: "What is 6 × 7?",
    hint: "6 × 6 is 36.",
  },
  "numeros-minutos": {
    instruction: "How many minutes are there in two hours?",
    hint: "One hour has 60.",
  },
  "numeros-cincuenta-por-ciento": {
    instruction: "What is 50% of 64?",
    hint: "It is the same as half.",
  },
  "numeros-quince-por-ciento": {
    instruction: "What is 15% of 60?",
    hint: "Add 10% and half of 10%.",
  },
  "numeros-propina": {
    instruction: "Dinner costs $40. How much is a 20% tip?",
    hint: "Work out 10% and double it.",
  },
  "numeros-serie-doble": {
    instruction: "What comes next? 2, 4, 8, 16…",
    hint: "Each number doubles the one before.",
  },
  "numeros-descuento": {
    instruction: "A $50 shirt is 30% off. How much do you pay?",
    hint: "The discount is $15.",
  },
  "numeros-division": {
    instruction: "What is 144 ÷ 12?",
    hint: "12 × 10 is 120.",
  },
  "numeros-reunion": {
    instruction: "A meeting starts at 10:45 and lasts 50 minutes. When does it end?",
    hint: "Add an hour and take away 10 minutes.",
  },
  "numeros-tres-cuartos": {
    instruction: "What is three quarters of 80?",
    hint: "One quarter is 20.",
  },
  "numeros-cuenta": {
    instruction: "Four people split a $92 bill. How much does each one pay?",
    hint: "Halve it twice.",
  },
  "numeros-fibonacci": {
    instruction: "What comes next? 1, 1, 2, 3, 5, 8…",
    hint: "Each number is the sum of the two before it.",
  },
  "numeros-producto-grande": {
    instruction: "What is 25 × 16?",
    hint: "Four times 25 is 100.",
  },
  "numeros-subida": {
    instruction: "A price goes from $80 to $100. By what percentage did it rise?",
    hint: "Compare the increase with the starting price.",
  },
  "numeros-viaje": {
    instruction: "You drive 150 miles at 60 miles per hour. How many hours does it take?",
    hint: "In two hours you cover 120 miles.",
  },
  "numeros-serie-tercio": {
    instruction: "What comes next? 81, 27, 9, 3…",
    hint: "Each number is a third of the one before.",
  },
  "numeros-doce-por-ciento": {
    instruction: "What is 12% of 350?",
    hint: "Add 10% and 2%.",
  },
  "numeros-cafes": {
    instruction: "Three coffees and a juice cost $17. The juice is $5. How much is each coffee?",
    hint: "Take the juice away first.",
  },
  "numeros-raiz": {
    instruction: "What is the square root of 196?",
    hint: "It is between 10 and 15, and even.",
  },
  // ─── SHADES ───
  "colores-turquesa": {
    instruction: "Which one is turquoise?",
    hint: "It sits between blue and green.",
  },
  "colores-lavanda": {
    instruction: "Which one is lavender?",
    hint: "It is a very light purple.",
  },
  "colores-mostaza": {
    instruction: "Which one is mustard?",
    hint: "It is a muted yellow.",
  },
  "colores-marino": {
    instruction: "Which one is navy blue?",
    hint: "It is almost black.",
  },
  "colores-coral": {
    instruction: "Which one is coral?",
    hint: "It sits between pink and orange.",
  },
  "colores-beige": {
    instruction: "Which one is beige?",
    hint: "It is a very light brown.",
  },
  "colores-fucsia": {
    instruction: "Which one is fuchsia?",
    hint: "It is a very intense pink.",
  },
  "colores-azul-oscuro": {
    instruction: "Which blue is the darkest?",
    hint: "It is the closest one to black.",
  },
  "colores-oliva": {
    instruction: "Which one is olive green?",
    hint: "It leans toward yellow and brown.",
  },
  "colores-vino": {
    instruction: "Which one is burgundy?",
    hint: "It is a very dark red.",
  },
  "colores-terracota": {
    instruction: "Which one is terracotta?",
    hint: "It is the color of a clay pot.",
  },
  "colores-celeste": {
    instruction: "Which one is sky blue?",
    hint: "It is the color of a clear sky.",
  },
  "colores-menta": {
    instruction: "Which one is mint green?",
    hint: "It is a very light green.",
  },
  "colores-mezcla-verde": {
    instruction: "You mix blue and yellow paint. Which color do you get?",
    hint: "It is the color of leaves.",
  },
  "colores-mezcla-morado": {
    instruction: "You mix blue and red paint. Which color do you get?",
    hint: "It is the color of eggplant.",
  },
  "colores-mezcla-rosado": {
    instruction: "You mix red and white paint. Which color do you get?",
    hint: "White lightens the red.",
  },
  "colores-opuesto-azul": {
    instruction: "On the painter's color wheel, which color sits opposite blue?",
    hint: "You get it by mixing the other two primaries.",
  },
  "colores-opuesto-rojo": {
    instruction: "On the painter's color wheel, which color sits opposite red?",
    hint: "You get it by mixing the other two primaries.",
  },
  "colores-opuesto-amarillo": {
    instruction: "On the painter's color wheel, which color sits opposite yellow?",
    hint: "You get it by mixing the other two primaries.",
  },
  "colores-frio": {
    instruction: "Three of these shades are warm. Which one is cool?",
    hint: "Cool shades bring water to mind.",
  },
  "colores-calido": {
    instruction: "Three of these shades are cool. Which one is warm?",
    hint: "Warm shades bring fire to mind.",
  },
  "colores-verde-oscuro": {
    instruction: "Which green is the darkest?",
    hint: "It looks like the shade among pine trees.",
  },
  "colores-no-azul": {
    instruction: "Three of these shades are blue. Which one is not?",
    hint: "One of them leans toward purple.",
  },
  "colores-carbon": {
    instruction: "Which one is charcoal gray?",
    hint: "It does not lean toward blue, green or brown.",
  },
};

type OptionCopy = Partial<Pick<QuestionOption, "label">> &
  Pick<QuestionOption, "alt">;

/**
 * Las figuras de color y los grupos de contar entran aquí **sin `label`**, y
 * no por descuido: en español tampoco lo llevan. Escribir "Green" bajo el
 * círculo verde, o "4" bajo cuatro manzanas, pondría la respuesta en la
 * opción. Ver `QuestionOption.label` en `questions.ts`.
 */
export const englishOptions: Record<string, OptionCopy> = {
  // Viajes
  playa: { label: "Beach", alt: "Beach with sea and an umbrella" },
  desierto: { label: "Desert", alt: "Desert with a cactus" },
  ciudad: { label: "City", alt: "City with buildings" },
  montana: { label: "Mountain", alt: "Mountain with snow" },
  selva: { label: "Jungle", alt: "Jungle with thick trees" },
  francia: { label: "France", alt: "France" },
  italia: { label: "Italy", alt: "Italy" },
  espana: { label: "Spain", alt: "Spain" },
  egipto: { label: "Egypt", alt: "Egypt" },
  grecia: { label: "Greece", alt: "Greece" },
  peru: { label: "Peru", alt: "Peru" },
  tokio: { label: "Tokyo", alt: "Tokyo" },
  seul: { label: "Seoul", alt: "Seoul" },
  pekin: { label: "Beijing", alt: "Beijing" },
  bolivia: { label: "Bolivia", alt: "Bolivia" },
  ecuador: { label: "Ecuador", alt: "Ecuador" },
  mexico: { label: "Mexico", alt: "Mexico" },
  roma: { label: "Rome", alt: "Rome" },
  atenas: { label: "Athens", alt: "Athens" },
  florencia: { label: "Florence", alt: "Florence" },
  estambul: { label: "Istanbul", alt: "Istanbul" },
  india: { label: "India", alt: "India" },
  nepal: { label: "Nepal", alt: "Nepal" },
  pakistan: { label: "Pakistan", alt: "Pakistan" },
  iran: { label: "Iran", alt: "Iran" },
  ottawa: { label: "Ottawa", alt: "Ottawa" },
  toronto: { label: "Toronto", alt: "Toronto" },
  montreal: { label: "Montreal", alt: "Montreal" },
  vancouver: { label: "Vancouver", alt: "Vancouver" },
  libra: { label: "Pound", alt: "Pound" },
  euro: { label: "Euro", alt: "Euro" },
  corona: { label: "Krone", alt: "Krone" },
  franco: { label: "Franc", alt: "Franc" },
  guatemala: { label: "Guatemala", alt: "Guatemala" },
  honduras: { label: "Honduras", alt: "Honduras" },
  portugues: { label: "Portuguese", alt: "Portuguese" },
  espanol: { label: "Spanish", alt: "Spanish" },
  frances: { label: "French", alt: "French" },
  italiano: { label: "Italian", alt: "Italian" },
  tamesis: { label: "Thames", alt: "Thames" },
  sena: { label: "Seine", alt: "Seine" },
  danubio: { label: "Danube", alt: "Danube" },
  tiber: { label: "Tiber", alt: "Tiber" },
  canberra: { label: "Canberra", alt: "Canberra" },
  sidney: { label: "Sydney", alt: "Sydney" },
  melbourne: { label: "Melbourne", alt: "Melbourne" },
  perth: { label: "Perth", alt: "Perth" },
  jordania: { label: "Jordan", alt: "Jordan" },
  turquia: { label: "Turkey", alt: "Turkey" },
  marruecos: { label: "Morocco", alt: "Morocco" },
  camboya: { label: "Cambodia", alt: "Cambodia" },
  tailandia: { label: "Thailand", alt: "Thailand" },
  vietnam: { label: "Vietnam", alt: "Vietnam" },
  laos: { label: "Laos", alt: "Laos" },
  ankara: { label: "Ankara", alt: "Ankara" },
  esmirna: { label: "Izmir", alt: "Izmir" },
  antalya: { label: "Antalya", alt: "Antalya" },
  vaticano: { label: "Vatican City", alt: "Vatican City" },
  monaco: { label: "Monaco", alt: "Monaco" },
  "san-marino": { label: "San Marino", alt: "San Marino" },
  malta: { label: "Malta", alt: "Malta" },
  rabat: { label: "Rabat", alt: "Rabat" },
  casablanca: { label: "Casablanca", alt: "Casablanca" },
  marrakech: { label: "Marrakesh", alt: "Marrakesh" },
  fez: { label: "Fez", alt: "Fez" },
  tanzania: { label: "Tanzania", alt: "Tanzania" },
  kenia: { label: "Kenya", alt: "Kenya" },
  etiopia: { label: "Ethiopia", alt: "Ethiopia" },
  uganda: { label: "Uganda", alt: "Uganda" },
  brasilia: { label: "Brasília", alt: "Brasília" },
  rio: { label: "Rio de Janeiro", alt: "Rio de Janeiro" },
  "sao-paulo": { label: "São Paulo", alt: "São Paulo" },
  salvador: { label: "Salvador", alt: "Salvador" },
  // Tonos: sin etiqueta, que sería la respuesta
  "tono-turquesa": { alt: "Turquoise" },
  "tono-vino": { alt: "Burgundy" },
  "tono-lavanda": { alt: "Lavender" },
  "tono-mostaza": { alt: "Mustard" },
  "tono-coral": { alt: "Coral" },
  "tono-marino": { alt: "Navy blue" },
  "tono-celeste": { alt: "Sky blue" },
  "tono-oliva": { alt: "Olive green" },
  "tono-esmeralda": { alt: "Emerald green" },
  "tono-menta": { alt: "Mint green" },
  "tono-bosque": { alt: "Forest green" },
  "tono-beige": { alt: "Beige" },
  "tono-fucsia": { alt: "Fuchsia" },
  "tono-terracota": { alt: "Terracotta" },
  "tono-chocolate": { alt: "Chocolate brown" },
  "tono-rey": { alt: "Royal blue" },
  "tono-carbon": { alt: "Charcoal gray" },
  "circulo-rojo": { alt: "Red" },
  "circulo-azul": { alt: "Blue" },
  "circulo-amarillo": { alt: "Yellow" },
  "circulo-verde": { alt: "Green" },
  "circulo-morado": { alt: "Purple" },
  "circulo-naranja": { alt: "Orange" },
  "circulo-cafe": { alt: "Brown" },
  "circulo-rosado": { alt: "Pink" },
};

export function localizeHexagon(
  hexagon: Hexagon,
  language: Language,
): Hexagon {
  if (language === "es") return hexagon;
  return { ...hexagon, ...englishHexagons[hexagon.id] };
}

export function localizeQuestion(
  question: Question,
  language: Language,
): Question {
  if (language === "es") return question;

  const copy = englishQuestions[question.id];
  if (!copy) return question;

  return {
    ...question,
    ...copy,
    options: question.options.map((option) => ({
      ...option,
      ...englishOptions[option.id],
    })),
  };
}
