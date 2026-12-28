# CLAUDE.md

Guía para trabajar en este repositorio.

**Frase clave: "hola iPhone".** Si quien escribe dice eso (o "hola Claude, iPhone", o algo parecido), está
en un Mac y quiere seguir con la app de iPhone: leer **`IPHONE.md`** y hacer lo que dice, sin pedirle que
explique nada más. Ahí está el plan entero, por fases, con lo que ya está hecho.

## Qué es

BIntuitive: juego educativo bilingüe (EN por defecto / ES), touch-first (iPad → móvil → desktop).
Next.js 15 App Router + React 19 + TypeScript + Tailwind CSS 4. Build estático y sin servidor
propio; las **cuentas** van con Supabase Auth desde el navegador (ver "Cuentas" más abajo) y
el progreso se juega y se guarda en `localStorage`, con una copia en la cuenta (ver "El progreso
viaja con la cuenta"). Sin analytics. Producción en `bintuitive.aumcrsp.com` vía AWS
CloudFront (el workflow de deploy vive fuera del repo).

**Público y destino: adultos, en las tiendas.** BIntuitive es para personas de **18 años o
más** y va a **Google Play y al App Store**, además de la web; el build que se envía es el de
tienda. **No es una aplicación infantil y no se presenta como tal**: ni el README, ni los textos
de tienda, ni la interfaz, ni este documento hablan de niños, padres o colegios. Se dice "quien
juega" o "quien aprende". La interfaz es amable, clara y alentadora para que sea intuitiva desde
el primer toque, al estilo de Duolingo: sesiones cortas, una tarea a la vez, respuesta inmediata,
estrellas y escalones que se abren. Amable no quiere decir infantil: **lo
que decide es el contenido, no el juego**. Colorear o unir parejas lo hace cualquier adulto; contar
manzanas o "es donde está tu camita" no. El 2026-12-08 se reescribieron las lecciones, las pistas,
las frases y la portada con ese criterio, y todo contenido nuevo lo sigue: temas de la vida adulta
(viajes, trabajo, cocina, cultura), nada de diminutivos, onomatopeyas, colegio ni personajes de
cuento. Ese mismo día se cambiaron las láminas y el icono de Colorear.
Queda pendiente quitar las claves de grado de `grade.ts` (`pre-k` a `grade-3`), antes de que el
modelo llegue a una base de datos. Cuando haya cuentas, son de
quien juega: no hay cuenta de adulto con perfiles infantiles colgando.

Comandos: `npm run dev`, `npm run build` (valida tipos), `npm start`, `npm run lint`,
`npm run validate:content` (valida el contenido educativo), `npm run check:migration` (comprueba
que actualizar la aplicación no le pierde el progreso a nadie), y `npm run check:tracing`,
`npm run check:memory` y `npm run check:coloring` (las reglas de nivel, estrellas y desbloqueo de
esos tres juegos) y `npm run check:levels` (las mismas reglas en los que entraron después en la
escala compartida). No hay pruebas unitarias: esos comandos, más `npm run check:sync` (que juntar el
progreso de dos aparatos no le quita nada a nadie), son la verificación, y los `check:` son las
únicas pruebas automáticas.

**El linter es parte de la verificación, no un extra.** `eslint.config.mjs` extiende
`next/core-web-vitals` y `next/typescript`, e **imports y variables sin usar son error, no
aviso**: el proyecto vivió meses sin linter y eso dejó pasar dos carpetas de ruta vacías que
sobrevivieron a su propio redirect y una superficie de juegos duplicada, nada de lo cual rompe el
build, así que `tsc` no lo iba a encontrar nunca. El guion bajo (`_algo`) es la forma de decir
"esto sobra a propósito". Ignora `.claude/` —las skills de diseño son herramienta, no código de
BIntuitive— y lo generado (`.next/`, `.content-check/`). ESLint es la única dependencia de
desarrollo que no es Next, React o Tailwind; para lo que se envía al navegador, la única excepción
a "sin dependencias nuevas" es `@supabase/supabase-js` (ver la convención).

## Infraestructura, forma de trabajar y dónde vamos

Esta sección existe para poder seguir desde cualquier computador: lo que sigue no está en el
código y antes vivía solo en la memoria local de una sesión. **No lleva ninguna clave**; dice
dónde está cada cosa.

**Dónde vive cada pieza**

- **Producción de la web**: AWS Amplify, cuenta `aumdevel` (se entra por SSO), región
  **us-east-2 (Ohio)**, app **BeeSmart** (id `d1ve0ak285ek0m`). Construye sola cada push a
  `main` y lo publica en `bintuitive.aumcrsp.com` (y `beesmart.aumcrsp.com`) en unos 2 minutos.
  Sus variables de entorno son las dos `NEXT_PUBLIC_SUPABASE_*`; **solo entran en un build que
  empieza después de guardarlas**. En Virginia (us-east-1) hay otra app, **aumcrsp**, que es la
  web `www.aumcrsp.com` y no tiene nada que ver con BIntuitive: no confundirlas.
- **Vercel no se usa.** El proyecto `beesmart` se desconectó del repositorio el 2026-11-22;
  nunca mandar a nadie a configurar algo ahí.
- **DNS**: en **GoDaddy** (`aumcrsp.com`), no en AWS. Ahí están `bintuitive` y `beesmart`
  (CNAME a CloudFront de Amplify) y los tres de Resend (`resend._domainkey.bintuitive`,
  `send.bintuitive`, `rsend.bintuitive`). El DMARC del dominio raíz ya cubre al subdominio.
- **Supabase**: proyecto `joczvzstbfsdhpgxeihf`, región Ohio, plan Free, y **se queda en él**:
  el dueño decidió el 2026-12-08 no pagar Pro, no volver a proponerlo salvo que se llegue a un límite. Se
  pausa tras 7 días sin actividad, y `.github/workflows/keep-supabase-awake.yml` lo llama dos veces por
  semana para evitarlo. No hay copias de seguridad, ni automáticas ni a mano: también lo decidió él; cuidado con lo
  que se ejecute en esa base, porque no se puede deshacer. Lo que hay aplicado en la base está en
  `supabase/migrations/` (perfiles con permisos y disparador de 18+, `delete_own_account`, `player_saves`, el progreso, y `plus_grants`, Plus regalado), y
  las plantillas de los correos de alta y de recuperar contraseña en `supabase/templates/` (se
  pegan a mano en el panel).
  "Email OTP Length" vale **6**, igual que `EMAIL_CODE_LENGTH`.
- **Correo**: **Resend**, cuenta `aumadver@gmail.com`, dominio `bintuitive.aumcrsp.com` verificado, remitente
  `no-reply@bintuitive.aumcrsp.com`, conectado a Supabase como SMTP propio.
- **Variables locales**: `.env.local` no está en git a propósito. En un computador nuevo se
  copia `.env.example` y se rellenan la URL y la clave pública (anon/publishable) desde Supabase
  → Project Settings → API. Nunca la `service_role` ni la `secret`.

**Forma de trabajar con el dueño del proyecto**

- La conversación es **en español**; el código, los comentarios y CLAUDE.md también, y el README
  en inglés.
- **Commit y push solo cuando lo pide.** Los commits van a nombre de **JuanFCast**
  (`83439579+JuanFCast@users.noreply.github.com`); en un computador nuevo hay que configurarlo
  con `git config --global` antes del primer commit.
- **Todo lo que llega a `main` se publica solo.** Los cambios grandes van en una rama y se unen
  con un pull request cuando están probados.
- Con su permiso se usa su Chrome para los paneles (Supabase, AWS, GoDaddy, Resend): **solo
  lectura salvo que pida un cambio**, y nunca escribir una clave secreta en un formulario.
- **Recordar los pendientes.** Él pidió que no se olvide nada antes de salir a las tiendas: al
  empezar trabajo de tiendas o de lanzamiento, y siempre que pregunte "¿qué sigue?", leer
  **`PENDIENTES.md`** y recordarle los 🔴 abiertos. El contacto ya está resuelto: es
  `aumsupport@aumcrsp.com` (Google Workspace de la empresa, desde el 2026-12-13; antes era
  `aumadver@gmail.com`, que sigue siendo la cuenta de Resend). Ninguna versión se
  envía a una tienda con 🔴 abiertos sin decírselo.

**Dónde vamos (a 2026-12-06)**

- Rama de trabajo: **`app/capacitor`** (la app de Android con Capacitor; ver la convención de la
  app de tienda). Ya compila y está probada en el emulador; el siguiente paso es verla en un
  teléfono real por USB. En un computador nuevo hacen falta Android Studio **y Java 21 aparte**
  (Temurin, descomprimido en `~/.jdks`): el Java 25 que trae Android Studio es demasiado nuevo
  para Gradle 8.14 y Capacitor 8 pide el 21. Se compila desde `android/` con `JAVA_HOME` en ese
  Java 21, `ANDROID_HOME` en el SDK y `gradlew assembleDebug`. El emulador se abre con
  `-gpu host`: dibujando por software la app tarda 6 segundos en cargar y parece un fallo suyo.
- **La app de Android ya está publicada** en Google Play. **Ahora toca iPhone** (27 de diciembre de 2026): se hace
  en un Mac, en la rama `app/ios`, siguiendo `IPHONE.md`.
- **La primera versión de tienda sale con cuentas** (decidido el 2026-12-06). La recuperación de
  contraseña con código está publicada en la web, con su plantilla puesta en Supabase y probada
  con un correo real.
- Plan de pruebas: canales privados de las tiendas (Pruebas internas de Google Play y
  TestFlight) para instalar la app real sin que la vea el público, y publicación escalonada.
- La ficha de Google Play está escrita en **`store/play/FICHA.md`**: textos, capturas y respuestas
  de los formularios. Describe la app con anuncios y Plus encendidos; al cambiar qué hace la app o
  qué datos usa, se cambia también ahí. Ni capturas ni textos pueden parecer infantiles: Google
  rechaza por eso una app declarada para mayores de 18.
- Plan de ingresos, decidido: un anuncio **AdMob** al terminar cada partida, con la oferta
  de Plus al cerrarlo (como Duolingo; cambiado el 2026-12-06), y **Plus a
  $1,99 al mes con 7 días gratis** (RevenueCat) que quita los anuncios y abre **Puente de
  palabras**. Privacidad y Términos se actualizan el mismo día que entren. **La primera versión
  pública sale ya con las dos cosas** (decidido el 2026-12-06): poner después el candado a un
  juego que salió gratis sería quitárselo a quien ya lo jugaba. El orden es teléfono real,
  Pruebas internas con la pieza de pagos dentro (Google la pide para crear la suscripción), Plus
  y anuncios en modo de prueba, y publicar.

## Arquitectura

**Sin cuenta no se juega** (decidido por el dueño el 2026-12-08; hasta entonces había modo
invitado). Lo aplica `AccountGate`, que envuelve la aplicación en `layout.tsx`: sin sesión solo se
abren las pantallas de `OPEN_ROUTES` (`routes.ts`) —portada, cuenta y legales— y cualquier otra
devuelve a la portada. Una pantalla nueva nace cerrada. Es una regla de producto, no de seguridad.

**La raíz (`/`) es la portada pública.** Sin sesión ofrece crear una cuenta y, debajo, entrar con la
que ya se tiene; con sesión saluda por el nombre y lleva a jugar. Poder borrar la cuenta desde la
aplicación, que exigen las tiendas, está en Perfil → Cuenta → "Borrar mi cuenta", con
`delete_own_account` en la base; al terminar se vuelve a la portada, que lo confirma.

**Ojo con iOS**: la regla 5.1.1(v) de Apple pide dejar usar sin cuenta las apps que no tengan
funciones importantes ligadas a ella. El progreso en la nube es lo que hoy la justifica; si aun así la
rechazan, la salida es volver a abrir la entrada sin cuenta allí.

**Privacidad y términos** viven en `/privacy` y `/terms`, públicas también en el build de
tienda, con el texto en `src/data/legal.ts` (responsable: AUM Creative Specialists LLC;
contacto único: aumsupport@aumcrsp.com). Se enlazan desde la portada, el último paso del registro
y Perfil, y `/privacy#delete` es la dirección que se da a Google Play para explicar cómo borrar
la cuenta. **Dicen lo que la aplicación hace hoy**: el día que entren anuncios, suscripción o
cualquier dato nuevo, se cambian con ese mismo commit y se mueve `LEGAL_UPDATED`.

**El panal (`/explore`) es la única superficie de descubrimiento.** Es la pantalla de entrada
de la aplicación —la pestaña se llama Home (Inicio en español), aunque la ruta sea `/explore`— y todo lo que dentro significa "volver al
principio" apunta ahí, nunca a `/`. Las direcciones viven en `src/lib/routes.ts`: un
`href="/"` suelto en un juego mandaría a quien juega a la pantalla de registro. Renderiza
`hexagons = [...categories, ...gameHexagons]`, es decir lecciones y juegos en el mismo panal.
No existe una sección `games`: hubo una (`/games`, de la etapa "worlds", commit `9f1d81d`) que
quedó como superficie duplicada al llegar el panal en `94bc7df`, y se eliminó. Si vuelve a
aparecer un índice paralelo de juegos, es un error de arquitectura.

Dos tipos de contenido conviven en ese panal, y ambos se abren bajo la ruta singular `/game`:

1. **Categorías de preguntas** (`lugares`, `numeros`, `colores`) → todas comparten UNA ruta,
   `/game?hexagon=<slug>`, y el motor genérico `src/lib/gameEngine.ts` + banco `src/data/questions.ts`.
2. **Juegos independientes** (`visual`, `typing`, `scramble`, `search`, `memory`, `tracing`,
   `coloring`, `bridge`) → cada uno con su propia ruta
   `/game/<id>`, su propio cliente y su propia lib de lógica pura en `src/lib/`.

Un juego nuevo casi siempre es del tipo 2.

```
src/app/
  layout.tsx            LanguageProvider + AppShell + metadata/OG
  siteMetadata.ts       Nombre, descripción y URL: los comparten layout y manifest
  manifest.ts           Manifest de la app instalable (Next lo sirve y lo enlaza)
  page.tsx              Portada pública (renderiza LandingClient)
  LandingClient.tsx     Identidad, y crear la cuenta o entrar con ella
  signin/, signup/, forgot-password/   Cuentas: entrar, registro en cuatro pasos, recuperar
  reset-password/       Elegir contraseña nueva tras acertar el código del correo
  auth/callback/        Adonde vuelve el enlace de confirmación del alta
  explore/page.tsx      El panal: pantalla de entrada de la aplicación
  HomeClient.tsx        El panal con todos los Hexagon
  hexagons/             Dirección anterior del panal: misma pantalla, 200, canonical a /explore
  game/                 Todas las rutas de juego
    page.tsx            Categorías de preguntas: /game?hexagon=<slug>
    <id>/page.tsx       Server component: solo metadata + render del cliente
    <id>/<Name>Game.tsx "use client": toda la máquina de estados del juego
  progress/, profile/
src/components/         BrandMark, MuteButton, HexagonCard, HexagonRow, AppShell, AppMenu, GameShell,
                        AuthShell, AuthField, BirthdateField, PasswordStrength, AuthButton,
                        AuthAlert, AccountGate, LanguageSwitch, ComingSoonNotice,
                        GameIntro, GameHelp, ResultActions, ResultStat, Confetti,
                        ConfirmDialog...
src/data/
  categories.ts         Category[] + GameHexagon[] → hexagons[] (fuente de verdad del panal)
  questions.ts          Banco de preguntas en español (fuente)
  localization.ts       Copys en inglés: hexágonos, preguntas, opciones
src/lib/
  i18n.tsx              LanguageProvider, useLanguage(), diccionario `messages` en/es
  gameEngine.ts         Selección de pregunta + dificultad adaptativa (categorías)
  visualGame.ts         Lógica pura de Agilidad visual
  memoryGame.ts         Banco, tablero y estadísticas de Parejas
  tracingGame.ts        Caminos, tolerancia, estrellas y banco de Pulso (antes Trazos)
  coloringGame.ts       Láminas, zonas sacadas de la imagen y colores de verdad de Colorear
  wordBridge.ts         Parejas de idiomas, frases y escalones de Puente de palabras (Plus)
  typingGame.ts         Lógica pura de Type Rush
  wordScramble.ts       Banco bilingüe, fichas y dificultad de Word Scramble
  wordSearch.ts         Banco bilingüe, generador de tablero y selección de Word Search
  letters.ts            getWordLetters: partir palabras en letras respetando Unicode/NFC
  clockPause.ts         useClockPause: parar el reloj de un juego mientras la ayuda está abierta
  gameTimers.ts         useGameTimers: esperas cortas congelables (destellos, pausas, transiciones)
  speakAfterSound.ts    useSpeakAfterSound: decir una palabra tras el sonido de acierto
  documentTitle.ts      useDocumentTitle: el título de la pestaña en el idioma elegido
  favorites.ts          Qué hexágonos están marcados como favoritos en este dispositivo
  exploreView.ts        Si Explore se enseña como panal o como lista
  preferences.ts        useMuted / useTextSize: lectura reactiva de las preferencias
  profile.ts            Nombre, avatar y fecha de inicio de quien juega en este dispositivo
  routes.ts             Las direcciones de la aplicación, escritas una sola vez
  backGesture.ts        useBackHandler y nextTrail: el gesto Atrás de Android en la app de tienda
  authForm.ts           Validación de los formularios de cuenta: nombre, edad (18+), contraseña
  supabase.ts           El cliente de Supabase, o null si no hay proyecto configurado
  cloudSave.ts          Qué viaja con la cuenta y cómo se juntan dos copias, sin red
  cloudSync.ts          Cuándo se lee y se sube: useCloudSave, flushSave, useRemoteVersion
  saveMeta.ts           De quién es lo guardado aquí, cuándo cambió, y los avisos de cambio
  sessionStore.ts       Dónde va la sesión en la app de tienda, fuera de la copia de seguridad
  account.ts            useAccount, signUp, signIn, signOut, contraseña: la cuenta entera
  buildTarget.ts        IS_STORE_BUILD, SHOWS_PLUS y SHOWS_ADS: el build de tienda
  ads.ts                startAds, prepareAd, isAdReady, showAd: los anuncios enteros
  plus.ts               usePlus, getPlusOffer, buyPlus, restorePlus: BIntuitive Plus entero
  plusGrant.ts          Plus regalado a una cuenta (`plus_grants`), para quien revisa la app
  storage.ts, sounds.ts, speech.ts, language.ts
```

### Convenciones clave

- **Español como fuente, inglés como capa**: `questions.ts` y `categories.ts` están en español;
  `localization.ts` traduce a inglés vía `localizeHexagon` / `localizeQuestion`. Para juegos
  nuevos (no preguntas) el patrón real usado es distinto: los strings viven bilingües en
  `messages` de `i18n.tsx`, y los datos con nombre (símbolos, frases) usan
  `Record<Language, string>` o `Record<Language, string[]>` dentro de su lib.
- **La metadata se sirve en inglés; el título de la pestaña sigue al idioma.** El idioma se
  elige en el dispositivo y vive en `localStorage`, así que el servidor no puede saberlo: el
  `title` y la `description` de cada ruta, el OG y el manifest van en inglés, que es el idioma
  por defecto y el que tiene que ver quien comparte un enlace. La **descripción** se queda ahí y
  no se traduce: se lee fuera de la aplicación, donde no hay idioma elegido. El **título** sí se
  corrige en cliente con `useDocumentTitle`, porque es lo que se lee en el gestor de pestañas y
  en el historial: jugar en español dejaba la pestaña diciendo "Coloring" mientras el juego decía
  Colorear. Quien lo llama le pasa el nombre **ya traducido** que la pantalla tiene en la mano
  —`GameShell` usa `intro.title` y cubre los siete juegos y la ruta de preguntas de una vez—, así
  que no hay ninguna tabla de rutas que mantener. Lleva un `MutationObserver` y no una asignación
  suelta a propósito: el `<title>` lo renderiza Next **dentro del `<body>`**, no en el head, y lo
  vuelve a aplicar en cualquier re-render —abrir el menú de ajustes bastaba para devolver la
  pestaña al inglés—. No sustituirlo por un `document.title =` a secas.
- **Las tres lecciones son Viajes, Cálculo mental y Tonos**, y Trazos se llama **Pulso** (Steady
  Hand). Por dentro conservan sus ids y direcciones de siempre (`lugares`, `numeros`, `colores`,
  `tracing`; `?hexagon=places`, `numbers`, `colors`): con ellos está guardado el progreso y hay
  enlaces vivos. No renombrarlos.
- **Una opción nunca lleva escrita su respuesta**: por eso `QuestionOption.label` es opcional. Un
  "Turquesa" debajo del turquesa convierte "¿cuál es turquesa?" en leer palabras, así que se omite.
  Donde el nombre **no** es la respuesta sí se escribe ("Desierto", cuando se pregunta por el
  Sahara). Sin `imageSrc`, la etiqueta es la respuesta —una cifra, un país— y es obligatoria. Las
  cifras, precios y horas no se traducen. `validate:content` lo comprueba, y también que el inglés no
  ponga etiqueta donde el español no la pone.
- **Una pregunta lleva tres opciones en el nivel 1 y cuatro en el 2 y el 3**, nunca dos: se dan dos
  intentos y acertar estaría garantizado. Lo que sube con el nivel es lo que hay que saber. Los datos
  de Viajes se comprueban antes de escribirlos, y se evitan los que cambian o se discuten.
- **Los dibujos de las preguntas son propios**, en `public/art/`: cada sistema dibuja sus emoji, y una
  lección de tonos no puede dejar el color en manos de la fuente del teléfono. Los **colores** son SVG
  escritos a mano, para que el tono que se pregunta sea exactamente el que se ve; los **cinco
  paisajes** son PNG de 384 px con fondo transparente y el dibujo al 92% del lado largo. Los paisajes
  son las respuestas falsas unos de otros, así que uno nuevo se revisa en pareja con los demás. Dos
  tonos de la misma pregunta tienen que distinguirse sin duda: nunca coral junto a salmón.
- **Las fichas del panal tienen su propio dibujo**, en `public/art/hexagons/`, y es un estilo
  distinto a propósito: iconos planos, no ilustraciones pintadas. Una ficha es un icono que se
  reconoce de lejos y a 60 px; una opción de pregunta es un objeto que hay que mirar. Derivan
  de Twemoji (© Twitter y colaboradores, **CC BY 4.0**), recoloreados y combinados, y la
  licencia pide atribución allí donde se usan: por eso hay una línea de crédito al pie de la
  portada y otra en el README. **No quitarlas.** El dibujo de cada hexágono se escribe una
  sola vez, en el campo `image` de `categories.ts`; la introducción y la ayuda de cada juego
  lo piden con `hexagonImage(id)` y la portada también, así que no hay una ruta repetida a
  mano en ningún juego. Ninguno lleva el color de la ficha (`sun`) como color principal: se
  perdería sobre ella. Mismo tratamiento que los demás PNG —384 px, el dibujo al 92% del lado
  largo— y además reducidos a 256 colores, que en dibujos planos no se nota y deja los diez en
  124 KB. `validate:content` comprueba que cada ruta exista.
- **Dos casos límite al encargar un dibujo nuevo.** En Colores, lo blanco sobre blanco: la
  nube y la margarita se pintan sobre una ficha blanca y necesitan sombreado propio que
  marque la silueta, no blanco puro. En Lugares, **que no se parezcan entre sí**: los once se
  usan como las respuestas falsas unos de otros, así que una escuela que parezca una casa
  convierte "toca el lugar donde aprendes" en una pregunta con dos respuestas buenas. Lo que
  los separa hoy: escuela con bandera y reloj, hospital con cruz roja, tienda con toldo de
  rayas y vitrina, casa de una planta con tejado rojo, granja con granero y vaca; selva
  espesa frente a parque con columpios; desierto sin una gota de agua frente a playa. Un
  lugar nuevo se revisa **en pareja con sus distractores**, no suelto.
- **Colorear es pintar por números, en los cinco escalones.** Cada espacio lleva un número, la
  paleta dice qué color es cada uno y se pinta en el orden que se quiera. Lo que crece es el
  dibujo: de unos 25 espacios en el 1 a unos 60 en el 5, y `check:coloring` comprueba que ninguno
  se salte el orden. Hubo un modo hablado ("pinta las hojas de verde") y se quitó: era de
  preescolar.
- **Una zona es un color; un espacio es lo que se pinta.** La lámina agrupa en zonas lo que va del
  mismo color —las hojas, el cielo, el puente—, seis como mucho (`COLORING_MAX_SWATCHES`, las fichas
  que caben en 375 px). `coloringSpaces` las parte en espacios, uno por punto de `labelAt`, y cada
  uno se termina por su cuenta: así su número desaparece al pintarlo. Cada zona declara en `colors`
  los que tienen sentido para ella y al empezar se elige uno que no lleve ninguna otra; las listas
  tienen que dejar siempre uno libre. Los que no son cuestión de gusto (hojas verdes, mar azul, luna
  amarilla) están en `COHERENT_COLORS`, en `check:coloring`.
- **El dedo no tiene que apuntar fino.** Hay espacios de diez píxeles de ancho en un teléfono, así
  que al empezar un trazo `coloringSpaceNear` busca el espacio del color elegido que haya al alcance
  (`COLORING_TOUCH_SLACK`): tocar la línea o el de al lado no cuenta como error. En los espacios
  estrechos el punto lleva `small` y su número va más pequeño.
- **En Colorear se pinta arrastrando, con el grosor que se elija.** Un toque que
  rellenaba la zona entera convertía colorear en señalar, que es lo que ya hacen las
  lecciones de preguntas: ahora la mano trabaja, como en Trazos pero sin la exigencia de
  seguir un camino. Tres grosores (`COLORING_BRUSHES`) y no un deslizador, porque un
  deslizador pide un gesto fino y no se puede nombrar en voz alta ni leer con un lector de
  pantalla. **La pintura se recorta a la zona**, así que salirse no estropea el dibujo —es
  lo que permite pintar deprisa con el dedo, sin apuntar— y el color que no toca
  sencillamente no agarra: equivocarse nunca deja marca. **La zona la pinta entera la mano, y
  el juego no pone ni el último trozo.** Son dos cosas, y faltando cualquiera de las dos
  vuelve el salto a "pintado" justo al final:
  1. `coverageToFill` es 1 en los cinco escalones: una zona no se da por hecha hasta que no
     queda un punto de medida sin tapar.
  2. **Terminar una zona no la repinta.** Lo que queda a la vista son las pasadas, tal como
     salieron. Hubo dos épocas en que no era así: primero se rellenaba sola al llegar al
     70-85 %, y después, ya con el umbral en el 100 %, al taparse el último punto se
     borraban las pasadas y se rellenaba la zona de color plano —que es lo mismo visto desde
     fuera, porque ese relleno tapaba lo que la rejilla no medía—. La única que se rellena es
     la que se pinta **sin puntero**, de teclado o con lector de pantalla, donde no hay
     arrastre posible: `completeRegion` solo rellena con `flat`, y `flat` solo lo pasa
     `paintWithoutPointer`.

  Llegar al 100 % **no** pide pulso fino: la pintura va recortada, así que la mano barre por
  encima del contorno y de las zonas vecinas sin estropear nada. **Lo que se mide es el papel
  que se ve, y quien decide eso es la tinta, no una distancia.** Las zonas se meten unas celdas
  bajo la línea que las rodea (`COLORING_GROW`) para que entre el color y el contorno no asome
  un hilo blanco; ese reborde es suyo pero está tapado, y pedir que se tape lo que ya tapa la
  línea dejaría la zona imposible de cerrar. Por eso `coloringRegionSamples` recibe la rejilla
  de tinta y **no siembra ninguna celda que sea tinta, y sí todas las demás, incluidas las
  pegadas al contorno**. Hubo una versión que en vez de mirar la tinta apartaba la siembra una
  distancia fija del borde (`COLORING_SAMPLE_MARGIN`, 1,2): esa franja sin medir era justo la
  que se quedaba blanca —unos 5 px— al darse la zona por hecha, que es el mismo fallo que el
  relleno automático tapaba. El paso (`COLORING_SAMPLE_STEP`) decide **qué hueco se cuela** entre
  dos puntos, y por eso es una celda de `COLORING_GRID`: con 1 quedaban rayas blancas en los espacios
  estrechos. Y **el primer toque se dibuja como un punto**: un trazo de longitud cero no se pinta, y un
  espacio pequeño se daba por hecho quedándose en blanco.
  El umbral sigue viviendo por nivel en `COLORING_LEVELS`, aunque hoy valga lo mismo en los
  cinco, para que ablandar los de abajo sea cambiar un número. Lo que sí cambia al subir es
  que del 4 en adelante no hay pincel grueso, que con dos pasadas tapaba casi cualquier zona.
  `npm run check:coloring` impide que un escalón vuelva a rellenar solo, que dé una zona a
  medias por hecha, que la rejilla siembre sobre la tinta o se despegue de ella, que deje un
  hueco más ancho que el pincel fino, y que un escalón deje fuera el grosor de por defecto. La
  precisión cuenta **decisiones** —esta zona de este color, una sola vez por pareja
  (`coloringAttemptKey`)—, no pasadas: cobrar cada pasada haría que pintar bien con el
  pincel fino puntuara peor que pintar bien con el grueso. Lo pintado se mide con una
  rejilla de puntos sembrada por lámina y geometría de punto a segmento, no leyendo los
  píxeles del lienzo: `coloringGame.ts` no puede tocar el DOM porque `validate:content` lo
  compila sin él, así que `coloringRegionSamples` siembra sobre las mismas celdas de las que
  salen las zonas (`coloringRegionCells`) en vez de preguntarle al navegador punto por punto.
- **El dibujo de Colorear son tres capas sobre el mismo cuadrado.** Abajo un `<canvas>` con
  el papel y las pasadas de pincel, recortadas a su zona. Encima la imagen de la lámina,
  que es solo tinta: tapa el borde de la pintura, así que el color llega justo a la línea y
  el pincel no tiene que repintar nada alrededor. Arriba un SVG que **no recibe toques**,
  con los números y una zona enfocable por cada una: sin puntero no hay arrastre, así que
  activar una zona con el teclado la pinta entera y el juego sigue siendo jugable con lector
  de pantalla. La zona enfocable se marca con un velo de relleno y no con contorno: es una
  pila de franjas de la rejilla, y su contorno dibujaría cada franja.
- **Las láminas de Colorear son para adultos, con aire de vitral, y los espacios salen de la
  imagen.** Son PNG en `public/art/coloring/` con el `id` por nombre: tinta oscura sobre transparente,
  cuadrados, a 1024 px y con un 4 % de margen. Al cargar cada una, el cliente lee la tinta en una
  rejilla de 256 (`COLORING_GRID`) y `coloringRegionCells` hace el resto, sin DOM: cada espacio es el
  hueco cerrado que contiene su punto de `labelAt`, crece dos celdas bajo la línea para que no quede un
  hilo blanco, y lo que no contiene ningún punto es fondo. El punto va en el sitio más lejos de las
  líneas. Si cae en la línea o dos espacios comparten hueco, el juego lo avisa en la consola.
  La tinta se lee con `readInk`, que espera a `decode()` y repite si sale vacía: en iPhone, `onload` puede
  llegar antes de que la imagen se pueda dibujar, y sin tinta toda la lámina era una sola zona.
  **Al encargar una lámina** hay que pedir líneas de grosor uniforme, todo cerrado (un marco lo
  resuelve), ningún relleno negro y espacios grandes; con más de 65 espacios ya no se pinta en un
  teléfono. Los puntos no se escriben a mano: se sacan de la imagen buscando los huecos, y se revisa
  una muestra pintada antes de subirla. Las de hoy se generaron con ChatGPT el 2026-12-08.
- **Los colores que se enseñan no son los de la marca**: la paleta de la interfaz es pastel (`sky` es
  un celeste, `coral` un salmón) y sirve para la interfaz. Los de Tonos viven en sus propios SVG, y por
  eso el ejemplo de la introducción enseña el mismo archivo que la lección.
- **Lógica pura separada de la UI**: constantes, generación de rondas y cálculo de stats van en
  `src/lib/<juego>.ts`; el componente cliente solo orquesta fases y render.
- **Máquina de fases**: los juegos usan `type Phase = "intro" | "playing" | "results"`
  (Type Rush añade `"ready"`), con una sección JSX por fase. La ruta de preguntas tiene las
  mismas tres: entra por la explicación y la sesión —nivel guardado incluido— arranca al
  pulsar Comenzar, no al montar.
- **Instalable**: `manifest.ts` arranca en `/`, la portada, igual que el dominio. Es una
  decisión de producto tomada a propósito: la aplicación instalada enseña también la
  presentación y las puertas de cuenta, al precio de un toque más en "Continuar"
  cada vez. Por lo mismo **no** hay detección de `display-mode: standalone` que salte sola a
  Explore; añadirla desharía la decisión. La raíz se sirve con un 200, así que el icono abre
  sin redirects, y `id` coincide con ella: cambiarlo haría que el navegador la tomara por otra
  aplicación y dejara huérfana la ya instalada. El icono grande es el mismo `app/icon.png` que sirve de
  favicon; el de 192 vive en `public/`. Ninguno se declara `maskable`: el logo llega cerca del
  borde y una máscara circular le cortaría el birrete. iOS no lee `display` del manifest, así
  que el modo standalone en Safari depende de las metas `appleWebApp` de `layout.tsx`.
- **Explore tiene dos vistas y un filtro, y el panal sigue sin tocarse.** `HomeClient` enseña las
  mismas fichas como panal o como lista (`HexagonRow`), y la elección se recuerda en su propia
  clave (`bintuitive-explore-view`, en `exploreView.ts`). El panal es el valor por defecto porque
  es la identidad de BIntuitive; la lista existe para lo que el panal hace peor, que es leer
  nombres de corrido y encontrar rápido, y por eso ahí sí cabe la descripción.
  **La estrella de favorito solo está en la lista.** El panal enseña cuáles lo son pero no deja
  cambiarlo: son diez celdas grandes para que el toque se acierte sin apuntar, y meterle a
  cada una un segundo objetivo pequeño al lado trabaja justo en contra; además marcar favoritos
  es organizar, no jugar, y organizar es lo que hace la lista. El enlace y la estrella son **hermanos**, nunca uno dentro de otro.
  Los favoritos viven en `favorites.ts` con clave propia (`bintuitive-favorites`) y guardan
  **ids**: el panal se reordena y los nombres se traducen, pero el id es lo único estable, y uno
  que ya no exista se descarta al leer. `clearProgress()` no se los lleva, igual que no se lleva
  el idioma ni el perfil.
  El **filtro** de favoritos no se recuerda aunque la vista sí: volver a abrir la aplicación y
  encontrar solo tres fichas, sin saber por qué, es la mejor forma de pensar que se ha perdido el
  resto. Y el botón del filtro solo aparece cuando hay algún favorito, porque un filtro que no
  puede filtrar nada es un botón que lleva a una pantalla vacía.
  Con el filtro puesto el panal se calcula **para las fichas que se enseñan**, no para diez:
  `honeycombLayout` ya sabe repartir cualquier cantidad y es a él a quien hay que preguntarle, no
  a una rejilla escrita a mano.
- **El panal es Explore**: la barra inferior tiene exactamente tres destinos (Home, Progress,
  Profile) y Home es el panal, servido desde `/explore`. Un enlace que dentro de la
  aplicación signifique "volver al principio" apunta a `EXPLORE` de `src/lib/routes.ts`, nunca
  a `/` ni a `/hexagons`. La portada, `/signin`, `/signup` y `/forgot-password` **no** llevan
  barra inferior: quien las ve todavía no ha entrado, y se sale de ellas por su botón de volver.
- **`/hexagons` sigue viva y no redirige**: sirve la misma pantalla con un 200 desde
  `src/app/hexagons/page.tsx`, con `canonical` a `/explore`. Durante meses `/` devolvió un 308
  permanente hacia `/hexagons`, y ese salto vive en la caché del navegador de cualquiera que ya
  haya abierto la aplicación: hacer que `/hexagons` redirija encadenaría `/` guardado →
  `/hexagons` → destino y podría cortar con "demasiadas redirecciones". No convertirla en
  redirect mientras esa caché pueda existir. Quien la tenga guardada entra directo al panal sin
  ver la portada, que es el mal menor: ya es alguien que juega. `BottomNavigation` la lleva como
  `legacyHref` para encender la pestaña de quien entre por ahí, y `AppShell` la cuenta como ruta
  principal. La raíz tampoco redirige: sirve la portada con un 200.
- **Rutas de juego no llevan AppShell**: `AppShell` solo envuelve el panal (`/explore` y su
  dirección anterior `/hexagons`), `/progress` y `/profile`. Un juego se envuelve en
  `<GameShell>`, que
  pone el `<main>`, el encabezado común (casa a Explore —que pregunta si hay partida en curso—,
  ayuda y `<MuteButton />`), la pantalla de introducción, la ayuda y la confirmación de
  salida. `GameShell` no tiene nada que ver con `AppShell`; la salida de un juego siempre es
  el panal.
- **Una sola explicación por juego**: el objeto `intro` que recibe `GameShell` es la única
  fuente de contenido, y de ahí salen tanto la pantalla previa a jugar como la ayuda. No
  escribir una segunda explicación en ningún sitio: divergirían.
- **Los resultados hablan el mismo idioma visual**: cada actividad enseña sus propias métricas
  —estrellas en las lecciones, estadísticas en los juegos—, pero la tarjeta (`ResultStat`, con
  un `tone` por juego) y el par de botones del final (`ResultActions`: repetir y volver al
  panal) se definen una sola vez. No duplicar esos botones en un juego nuevo.
- **Dos superficies, la misma plantilla**: los juegos independientes usan `GameShell` entero.
  La ruta de preguntas tiene encabezado propio (marca, estrellas, pie con progreso y salida
  con confirmación), así que usa `GameShell` solo en su fase `intro` —allí la casa no
  pregunta nada porque aún no hay sesión— y coloca `<GameHelp>` en su propio encabezado. Lo
  que explica cada categoría vive en la tabla `CATEGORY_INTRO`, indexada por `slug` y
  comprobada por TypeScript con `satisfies`: si se añade una categoría sin sus textos, el
  build falla. `GameShell`, `GameIntro` y `GameHelp` no saben qué categorías existen.
- **La dificultad se elige, no se mueve sola.** Lo hacen **los siete juegos independientes**, sin
  excepción. **Todos tienen cinco escalones**, y no menos: el modelo guarda hasta 5 y
  `unlockedAfterSession` cuenta hasta 5, así que un juego de tres dejaría el desbloqueo topado a
  mitad del modelo. Los juegos que no daban para cinco por contenido **crecen cambiando de
  mecánica**, como ya hacía Colorear, y cada uno tiene su tabla:
  - **Agilidad visual**: de 4 a 12 símbolos por carta, y desde el cuarto girados y reescalados
    —reconocer una forma no es reconocer un dibujo—. El cuarto repite las nueve del tercero y
    solo cambia la presentación, para que ese salto no pase inadvertido.
  - **Word Scramble**: los tres tramos de longitud del banco, y luego **letras que no son de la
    palabra** —dos en el cuarto, tres en el quinto—; el quinto además esconde el dibujo y deja la
    pista, que el botón de escuchar lee.
  - **Sopa de letras**: el tablero crece hasta 10 columnas y ahí se para, porque más no se ve en
    un móvil; del cuarto en adelante entran más palabras y **la lista deja de decir cuáles son**
    (`hideWords`), diciendo solo qué es cada una y cuántas letras tiene.
  - **Type Rush**: empieza por palabras sueltas en minúscula y va añadiendo **teclas**
    —mayúsculas y signos— antes que longitud.
  - **Puente de palabras**: tres mecánicas en un juego. Del 1 al 3 se unen parejas
    palabra-traducción (4 con dibujo, 6 con dibujo, 6 sin dibujo y con verbos); el 4 deja de
    enseñar la palabra y hay que **oírla** y elegir qué significa; el 5 pasa a **frases**, que se
    arman ficha a ficha con dos de sobra. Se practica **el idioma contrario al de la interfaz**
    (`targetLanguage`), así que sirve a los dos públicos sin un ajuste más. Una ficha que no toca
    se rechaza al momento, por eso **cada frase del banco admite un solo orden** y va sin
    puntuación ni mayúscula inicial —la pone la pantalla—; `validate:content` lo comprueba. Es
    el juego de **BIntuitive Plus** (`plus: true` en `categories.ts`): lleva candado donde Plus se
    vende y lo juega todo el mundo donde no (ver la convención de Plus).
    La voz dice la palabra en el idioma que se practica: `AudioButton` acepta `speechLanguage`
    y `useSpeakAfterSound` recibe ese idioma, no el de la interfaz.

  Subir el tamaño cuando ya no da más es lo que **no** hay que hacer.
  **La duración solo cuenta como dificultad en Type Rush**, y es la única excepción: lo que ahí se
  mide son pulsaciones por minuto y sostener la precisión es parte de la destreza. En un juego de
  mirar o de buscar, una sesión más larga solo cansa.
  El selector de los cinco escalones es **uno solo**, `LevelPicker`, y cada
  juego lo coloca en su introducción por la prop `beforeStart` de `GameShell` —que **no** va
  dentro de `intro` a propósito: `intro` es lo que la ayuda vuelve a enseñar encima de una
  partida en curso, y un selector ahí invitaría a cambiar de dificultad a mitad de sesión—.
  Elegido el escalón, queda fijo hasta el final. Al terminar, cada juego valora la sesión de 0 a
  3 con su propia función (`tracingSessionStars` por la media de estrellas de cada trazo,
  `memorySessionStars` y `coloringSessionStars` por la precisión), y dos estrellas abren el
  siguiente escalón con
  `unlockedAfterSession`, que solo sabe subir. Abandonar no llega a guardar, así que no
  desbloquea nada. Las estrellas de la sesión se enseñan con `SessionStars`, siempre aparte de
  las marcas del juego, para que no se lean como la misma cuenta. "Jugar otra vez" vuelve a la
  introducción y no relanza la partida: es la única forma de elegir el nivel que se acaba de
  abrir. `npm run check:tracing`, `npm run check:memory` y `npm run check:coloring` protegen estas
  reglas en esos tres, y **`npm run check:levels`** en los que entraron después. Ese es uno solo
  para varios juegos a propósito: los tres primeros protegen además su propia geometría —el
  tablero, la forma del camino, el reparto del color— y por eso tienen script propio; los demás
  comparten lo que hay que proteger, que es la escala, y un comando por juego dejaría la
  verificación del proyecto en una lista que ya nadie corre entera.
- **Un solo escritor de sesiones**: `recordSession`, en `storage.ts`, tiene las reglas que no
  pueden cambiar de un juego a otro —escalón elegido, desbloqueo, mejor valoración, una sesión
  cada vez—. Cada juego solo aporta cómo se juntan **sus** marcas (`saveTracingResult`,
  `saveMemoryResult`). Existe en un solo sitio para que, cuando E3 separe destreza, actividad y
  dominio por grado, cambie una función y no nueve.
- **Ayuda no es reiniciar**: la ayuda se superpone a la partida y no toca `phase`. Volver a
  `"intro"` reiniciaría ronda, tablero, letras colocadas y estadísticas. Un juego con reloj
  pasa `onOverlayOpenChange` y usa `useClockPause`: leer la explicación no puede costar tiempo.
- **Salir de una partida pregunta**: `GameShell` recibe `confirmExit` —`phase === "playing"`
  en los seis juegos— y con él la casa deja de ser un enlace y pasa a ser un botón que abre
  `ExitDialog` con `variant="game"`. En `intro` y en `results` no hay nada que perder y sale
  directa. La ruta de preguntas tiene encabezado propio y usa el mismo `ExitDialog` con su
  `variant` por defecto, el de lección. No hay un segundo diálogo de salida.
- **Con algo superpuesto la partida está quieta**: vale igual para la ayuda y para la
  confirmación de salida. Las esperas cortas de un juego van por `useGameTimers` (`later`, no
  `setTimeout` suelto), y `onOverlayOpenChange` las congela y las reanuda con el tiempo que
  les faltaba. Un `setTimeout` propio seguiría corriendo detrás del overlay y cambiaría la
  carta, la palabra o el tablero mientras quien juega lee o decide.
- **La voz nunca arranca sola**: en iOS SpeechSynthesis solo habla como consecuencia directa
  de un gesto, así que el audio de la introducción es un botón, no una reproducción
  automática. `AudioButton` comprueba `isMuted()` en los dos caminos.
- **Paleta**: tokens `@theme` en `globals.css` — `cream` (fondo), `sun`/`sunsoft` (marca),
  `sky`/`skysoft`, `mint`/`mintsoft` (acierto), `coral`/`coralsoft` (error), `berry`/`berrysoft`, `ink`.
  El acierto de las lecciones es menta con el canto grueso de los botones y la abeja de la
  marca, y su confeti son celdas del panal en estos colores, no emoji.
  Botones con `border-b-8` + `active:scale-95` + `active:border-b-4`.
- **Accesibilidad**: `aria-label` en cada control, emoji siempre `aria-hidden="true"` acompañado
  de texto o label; objetivos táctiles `min-h-12` o más.
- **Las partidas llenan la tableta**: el iPad es el primer dispositivo, y un tablero con tope
  fijo en rem (`26rem`, `32rem`) se quedaba en la mitad de arriba con la otra mitad vacía.
  Desde 640px los tableros tienen topes amplios y los limita el alto libre de la ventana
  (`.memory-board`, `.coloring-board`, `.word-search-board`, el tablero de Trazos), las
  secciones de juego se centran en vertical, y en las lecciones la pregunta va pegada a sus
  respuestas. Un contenedor flexible centrado se encoge a su contenido: si un tablero usa
  `min(100%, …)`, su columna necesita `w-full` o el 100% se resuelve contra casi nada.
- **Letra amable, no de panel de control**: nada de `font-mono` (los números van en Baloo con
  `tabular-nums`, que no baila con el reloj) ni de etiquetas diminutas en mayúsculas
  espaciadas dentro de los juegos; quien juega puede estar aprendiendo el idioma y leer despacio, y esas
  etiquetas quedaban además por debajo de 4.5:1. Las etiquetas van en minúscula normal, a
  `text-ink/70` como mínimo. La única excepción son las letras de juego (sopa, fichas).
- **Las tipografías van en el repositorio, no en Google Fonts**: Baloo 2 y Bricolage Grotesque
  se cargan con `next/font/local` desde `src/app/fonts/` (corte latino, variables). Con
  `next/font/google` el build las descargaba al compilar, y el 2026-11-15 una respuesta rara de
  Google tumbó dos despliegues seguidos con un código que compilaba en local. No volver a
  `next/font/google`. Licencia OFL: ver `src/app/fonts/README.md`.
- **Movimiento reducido**: `globals.css` tiene una regla global que cambia `pop`, `enter` y
  `fade-up` por un fundido corto y para sacudidas, bailes y confeti. Una animación nueva
  tiene que entrar en esa regla.
- **Sonido**: `playCorrectSound` / `playWrongSound` / `playTapSound` / `playCelebrationSound`;
  todos respetan `isMuted()` internamente, no hay que comprobarlo.
- **Preferencias**: idioma, sonido y tamaño de texto son globales y cada una tiene su clave
  propia en `localStorage` (`bintuitive-language`, `bintuitive-muted`, `bintuitive-text-size`),
  separadas del progreso educativo. Se editan en un único sitio, `AppMenu` (el menú de la
  cabecera), y **no se enseñan en ningún otro**: `Profile` las listaba en solo lectura y era
  ruido, porque el menú está en todas las pantallas. La verdad sigue en `localStorage`:
  `storage.ts` avisa a quien se suscriba y `useMuted` / `useTextSize` leen con
  `useSyncExternalStore`, así que no hay un segundo estado que pueda desincronizarse.
- **El perfil no es la cuenta, pero viaja con ella**: `src/lib/profile.ts` guarda nombre, avatar
  y fecha de inicio en su propia clave (`bintuitive-profile`). La tarjeta de
  "Cuenta" de `Profile` es la única que sabe de la sesión: con qué correo se ha entrado y
  cerrar sesión o borrarla. El avatar se guarda por `id`, no por emoji: el dibujo puede cambiar y quien eligió
  zorro debe seguir teniendo zorro. `Profile` solo enseña estrellas y lecciones —las dos
  métricas globales— y enlaza a `/progress` para el detalle, en vez de copiarlo.
- **Tamaño de texto**: escala los tokens `--text-*` de Tailwind desde `[data-text-size]` en
  `<html>`. **Nunca** tocar el `font-size` de `html`: movería el panal, los tableros y todo lo
  calculado contra el viewport. La geometría es inmune porque dimensiona su letra con
  `text-[clamp(...)]`, que compila a un valor literal; si un elemento cuyo tamaño es parte de
  la mecánica necesita letra, debe usar un valor arbitrario, no `text-lg`.
- **Sin dependencias nuevas**: el proyecto depende de Next/React y de `@supabase/supabase-js`, que
  entró el 2026-11-15 con las cuentas y va fijado a una versión exacta. Nada de librerías de
  animación, estado o UI, ni otro SDK de Supabase (`@supabase/ssr` sobra: no hay servidor).
  **Capacitor** (`@capacitor/core`, `@capacitor/android` y `@capacitor/cli`, fijados a 8.6.0)
  entró el 2026-11-22 para la app de tienda; cada plugin nativo que se añada después es una
  dependencia más y se decide como tal. La primera es `@revenuecat/purchases-capacitor` (15.1.0,
  fijada), que entró el 2026-12-06 para cobrar Plus, y la segunda `@capacitor-community/admob`
  (8.5.1: la 9 pide Capacitor 9), el mismo día para los anuncios. Esta deja abiertas las versiones
  de dos librerías de Android, que están fijadas en `android/variables.gradle`.
- **BIntuitive Plus lo cobra la tienda y lo cuenta RevenueCat.** Todo pasa por `src/lib/plus.ts`;
  nada más importa su paquete. Reglas:
  - **Cada tienda tiene su build**: `npm run build:store` es Android y `npm run build:store -- ios` es
    iPhone (`IS_IOS_APP`), con sus claves (`NEXT_PUBLIC_REVENUECAT_IOS_KEY`, `appl_`, y
    `NEXT_PUBLIC_ADMOB_IOS_INTERSTITIAL`). Un `out/` no vale para las dos. Un texto que nombre Google
    Play necesita su versión en `iosMessages` (`i18n.tsx`): Apple rechaza la app si no.
  - **Solo existe donde se puede comprar** (`SHOWS_PLUS`): la app de tienda construida con
    `NEXT_PUBLIC_REVENUECAT_ANDROID_KEY` (la pública, `goog_`; nunca la `sk_`). En la web y sin la
    clave no hay `/plus`, ni tarjeta en Perfil, ni candados.
  - **El precio y los días gratis los dice la tienda**, nunca un texto: cambian con el país y quien
    ya gastó su prueba no tiene otra. En el panel de RevenueCat el derecho se llama `plus` y la
    oferta actual lleva un paquete **mensual**; con otros nombres la app no los encuentra.
  - **No se guarda quién pagó**: RevenueCat recuerda la última respuesta y funciona sin conexión.
    Tampoco se le dice quién es la persona, así que Plus va con la cuenta de Google Play y no con
    la de BIntuitive; borrar la cuenta no cancela la suscripción y el diálogo lo avisa.
  - **Plus regalado**: una cuenta de BIntuitive que esté en `plus_grants` tiene Plus sin pagar
    (`plusGrant.ts`). Es para quien revisa la app en la tienda, que no compra suscripciones: la
    cuenta de revisión de Google es `aumdevel+google@gmail.com`. Las filas solo se añaden a mano en
    Supabase; la aplicación lee la suya y nada más.
  - Un juego de Plus lleva `plus: true` en `categories.ts` **y** su ruta dentro de `<PlusGate>`:
    lo primero pinta el candado y lo segundo es lo que cierra.
  - **No activarlo sin los anuncios**: la pantalla promete "sin anuncios". `legal.ts` ya cuenta las dos
    cosas desde el 2026-12-08, y dice que solo pasan en la app de Android.
- **Los anuncios salen entre partidas y nunca con Plus.** Todo pasa por `src/lib/ads.ts`. Reglas:
  - **Solo existen en la app de tienda con `NEXT_PUBLIC_ADMOB_ANDROID_INTERSTITIAL`** (`SHOWS_ADS`).
    El identificador de la app (el de la virgulilla) va aparte, en `strings.xml`, y ya es el de
    BIntuitive; `build:store` no deja construir si los dos son de cuentas distintas, salvo con el
    bloque de prueba de Google, que funciona con cualquier app. Los dos bloques, el de prueba y el
    de verdad, están en `.env.example`.
  - **Salen en `ResultActions`**, donde terminan todas las partidas: uno por partida terminada y,
    al cerrarlo, la oferta de Plus (`PlusAfterAd`), que se rechaza con un toque. Lo decidió el dueño
    del proyecto; no volver a espaciarlos por cuenta propia. Salen **al pulsar** uno de los dos
    botones, no solos sobre los resultados: un toque sin querer en un anuncio es motivo para que
    AdMob cierre la cuenta. Abandonar una partida no cuenta.
  - **Nadie espera por un anuncio**: se carga de antemano y, si no está listo, se sigue jugando.
  - **El consentimiento va antes de pedir el primero** y lo gestiona Google, al llegar al panal
    (`AdsStarter`). Donde se preguntó, Perfil ofrece cambiarlo. A quien tiene Plus no se le pregunta.
  - **Nunca pulsar anuncios de verdad para probar**: se prueba con el bloque de prueba de Google, que
    está en `.env.example`.
- **La app de tienda es el build de tienda dentro de Capacitor**, en el mismo repositorio.
  `npm run build:store` (`scripts/buildStore.cjs`) pone `NEXT_PUBLIC_BUILD_TARGET=store`, y con
  esa variable `next.config.ts` exporta estático a `out/`: `output: "export"`, una carpeta por
  ruta (`trailingSlash`), imágenes sin optimizar y **sin redirects**. La web, sin la variable,
  no cambia: sigue con servidor y con todos sus redirects. `npm run app:sync` construye y copia
  `out/` al proyecto `android/`; `npm run app:android` lo abre en Android Studio. Los archivos
  viajan dentro de la app y no se carga la web de internet: así se juega sin conexión y Apple
  no la rechaza por ser "una web empaquetada" (regla 4.2). `appId` es
  `com.aumcrsp.bintuitive` (`capacitor.config.ts`) y no se puede cambiar tras publicar. Todo
  lo que se añada a la app tiene que exportarse estático: nada de route handlers ni server
  actions, y una ruta de metadatos nueva lleva `export const dynamic = "force-static"` como
  `manifest.ts`. Y por `trailingSlash`, allí `usePathname()` devuelve `/explore/`: toda
  comparación con una dirección de `routes.ts` pasa por `normalizePath`. Sin eso la app de tienda
  salía sin cabecera ni barra inferior, y en la web no se notaba.
- **Lo que se sube a Google Play va firmado con una clave que no está en el repositorio.** Vive en
  `~/.bintuitive` (`upload-key.jks` y `signing.properties`, con la contraseña) y la crea una sola vez
  quien la guarda, con `node scripts/createUploadKey.cjs`. Nunca leer, enseñar ni copiar esos dos
  archivos. En un computador nuevo se copian a mano; sin ellos todo compila, pero la versión de
  publicación sale sin firmar y Google la rechaza. El archivo que se sube sale de `npm run app:sync`
  y `gradlew bundleRelease` (desde `android/`), en `android/app/build/outputs/bundle/release/`.
  **Cada subida necesita un `versionCode` mayor** que la anterior, en `android/app/build.gradle`.
- **El gesto Atrás de Android lo contesta la página** (`backGesture.ts`, `BackGesture` y
  `MainActivity.java`; sin plugin). Primero lo que esté abierto encima, que se apunta con
  `useBackHandler`: los paneles con `useFocusTrap` ya lo traen, una partida pregunta si se quiere
  salir y el registro vuelve al paso anterior. **Algo nuevo que se abra encima de una pantalla
  tiene que apuntarse**, o Atrás se llevará la pantalla entera. Si no hay nada abierto se vuelve a
  la pantalla anterior con `nextTrail`, que no es el historial del navegador: salir de un juego
  navega al panal, y con el historial Atrás volvería a entrar en él. Desde la portada, la app
  pasa a segundo plano.
- **En la app de tienda el hueco de las barras del sistema lo deja Capacitor**, fuera de la página:
  por eso ese build usa `viewport-fit=auto` y la web `cover`. Con `cover`, las pantallas sin
  `AppShell` quedaban debajo de la hora y la batería. En iPhone Capacitor no lo hace: lo de arriba y los
  lados los aparta `SafeAreaViewController` (`SceneDelegate.swift`), y ese build sí pide `cover` para
  dejar el hueco de abajo con `env(safe-area-inset-bottom)`. Los iconos de esas barras van siempre en
  oscuro (`SystemBars.style`), porque la aplicación es clara también en modo noche.
- **Cuentas con Supabase, desde el navegador**. Todo pasa por `src/lib/account.ts`; nada más
  importa el cliente para la cuenta, así que añadir Google es una función más ahí. Reglas:
  - **Sin las dos variables no hay cuentas y la puerta queda abierta**, solo para poder desarrollar:
    `build:store` se niega a construir sin ellas, y en Amplify están puestas.
    `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` (plantilla en `.env.example`) son
    públicas por diseño —lo que protege los datos es RLS—; la `service_role` no entra nunca en
    la aplicación.
  - **Sin conexión manda la sesión guardada** (`readStoredSession`). El token dura una hora, y sin red
    el cliente de Supabase contesta "no hay sesión" aunque siga guardada: dejaría fuera a quien abre
    la app en un avión. Si el servidor la rechaza de verdad, el cliente la borra y entonces sí se sale.
    Por lo mismo, cerrar sesión (`closeSession`) la olvida en el dispositivo aunque el servidor no
    conteste. Cualquier cambio aquí se prueba en modo avión con el token caducado.
  - **La sesión vive en `bintuitive-auth`**, clave propia: `clearProgress()` no la toca y
    cerrar sesión no borra progreso, perfil ni preferencias.
  - **El progreso viaja con la cuenta.** Los juegos guardan en el dispositivo como siempre y no saben
    nada de la nube: `storage.ts`, `profile.ts` y `favorites.ts` avisan por `saveMeta.ts`, y
    `cloudSync.ts` lee la fila de `player_saves`, la junta y la sube. `cloudSave.ts` es quien junta, sin
    red, y sus reglas son: **juntar nunca quita** (gana el nivel más alto y la mejor marca, así que da
    igual el orden y repetirlo), una marca que va con su escalón se junta con él (`PAIRED_BEST`), y lo
    único que sí quita es borrar el progreso a propósito, que lleva fecha (`resetAt`) para que no
    vuelva desde otro aparato. Las preferencias y las palabras recientes son de cada aparato y no suben.
    Lo guardado tiene dueño (`claimDevice`): si entra otra cuenta, lo de la anterior se aparta y vuelve
    con ella. Nunca se espera por la nube para jugar, salvo unos segundos la primera vez que una cuenta
    entra en un aparato. **Algo nuevo que deba viajar** se añade a `CloudSave`, a `mergeSaves` y a
    `check:sync`, y se cuenta en Privacidad. Una app antigua conserva los juegos que no conoce
    (`toUpload`) y no toca una copia con `version` mayor: subir `CLOUD_SAVE_VERSION` deja sin
    sincronizar a quien no actualice, así que solo si cambia la forma.
  - **En la app de tienda la sesión va en IndexedDB y no en `localStorage`** (`sessionStore.ts`),
    para que la copia de seguridad de Android guarde el progreso sin las llaves de la cuenta:
    copia archivos enteros y `localStorage` es uno solo. Las reglas (`res/xml/backup_rules.xml` y
    `data_extraction_rules.xml`) incluyen **solo** `localStorage`. Nada secreto se guarda ahí, y lo
    que deba sobrevivir a un cambio de teléfono, sí.
  - **Solo mayores de 18, dos veces.** `validateBirthdate` lo para en la pantalla; el disparador
    de `supabase/migrations/` lo vuelve a comprobar al crear la fila de `profiles`, porque la
    API de Supabase se puede llamar sin pasar por la pantalla. Un alta por Google no traerá
    fecha: ese día el disparador tiene que dejarla pendiente y la aplicación pedirla.
  - **El registro es una conversación de cuatro pasos** (nombre, fecha de nacimiento, correo,
    contraseña): la abeja pregunta en un bocadillo, una celda del panal por paso, y desde el
    segundo llama por el nombre. Cada paso se valida al pulsar Continuar, no mientras se
    escribe. No hay "repetir contraseña": el campo trae mostrar/ocultar. La fecha son tres
    casillas numéricas en el orden del idioma (mes-día-año en inglés, día-mes-año en español),
    no un `<input type="date">`.
  - **El alta se confirma con un código de seis cifras, no con un enlace** (`EmailCodeScreen`,
    `verifyEmailCode`). Un enlace se abre donde quiere el lector de correo —en el teléfono,
    dentro de su propio navegador— y la sesión se quedaba ahí; el código se escribe en la
    pantalla que lo pidió. Una sola casilla con `autoComplete="one-time-code"`, que se envía
    sola al llegar a la sexta cifra. La plantilla "Confirm signup" de Supabase usa `{{ .Token }}`
    y "Email OTP Length" tiene que valer `EMAIL_CODE_LENGTH` (6). `/auth/callback` se queda para
    los correos con enlace ya enviados y como bienvenida tras acertar el código.
  - **Recuperar la contraseña va igual, con la misma pantalla** (`EmailCodeScreen` con
    `purpose="recovery"`, `verifyRecoveryCode`): correo, código y contraseña nueva en
    `/reset-password`, sin salir de la aplicación. Su plantilla es "Reset password"
    (`supabase/templates/reset-password.html`). Lo que distingue los dos usos está en la tabla
    `PURPOSE`; no hacer una segunda pantalla de código.
  - **Los errores se traducen por `code`, nunca por el mensaje** (`describe` en `account.ts`),
    y "recuperar contraseña" contesta igual exista o no la cuenta.
  - **`/auth/callback` y `/reset-password` no van en la lista de `IOS_CHROME_VIEWPORT_RECOVERY`**
    aunque se abran desde fuera: esa recuperación recarga la página, y la sesión llega en la
    dirección del enlace. Antes de añadirlas, comprobar en Chrome de iOS que la sesión sobrevive
    a esa recarga.

## Cómo agregar un juego nuevo

1. `src/lib/<juego>.ts` — tipos, constantes (rondas, duración, penalizaciones), generación de
   rondas y cálculo de estadísticas. Sin React.
2. `src/app/game/<id>/page.tsx` — server component con `metadata` (`"<Nombre> · BIntuitive"`).
3. `src/app/game/<id>/<Nombre>Game.tsx` — `"use client"`, fases intro/playing/results.
   Todo el render va dentro de `<GameShell intro={{ image, title, goal, howTo, example }}
   showIntro={phase === "intro"} startLabel onStart />`, y los hijos son solo las fases de
   juego y resultados: el encabezado, la introducción y la ayuda ya vienen dadas. El
   `example` es un componente propio del juego, pequeño y estático, definido al final de su
   propio archivo como los demás ayudantes de presentación; `GameIntro` solo lo enmarca y
   nunca sabe de qué juego es.
4. `src/data/categories.ts` — añadir el id al union de `GameHexagon["id"]` y una entrada en
   `gameHexagons` (nombre y descripción **en español**, `image` con su dibujo en
   `public/art/hexagons/`, `href: "/game/<id>"`). La introducción toma ese mismo dibujo con
   `image: hexagonImage("<id>")`.
   Con eso el juego ya aparece en el panal: **no hay ningún índice de juegos que actualizar**.
5. `src/data/localization.ts` — añadir la entrada en inglés a `englishHexagons` (el `Record` es
   exhaustivo sobre `Hexagon["id"]`: si falta, TypeScript falla).
6. `src/lib/i18n.tsx` — añadir todas las claves nuevas a `messages.en` **y** `messages.es`
   (el tipo `MessageKey` sale de `en`, así que faltar en `es` rompe el build).
7. **El panal no se toca.** Las posiciones de cada hexágono las calcula `src/lib/honeycomb.ts`
   a partir del índice y del número de columnas (dos en móvil, tres en tableta y cuatro en
   escritorio), igual que el `aspect-ratio` de la rejilla: añadir una entrada en
   `gameHexagons` basta, sin una sola línea de CSS. Las fichas son todas amarillas a
   propósito —colorearlas por familia se probó y se descartó: el panal es de miel— y las
   separa un hueco de 2px entre celdas.
8. `README.md` — actualizar features, estructura y el conteo de hexágonos.
9. `npm run build` para validar tipos y contenido.

Al mover o renombrar una ruta de juego, añadir su `redirect` en `next.config.ts`: la app está
publicada y hay enlaces vivos. Ya hay precedentes ahí (`/worlds`, `/categorias`, `/games`, todos
al panal de la raíz). Un redirect `permanent` se queda meses en la caché del navegador: antes de
darle la vuelta a uno, comprobar que no se cierra un ciclo con el que ya está publicado —es justo
lo que obliga a `/hexagons` a servir la página en vez de redirigir.

## Skills de diseño: en qué orden se usan

En `.claude/skills/` hay cinco skills de diseño instaladas (ignoradas por git:
son herramienta, no código de BIntuitive). Se solapan entre sí, así que el
orden importa — sin él darían consejos contradictorios sobre la misma
pantalla. Para cualquier trabajo visual, en este orden y **solo los pasos que
la tarea necesite**:

1. **`ui-ux-pro-max`** — decide el sistema: paleta, tipografía, escala,
   densidad, patrón de interacción. Trae un buscador propio
   (`scripts/search.py`, Python, sin red) con paletas y guías por tipo de
   producto. Es el único que decide; los demás aplican lo que este fije.
2. **`frontend-design`** — implementa la pantalla con ese sistema ya decidido.
   Empuja hacia lo distintivo y en contra del aspecto de plantilla.
3. **`impeccable`** — refina lo ya implementado: detalle, jerarquía,
   espaciado, microinteracciones, acabado. Entra **después** de que exista
   algo que pulir, nunca antes; si se invoca sobre una pantalla sin sistema
   decidido, rehace decisiones del paso 1.
4. **`web-design-guidelines`** (Vercel) — audita accesibilidad, responsive y
   usabilidad. Es revisión, no diseño: sus hallazgos se arreglan, no se
   discuten con el paso 1.
5. **`webapp-testing`** — comprueba en un navegador que funciona de verdad.
   **No puede ejecutarse hoy**: sus scripts necesitan Playwright para Python,
   que no está instalado y se decidió no instalar. Para probar se usa el panel
   de navegador de Claude Code, que no necesita nada.

Tres reglas para que no se contradigan entre sí:

- **La paleta, la tipografía y el espaciado los decide una sola vez el paso 1**,
  y los demás trabajan dentro de lo que fijó. Si el paso 4 encuentra un
  problema de contraste, se corrige el token del sistema, no la pantalla
  suelta.
- **Impeccable refina, no rediseña.** Donde proponga cambiar paleta o
  tipografía, manda el paso 1.
- **Ninguna de las cinco manda sobre lo que ya está decidido en este
  documento.** Los tokens de `globals.css`, el panal, la regla de que una
  opción nunca lleva escrita su respuesta, los colores de enseñanza frente a
  los de la marca: eso es producto, no estilo, y una recomendación genérica de
  cualquier skill que lo contradiga se descarta.

Impeccable trae además cuatro subagentes en `.claude/agents/` y sus hooks en
`.claude/settings.json`, que corren su motor en SessionStart, **tras cada
Edit/Write** y en Stop. El motor es un binario propio que se descargó a
`~/.impeccable/bin/` —fuera del proyecto— la primera vez que se usó. Su
telemetría está apagada con `IMPECCABLE_NO_TELEMETRY` y `DO_NOT_TRACK` en el
`env` de ese mismo `settings.json`. Para quitarlo todo: borrar esas tres cosas
y la carpeta `~/.impeccable`.

## Cosas a tener en cuenta

- **Progress solo enseña lo que ya está guardado.** `/progress` lee `getProgress()` y no
  persiste nada nuevo: resumen, nivel por actividad, mejores marcas y las últimas sesiones.
  Ya no hay ninguna actividad sin métricas: los siete juegos independientes guardan. Añadir una
  métrica a esa pantalla empieza por guardarla, no al revés —Agilidad visual y Type Rush
  empezaron a aparecer ahí el día que empezaron a guardar, no antes—.
- **`getProgress()` devuelve siempre un objeto nuevo.** `saveSession` y las dos de palabras
  escriben sobre lo que devuelve, así que compartir una constante vacía la ensuciaría en la
  primera partida de un dispositivo sin datos.
- **El documento es el que se desplaza.** `.app-shell` es un bloque con
  `min-height: 100svh`, el encabezado y la barra inferior son `position: sticky` y el contenido
  crece con su contenido. **No volver a `height: 100dvh` + `overflow: hidden` + hijos
  `position: fixed` con un scroll interior**: en iOS los elementos fijos se colocan contra el
  viewport de disposición, que no encoge cuando el navegador enseña sus barras, y el resultado
  era encabezado cortado, barra inferior flotando sobre una franja vacía y scroll congelado
  hasta recargar. `svh` y no `dvh` para dimensionar: el viewport pequeño es el único que no
  cambia mientras se desplaza, así que nada se redimensiona bajo el dedo. El script temprano
  `IOS_CHROME_VIEWPORT_RECOVERY` cubre otro fallo de Chrome/iOS: al abrir otra vez un enlace desde
  una aplicación, el `WKWebView` puede conservar un inset nativo que no aparece en `scrollY`, en
  `visualViewport` ni en los rectángulos del DOM. La primera entrada reciente se registra en
  `localStorage`. **Su lista de rutas hay que mantenerla al mudar una pantalla**: cubre las que se
  abren desde fuera —la portada, `/explore`, su dirección anterior `/hexagons`, `/progress` y
  `/profile`—, y nunca las de juego, a las que se llega desde dentro. `/explore` le faltaba: el
  panal se mudó ahí y la lista se quedó nombrando solo `/hexagons`, así que la recuperación
  llevaba meses sin correr en la pantalla de entrada. Toda entrada nueva de CriOS muestra
  `.bintuitive-ios-booting`: en la primera se
  funde con la aplicación después de `load`; una entrada posterior espera 1,5 s para que Chrome
  termine de animar sus barras y recarga una vez, conservando la marca hasta que el documento
  corregido está listo. Así el layout desplazado nunca se pinta y `sessionStorage` evita el
  bucle. El lienzo completo de `WKWebView` puede moverse aunque un elemento use `fixed` y `svh`,
  por lo que el logo permanece transparente durante esa fase: el fondo uniforme absorbe el
  movimiento y la marca aparece, sin animación, solo después de que el lienzo se estabiliza. El
  metadato `google=notranslate` impide además que el panel redundante de traducción
  cambie esos insets durante la apertura. No sustituirlo por altura `100vh` permanente: esa
  diferencia es la franja vacía bajo la barra.
- **Los overlays se montan en el `body`**, con `createPortal`: el menú de ajustes, la ayuda de
  los juegos y `ConfirmDialog`. Un antepasado con `filter` o `backdrop-filter` convierte
  `position: fixed` en relativo a ese antepasado, así que un panel escrito
  dentro del encabezado se mediría contra una franja de 60px. Desde el `body` se mide contra la
  ventana en cualquier motor, y con `z-[60]` queda por encima del encabezado y de la barra
  inferior, que son `z-index: 50` y si no se pintarían sobre el diálogo y seguirían pulsables.
  Por lo mismo, los altos del marco (`--app-header-height`, `--app-navigation-height`) viven en
  `:root` y no en `.app-shell`: desde el `body` no se heredarían.
- **Texto largo en español antes que letra pequeña**: las etiquetas de tarjeta envuelven con
  `break-words` y `leading-snug`, y el espaciado entre letras de las mayúsculas se reserva para
  `sm:`. En un móvil de 360px una tarjeta crece a lo alto; nunca se aprieta el texto ni se
  reduce la escala.
- **Arrastrar es un gesto de puntero, no de scroll**: la sopa de letras, Trazos y Colorear
  escuchan `pointerdown` / `pointermove` / `pointerup`, que cubren ratón, dedo y Apple Pencil
  con el mismo código, y llaman a `setPointerCapture` para que el trazo siga aunque el dedo se
  salga del tablero. Su contenedor lleva `touch-action: none` (`.word-search-board`,
  `.tracing-board`, `.coloring-board`): sin eso el navegador se queda el gesto vertical como
  scroll y no llega ni un `pointermove`. Colorear además pide los puntos intermedios con
  `getCoalescedEvents`: el Pencil va más rápido que la pantalla, y sin ellos una curva sale a
  trompicones.
- **Un solo diálogo de confirmación**: `ConfirmDialog` (título, descripción, confirmar,
  cancelar, `destructive`), con Escape y devolución del foco. `ExitDialog` es una capa fina
  sobre él, con una tabla de textos por `variant` (`lesson` y `game`) y un único destino, el
  panal. No crear un modal nuevo para la siguiente confirmación.
- **Borrar progreso**: `clearProgress()` quita solo `bintuitive-progress` y apunta la fecha, con lo que
  se borra también en la cuenta y en los demás aparatos. Nunca
  `localStorage.clear()`: las preferencias, el perfil, los favoritos y la vista de Explore viven
  en sus propias claves y no se tocan. Quien borra su progreso no pide cambiar de idioma, ni
  dejar de llamarse como se llama, ni perder los juegos que tenía a mano.
- **El espejo de la versión 1 se recorta al tope que ese campo siempre tuvo.** Word Scramble y la
  sopa guardan en los dos modelos, y su `level` antiguo nunca pasa de 3
  (`WORD_SCRAMBLE_LEGACY_MAX_LEVEL`, `WORD_SEARCH_LEGACY_MAX_LEVEL`): el código anterior da por
  inválido cualquier número por encima y lo **degradaría a 1**, así que escribir ahí el 5 que hoy
  se puede alcanzar castigaría justo a quien más ha jugado si alguna vez se revierte el
  despliegue. Guardar un 3 lo deja en lo más alto que el juego de entonces sabía decir.
- `storage.ts` modela el progreso de **categorías** (`levelByCategory`), el de Word Scramble
  (`wordScramble`), el de Word Search (`wordSearch`) y el de Trazos (`tracing`), cada uno en su
  propio campo opcional y sin compartir datos. `visual` y `typing` nacieron ya en el modelo nuevo
  y **solo** escriben ahí: no tienen campos de la versión 1 ni puente al que dar de comer. Parejas
  (`memory`) sí, pero **solo en el modelo nuevo**: no guardaba nada antes, así que no tiene
  campos de la versión 1 ni puente. Su mejor tiempo se guarda con el escalón en que se hizo
  (`fastestLevel`): tres parejas se terminan en un tercio del tiempo que ocho, y sin el nivel
  repetir el primero dejaría un récord imbatible.
  Trazos es el único que acumula —ejercicios, estrellas e intentos— y lo hace con
  `saveTracingResult`, que recibe lo que pasó en una sesión y suma sobre lo guardado; el juego
  no tiene que leer antes para escribir después. Sus estrellas son suyas y no tocan
  `totalStars`. Cuántos niveles tiene Trazos lo sabe `tracingGame.ts` y solo él: `storage.ts`
  guarda el nivel tal cual y el juego lo recorta con `clampTracingLevel` al empezar, para no
  repetir el número en dos sitios. Para añadir persistencia a un
  juego, extender `Progress` con un campo opcional y normalizarlo al leer, como hacen
  `normalizeWordScramble` y `normalizeWordSearch`: `getProgress` debe tolerar el campo
  ausente en datos ya guardados.
- **Los juegos de palabras recuerdan lo que ya salió** para no repetirlo entre partidas:
  `wordScrambleRecent` y `wordSearchRecent`, dos listas de ids separadas (de la más antigua a
  la más reciente) que no son progreso y por eso no pasan por `byGrade`. Cuántas se recuerdan
  lo sabe cada lib (`WORD_SCRAMBLE_RECENT_LIMIT`, `WORD_SEARCH_RECENT_LIMIT`) y `storage.ts`
  las guarda tal cual. Se escriben al sacar cada palabra o tablero, no al terminar: lo visto
  ya se vio aunque se abandone. Al elegir, **el nivel pesa más que la novedad**: una palabra
  reciente del nivel pedido va antes que una nueva de otro nivel, y entre recientes vuelve
  primero la más antigua. `validate:content` exige palabras suficientes por nivel para que
  eso casi nunca haga falta.
- **El progreso tiene dos modelos vivos, y es temporal.** `Progress` guarda a la vez los campos
  de la versión 1 —`levelByCategory`, `wordScramble`, `wordSearch`, `tracing`— y el modelo nuevo
  `byGrade`, con la dificultad 1-5, el desbloqueo y las marcas tipadas de cada actividad. Las
  lecciones siguen escribiendo **solo** en los campos de la versión 1; **Trazos, Word Scramble y
  Word Search ya escriben en los dos a la vez**, con exactamente los mismos totales, que es lo que
  impide que la proyección les sume una sesión dos veces o les duplique marcas; y **Parejas,
  Colorear, Agilidad visual y Type Rush escriben solo en el nuevo**, porque nacieron después y no
  tienen campos antiguos que mantener. Los dos de palabras
  tenían tres niveles y tienen cinco: sus escalones 1 a 3 son los tres de antes, idénticos, así
  que el nivel guardado se proyecta tal cual y nadie pierde lo que tenía abierto; y su espejo de
  la versión 1 guarda lo desbloqueado **recortado a 3** (`legacyWordLevel`), porque el código
  anterior lee cualquier otro número como un 1. `projectLegacyProgress`
  proyecta lo antiguo sobre `byGrade` en **cada lectura**, no una vez, que es lo que impide que
  los dos modelos discrepen. La dirección es siempre 1 → 2 y un dato antiguo **nunca** rebaja uno nuevo:
  las marcas se juntan por su mejor valor, el desbloqueo y las estrellas solo suben, y lo que el
  modelo antiguo no sabía medir llega como `null` y no borra nada. Todo el progreso anterior vive
  bajo la clave `unassigned`, que no es un grado: atribuirlo a cualquiera de ellos sería
  inventarle un nivel a quien no lo ha elegido. Cuándo se puede retirar el puente está escrito sobre
  `projectLegacyProgress`, y `npm run check:migration` es lo que lo protege: si se toca el
  progreso, ese comando tiene que seguir en verde.
- **Campo heredado**: `Progress.wordPuzzle` es el nombre que tenía Word Scramble antes de
  distinguirlo de la futura sopa de letras. `getWordScrambleProgress` lo lee como respaldo y
  las escrituras van solo a `wordScramble`; el campo antiguo se conserva por si se revierte
  el despliegue. No escribir en él desde código nuevo.
- **Nombres de los juegos de palabras**: son dos juegos distintos y no deben mezclarse.
  `scramble` (Word Scramble / Ordena la palabra) es *ordenar las letras de una palabra*;
  `search` (Word Search / Sopa de letras) es *encontrar palabras en una cuadrícula*. Cada uno
  tiene su id, su ruta (`/game/word-scramble` y `/game/word-search`), su lib, su banco de
  palabras y su prefijo de claves i18n (`scramble*` y `search*`). Nunca reutilizar el prefijo
  genérico `word*` para ninguno de los dos, ni compartir banco o progreso entre ellos.
- Lo único compartido entre los dos juegos de palabras es `letters.ts` (`getWordLetters`) y
  `useSpeakAfterSound`. Cualquier otra cosa en común es señal de acoplamiento. Ya no comparten
  `nextLevel`: desde que el nivel se elige en `LevelPicker`, ninguno lo mueve a mitad de
  partida.
- **Los juegos de palabras crecen cambiando de mecánica a partir del 4.** No caben palabras
  más largas en un móvil, así que el banco distingue el **largo** de la palabra (`tier`, 1-3) del
  **escalón** (1-5), y cada tabla (`WORD_SCRAMBLE_LEVELS`, `WORD_SEARCH_LEVELS`) dice de qué
  largos saca cada escalón. En Word Scramble el 4 añade dos letras que no son de la palabra y el 5
  tres, y además esconde el dibujo: queda la pista, que el botón de escuchar lee en vez de la
  palabra. En Word Search el 4 y el 5 enseñan en la lista el dibujo y un hueco por letra en vez de
  la palabra escrita, ordenados por largo para no soplar la primera letra.
- **Los bancos siguen separados**, y así deben seguir por ahora: preguntas (`questions.ts` en
  español + `localization.ts` en inglés), Word Scramble y Word Search (bilingües, cada uno el
  suyo, sin correspondencia entre idiomas), frases de Typing, símbolos de Visual, dibujos de
  Parejas, ejercicios de Trazos y las parejas de idiomas de Puente de palabras —el único banco
  donde cada entrada **es** una correspondencia entre los dos idiomas—. El de Trazos tiene la forma de una fila de base de datos
  —id, nivel, categoría, salida, destino y tipo de camino— justamente para que mañana pueda
  venir de una: lo único que habría que cambiar es de dónde sale la tabla, no el juego. No hay banco
  central y no toca unificarlos hasta que estén decididos los niveles del público adulto y
  llegue el PowerPoint revisado.
- **`npm run validate:content`** comprueba las invariantes que cada banco ya asume: ids únicos,
  `answerId` existente, traducciones inglesas presentes y sin huérfanas, NFC y alfabeto por
  idioma, longitud de palabra compatible con su nivel o con el tamaño de su tablero, forma de
  camino compatible con el nivel que dice tener en Trazos, contenido suficiente para formar
  una sesión, que cada opción tenga algo que enseñar, que el `imageSrc` que dice tener exista
  de verdad en `public/art/` —la ruta se escribe a mano y una errata deja la opción invisible
  en producción— y que el inglés no le ponga etiqueta a una opción que en español no la lleva. Compila sin `lib: ["DOM"]` a propósito: el validador solo alcanza contenido puro,
  así que un banco no puede acabar importando código de navegador. Es estructural y tarda menos de dos segundos: no genera
  tableros ni simula partidas. Compila con `tsconfig.validate.json` a `.content-check/`
  (ignorado) y ejecuta con un resolutor mínimo del alias `@/`, porque `tsc` lo deja tal cual en
  la salida. Al añadir contenido, ejecutarlo antes de `npm run build`.
- Ningún juego independiente suma a `totalStars` ni a `sessions`: esas métricas son de las
  lecciones de preguntas y `/progress` solo muestra esas.
- `speech.ts` (Web Speech API) lo usan la ruta `/game` de preguntas, los dos juegos de
  palabras —que pronuncian la palabra encontrada o completada—, Parejas, que dice el nombre
  del dibujo al descubrir una pareja, y Trazos, que dice la palabra de la figura al terminar el
  camino. Trazos además la enseña escrita con su traducción pequeña debajo, y la locución va
  en el idioma de la interfaz: la voz se elige por idioma, y decir Dog con voz española no
  enseña a pronunciar nada. Nadie programa esa locución a
  mano: se usa `useSpeakAfterSound`, que ya trae el retraso tras el sonido de acierto (el
  `AudioContext` de `sounds.ts` se traga la voz si arrancan a la vez), la comprobación de
  `isMuted()` al disparar y no al programar, una sola locución pendiente a la vez y el corte al
  desmontar. Su `cancel()` entra en el `clearTimers` del juego, así que empezar sesión, cambiar
  de idioma, abrir la ayuda o salir callan lo pendiente. Es la única cosa que comparten Word
  Scramble y Word Search además de `getWordLetters`, y lo comparten porque el problema es de
  iOS, no de la mecánica.
- Los comentarios existentes en el código están en español; mantener ese idioma en el código.
