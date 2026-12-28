# BIntuitive en iPhone y iPad

Guía para llevar la app al App Store desde un Mac. La lee Claude cuando alguien escribe
**"hola iPhone"** (ver CLAUDE.md). Escrita el 27 de diciembre de 2026 desde Windows: **nada de iOS se
ha compilado todavía**, así que lo que diga Xcode manda sobre lo que diga esta guía.

Se marca `[x]` al terminar cada cosa, con la fecha. No lleva ninguna clave: el repositorio es público.

## Qué hacer al leer "hola iPhone"

1. Leer esta guía entera y `PENDIENTES.md`.
2. `git fetch` y ponerse en la rama **`app/ios`**. Si ya existe en GitHub, `git switch app/ios` y
   `git pull`; si no, crearla desde `app/capacitor` al día. Si hay cambios sin guardar, preguntar antes.
3. Decir en dos líneas en qué fase vamos y qué toca, y **empezar por la primera casilla sin marcar**.
4. Hacer todo lo que no dependa de una persona. Al llegar a algo que sí (una contraseña, un pago, una
   cuenta, un permiso del Mac), parar y pedirlo en pasos cortos y sencillos: quien pregunta no
   tiene por qué saber de Xcode.
5. Al cerrar una fase: verificar, marcar las casillas y preguntar si se hace commit y push a `app/ios`.

Reglas que no cambian:

- **Nunca subir a `main` directamente**: se publica solo en la web. Se une con un pull request.
- **La web y Android tienen que seguir igual.** Lo de iPhone se añade al lado, no encima.
- **Capacitor se queda en la 8.6.0**, aunque exista la 9. Los plugins están elegidos para la 8.
- Contraseñas, códigos y pagos los escribe la persona, nunca Claude.
- **Hasta tener la cuenta de Apple de la empresa, solo el simulador.** No elegir en Xcode un equipo
  personal ("Personal Team") con `com.aumcrsp.bintuitive`: el identificador podría quedar registrado a
  nombre de esa persona y luego la empresa no podría usarlo.

## Fase 0 · Preparar el Mac

- [x] macOS y Xcode. Capacitor 8 pide **Xcode 26 o superior**. Xcode 26.0 a 26.3 funciona desde macOS
      Sequoia 15.6; Xcode 26.4.1 a 26.6, desde Tahoe 26.2; Xcode 27, desde Tahoe 26.6. Se instala desde
      la App Store y se abre una vez para que baje el simulador de iOS.
      Hecho con macOS 15.8 y Xcode 26.3, bajado de developer.apple.com: la App Store ya solo ofrece el
      27. (27 de diciembre de 2026)
- [x] `xcode-select -p` tiene que señalar a Xcode.app, no solo a las Command Line Tools. (27 de diciembre de 2026)
- [x] Node 24 (mínimo 22). CocoaPods no hace falta: Capacitor 8 usa Swift Package Manager.
      (27 de diciembre de 2026)
- [x] `npm ci`. (27 de diciembre de 2026)
- [x] GitHub: la persona entra con su cuenta (`gh auth login`), que necesita permiso de escritura. (27 de diciembre de 2026)
- [x] Identidad de git según CLAUDE.md: preguntar si los commits van a nombre de JuanFCast o de quien
      usa el Mac, y configurarla solo en este repositorio (sin `--global`).
      Queda a nombre de JuanFCast. (27 de diciembre de 2026)
- [x] `.env.local`, copiado de `.env.example`, con **solo las dos de Supabase**. La persona pega los valores.
      Las de RevenueCat y AdMob de Android se dejan **vacías**: hoy el código las usaría también en iPhone.
      (27 de diciembre de 2026)
- [x] Comprobar que todo parte bien: `npm run lint`, `npm run build` y `npm run build:store`.
      (27 de diciembre de 2026)

En el Mac, `.claude/launch.json` llama a `python` en `bintuitive-store`; allí suele ser `python3`.
Las skills de diseño (`.claude/skills/`) no viajan con git y para esto no hacen falta.
La clave de firma de Android tampoco: no copiarla al Mac.

## Fase 1 · Que se abra en el simulador (no necesita cuenta de Apple)

- [x] `npm install --save-exact @capacitor/ios@8.6.0`. (27 de diciembre de 2026)
- [x] En `package.json`, junto a los de Android y sin cambiarlos: `app:sync:ios`
      (`npm run build:store -- ios && cap sync ios`) y `app:ios` (`cap open ios`). (27 de diciembre de 2026)
- [x] `npm run build:store` y `npx cap add ios`. La carpeta `ios/` va en git; sus copias de `out/` y lo
      compilado, no. Revisar `.gitignore` y que ESLint no entre ahí. (27 de diciembre de 2026)
- [x] `Info.plist`, **antes de abrirla por primera vez**: `GADApplicationIdentifier`. Sin él, la librería de
      AdMob cierra la app al arrancar aunque no haya anuncios. De momento, el de prueba de Google para
      iOS: `ca-app-pub-3940256099942544~1458002511`. (27 de diciembre de 2026)
- [x] Compilar y abrir en un simulador de iPhone y en uno de iPad: iPhone 17 y iPad (A16), los dos con
      iOS 26.3 (27 de diciembre de 2026). En el simulador los emojis salen como "?": le falta el archivo
      de la fuente de Apple, no es de la app. Comprobarlo en un aparato real.
- [x] Icono (1024 × 1024, sin transparencia) y pantalla de arranque en crema (`#f5f4ee`), a juego con Android.
      Vistos en el iPhone 17. El arranque salía **negro**: iOS no dibuja una imagen de arranque de más de
      25 MB en memoria, y la de 2732 × 2732 ocupaba 30. Ahora el crema lo pone `LaunchScreen.storyboard` y la
      imagen es solo el logo. iOS guarda el fallo: tras cambiarla, reiniciar el simulador. (27 de diciembre de 2026)
- [x] Bordes de la pantalla: hora, isla dinámica y barra de inicio. El build de tienda usa
      `viewport-fit=auto` porque en Android el hueco lo deja Capacitor (`layout.tsx`); **en iOS hay que
      comprobarlo**, en las pantallas con `AppShell` y en las que no lo tienen.
      No lo dejaba: ahora lo de arriba lo aparta `SafeAreaViewController` (`SceneDelegate.swift`) y la
      página pide `cover` para lo de abajo. Bien en el iPhone 17 y en el iPad (A16), en vertical y en
      horizontal. En el iPad, con la app en una ventana, los botones de cerrar y minimizar tapaban el de salir
      de los juegos: ahora se les deja su franja (`topGuide`). (27 de diciembre de 2026)
- [x] Recorrerla entera: entrar, jugar a cada juego, teclado del registro, girar el iPad, cerrar y volver
      a abrir con la sesión puesta, y jugar sin conexión.
      En el iPhone 17 (27 de diciembre de 2026): entrar, teclado, cerrar y volver a abrir, y los juegos menos
      Viajes y Cálculo mental (mismo motor que Tonos) y Agilidad visual (se abre, pero sus símbolos son emojis).
      Colorear pintaba fuera de su zona: corregido en `ColoringGame.tsx` (`readInk`).
      En el iPad (A16), el mismo día: los once hexágonos, casi todos también en horizontal, girando a mitad de
      partida sin perder nada, y la sesión sigue al reabrir.
      Sin conexión, en el iPad: se abre con la sesión puesta, también caducada (reloj de la página adelantado dos
      horas); una lección de Tonos entera se guarda, sigue al reabrir y sube a la cuenta al volver la red. Se cortó
      solo el tráfico de la página, así que el modo avión se repite en un aparato real en la fase 4.
      Por mejorar, también en la web: en horizontal la lámina de Colorear se queda a la mitad con hueco a los
      lados (Sopa de letras ya pone su lista al lado), y para empezar un juego hay que deslizar un poco.
- [ ] Voz y sonido, pintar con el dedo en Colorear y Pulso, y arrastrar en Sopa de letras. El simulador
      no basta: se repite en un aparato real en la fase 4.

## Fase 2 · Código de Plus y anuncios para iPhone (tampoco necesita la cuenta)

- [x] `src/lib/buildTarget.ts`: hoy `REVENUECAT_KEY` y `ADMOB_INTERSTITIAL` leen solo las variables de Android.
      Añadir `NEXT_PUBLIC_REVENUECAT_IOS_KEY` (empieza por `appl_`) y `NEXT_PUBLIC_ADMOB_IOS_INTERSTITIAL`,
      y elegir según la plataforma. `out/` es el mismo para las dos: o se decide al abrir la app
      (`Capacitor.getPlatform()`) o cada build lleva solo las suyas. Cuidado con `SHOWS_PLUS` y `SHOWS_ADS`,
      que se usan al dibujar la página exportada: no puede haber un desajuste al hidratar.
      Decidido: cada build lleva solo lo suyo (`IS_IOS_APP`, con `npm run build:store -- ios`). (27 de diciembre de 2026)
- [x] `scripts/buildStore.cjs`: valida `goog_` y el `strings.xml` de Android. Hacer lo mismo con las de iOS
      y su `Info.plist`, sin aflojar lo de Android. Añadir las variables nuevas a `.env.example`. (27 de diciembre de 2026)
- [x] `src/lib/plus.ts`, probado con respuestas simuladas; falta con Apple de verdad (fase 4) (27 de diciembre de 2026):
      - Los días gratis salen de `defaultOption.freePhase`, que **solo existe en Google Play**. En iOS
        están en `introPrice`, y si a la persona le tocan se pregunta con
        `checkTrialOrIntroductoryPriceEligibility`. Sin esto la pantalla no anunciaría la prueba.
      - `PLAY_SUBSCRIPTIONS` es la dirección de Google; la de Apple es
        `https://apps.apple.com/account/subscriptions`.
- [x] Textos: las claves `plus*` de `src/lib/i18n.tsx` nombran Google Play en los dos idiomas (precio,
      cancelar, comprar, errores, borrar cuenta). En iPhone tienen que decir App Store o Apple: **Apple
      rechaza una app que nombre la tienda de la competencia**. Buscar "Google Play" y "Android" en `src/`.
      Están en `iosMessages` (`i18n.tsx`); queda `legal.ts`, más abajo. (27 de diciembre de 2026)
- [x] `src/lib/ads.ts`: el permiso de seguimiento de Apple (ATT), después del consentimiento de Google y
      antes del primer anuncio, con `trackingAuthorizationStatus` y `requestTrackingAuthorization` del
      mismo plugin. Decir que no tiene que dejar jugar igual, y con Plus no se pregunta.
      Escrito el 27 de diciembre de 2026; falta verlo en el simulador.
- [x] `Info.plist`: `NSUserTrackingUsageDescription` en inglés y español, y `SKAdNetworkItems` con la lista
      actual de Google. El español está en `es.lproj/InfoPlist.strings`. (27 de diciembre de 2026)
- [ ] Probar con el bloque de prueba de Google para iOS, `ca-app-pub-3940256099942544/4411468910`. **Nunca
      pulsar un anuncio de verdad.**
- [ ] `src/data/legal.ts`: habla de "la app de Android" en anuncios, Plus, copias de seguridad e
      identificadores. Añadir iPhone, Apple y iCloud en los dos idiomas y mover `LEGAL_UPDATED`. Se
      publica cuando salga la app de iPhone, no antes: el texto dice lo que la aplicación hace hoy.
- [ ] Copia de seguridad: en Android la sesión queda fuera (`sessionStore.ts`), pero esas reglas no existen
      en iOS. Mirar si iCloud copia IndexedDB y decidir cómo dejar la sesión fuera.
- [ ] Verificar: lint, `npm run build`, `validate:content`, todos los `check:`, y que el build de Android sigue
      saliendo igual.

## Fase 3 · Cuentas (las hace el dueño; empezar cuanto antes)

- [ ] **Apple Developer Program**, como organización, a nombre de AUM Creative Specialists LLC (99 dólares
      al año). Pide número D-U-N-S; quizá la empresa ya lo tenga por Google Play Console. Tarda días.
- [ ] Invitar al equipo el Apple ID de quien usa el Mac, con acceso a certificados. No compartir contraseñas.
- [ ] App Store Connect: acuerdo de apps de pago, banco y datos fiscales. Sin él no se pueden probar compras.
- [ ] Pedir el Small Business Program, que baja la comisión.
- [ ] Registrar `com.aumcrsp.bintuitive` y crear la app. **El identificador no se puede cambiar después.**
- [ ] Suscripción mensual de Plus, a 1,99 dólares, con 7 días gratis. Colombia, con su precio.
- [ ] RevenueCat, en el proyecto BIntuitive que ya existe: añadir la app de App Store, conectarla con Apple y
      poner su producto en el derecho `plus` y en el paquete mensual de la oferta `default`. A `.env.local`
      va solo la clave pública `appl_`; la clave de Apple (`.p8`) nunca entra en el repositorio.
- [ ] AdMob: añadir la app de iOS y su bloque intersticial, y cambiar el `GADApplicationIdentifier` de prueba por
      el de verdad.

## Fase 4 · TestFlight y App Store

- [ ] Elegir el equipo de la empresa en Xcode, subir la primera versión y probarla con TestFlight en un
      iPhone real y, si se puede, un iPad. Cada subida necesita un número de build mayor.
- [ ] Compra, prueba gratis, cancelar y "Restaurar compras" con una cuenta de prueba de Apple (Sandbox).
- [ ] Ficha en `store/apple/FICHA.md`, partiendo de `store/play/FICHA.md`: textos en inglés y español, capturas
      de iPhone y de iPad, etiquetas de privacidad, edad 18+ y contacto `aumsupport@aumcrsp.com`. Ni textos
      ni capturas pueden parecer infantiles, y no se nombra Android ni Google Play.
- [ ] Cuenta de BIntuitive para quien revisa, con Plus regalado en `plus_grants`, como la de Google.
- [ ] Notas para la revisión. Los tres motivos de rechazo más probables:
      - **5.1.1(v), cuenta obligatoria**: la justifica que el progreso se guarda en la cuenta y viaja entre
        aparatos. Si aun así la rechazan, la salida es abrir allí la entrada sin cuenta: lo decide el dueño.
      - **4.2, "una web dentro de una caja"**: los archivos van dentro y se juega sin conexión.
      - **Suscripción**: la pantalla de Plus enseña precio, duración, prueba gratis, Términos, Privacidad y
        Restaurar. Comprobarlo con los datos reales de Apple.
- [ ] Unir `app/ios` con un pull request, publicar los textos legales y enviar a revisión.
