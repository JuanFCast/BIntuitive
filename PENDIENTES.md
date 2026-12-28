# Pendientes antes de salir a las tiendas

Lista de lo que falta para publicar BIntuitive en Google Play y el App Store.
Se marca `[x]` al terminar cada cosa. Última revisión: 27 de diciembre de 2026.

**Lo de iPhone y iPad va aparte, paso a paso, en `IPHONE.md`.**

## 🔴 Te toca a ti (no se puede hacer desde el código)

- [x] **Correo de contacto**: `aumsupport@aumcrsp.com` (Google Workspace de la empresa), en
      Privacidad, Términos, la app y la ficha de las tiendas. Sustituyó a `aumadver@gmail.com`.
      (13 de diciembre de 2026)
- [x] **Cuenta de Google Play Console**: la empresa ya la tiene. (6 de diciembre de 2026)
- [ ] **Perfil de pagos en Google Play Console** (Manage account → Play apps settings → Payments
      profile). Ya existe, a nombre de AUM Creative Specialists LLC. Falta:
      - [x] Añadir la cuenta bancaria ("Add payment method"). (8 de diciembre de 2026)
      - [x] Cuenta bancaria aceptada: figura como principal y sin avisos. (8 de diciembre de 2026)
      - [x] Titular del banco: el depósito de prueba de Google llegó, así que se deja como está.
            (8 de diciembre de 2026)
      - [ ] Opcional: inscribirse en la comisión reducida (Associated developer accounts). A Plus no le cambia
            nada: en Estados Unidos toda suscripción paga 10 % más 5 % por cobrar con Google Play. Serviría
            para ventas que no sean suscripción. Pide declarar las demás cuentas de desarrollador.
      - [x] Datos fiscales: W-9 enviado por la empresa. (8 de diciembre de 2026)
      - [ ] Que Google lo apruebe: quedó "In review".
- [x] **Cuenta de AdMob** (gratis), para los anuncios. Creada con `aumdevel@gmail.com` y aprobada,
      con la app sirviendo anuncios. (15 de diciembre de 2026)
      - [x] Añadir la app de Android y crear el bloque intersticial "Fin de partida". (8 de diciembre
            de 2026)
      - [x] Mensaje de privacidad de Estados Unidos, "BIntuitive US" (Privacy & messaging → US state
            regulations), en inglés y español. **No borrarlo**: sin ningún mensaje publicado no sale
            ningún anuncio. El europeo solo hace falta si algún día se publica en Europa. (8 de
            diciembre de 2026)
      - [x] Datos de cobro: AdMob los da por completos. (8 de diciembre de 2026)
      - [x] App enlazada con su ficha de Google Play (diciembre de 2026). Hasta que AdMob la revise y la apruebe
            no sale ningún anuncio de verdad.
      - [x] App verificada (`app-ads.txt` incluido) con "Verify app" en AdMob → Apps → App settings. (14 de
            diciembre de 2026)
      - [x] AdMob aprobó la app: "Ready", con los anuncios activados. (15 de diciembre de 2026)
- [ ] **RevenueCat**, que lleva quién tiene Plus. A la app solo va la clave pública de Android (`goog_`), en
      `.env.local`.
      - [x] Cuenta creada con `aumdevel@gmail.com` y proyecto BIntuitive. (8 de diciembre de 2026)
      - [x] App de Google Play, producto `plus_monthly:monthly`, derecho `plus` y oferta `default` con el
            paquete mensual. (8 de diciembre de 2026)
      - [x] Correo de la cuenta confirmado. (8 de diciembre de 2026)
      - [x] Cuenta de servicio `revenuecat@bintuitive.iam.gserviceaccount.com` creada en Google Cloud
            (proyecto `bintuitive`, de `aumdevel@gmail.com`, sin facturación) y con permisos en Google Play.
            (8 de diciembre de 2026)
      - [x] Su llave JSON, guardada en RevenueCat. Es secreta: nunca al repositorio, y el archivo se borra del
            computador. (8 de diciembre de 2026)
      - [x] RevenueCat la da por válida ("Valid credentials"): ya se puede comprar. (8 de diciembre de 2026)
- [ ] **Cuenta de Apple Developer** ($99 al año). A nombre de AUM Creative Specialists
      LLC hace falta un número **D-U-N-S** (gratis, pero tarda días). Empezar ya.
- [x] **Revisión de `/privacy` y `/terms`**: no hay dinero para un abogado, así que el dueño decidió
      repasarlos con ChatGPT (13 de diciembre de 2026). Se aplicó lo que era texto: hash y no "cifrada",
      datos técnicos, venta e intercambio por publicidad, cookies y Do Not Track, derechos por estado y
      apelación, menores, borrado sin la app, incidentes, no es un producto médico, sin garantías, límite
      de responsabilidad, ley de Florida y la LLC identificada. Lo que pide cambiar la app va abajo.
- [ ] **Lo que la revisión legal pide a la app** (no bloquea la primera versión):
      - [ ] Aceptar Términos y Privacidad con una casilla al registrarse, guardando versión y fecha.
      - [ ] Guardar "mayor de edad" y la fecha de comprobación en vez de la fecha de nacimiento entera.
      - [ ] Frecuencia de anuncios: ChatGPT advierte que AdMob desaconseja un intersticial tras cada
            acción corta y propone uno cada 2-3 partidas o 120 s. El dueño decidió uno por partida;
            decidirlo de nuevo si AdMob lo marca.
      - [ ] Ligar la suscripción a la cuenta (App User ID de RevenueCat = id de Supabase) para restaurar y
            dar soporte; hoy va con la cuenta de Google Play.
      - [ ] Avisar en el diálogo de borrar cuenta si hay Plus activo, con enlace a Google Play.
      - [ ] Play Age Signals (Texas y, desde enero de 2027, California): revisar si hace falta integrarla.
      - [ ] Con Plus regalado, Perfil dice "Manage subscription" aunque no haya nada que gestionar.
- [ ] **Probar el borrado de cuenta** con una cuenta de prueba: Perfil → Cuenta →
      "Borrar mi cuenta", y comprobar que desaparece de Supabase → Authentication → Users.
- [ ] **Probar la voz del nivel 4 de Puente de palabras** en un teléfono real (en el
      navegador de pruebas no hay audio).
- [x] **Supabase se queda en el plan gratis**: decidido, no se paga. Contra la pausa por 7 días sin uso hay
      una llamada automática dos veces por semana (`keep-supabase-awake.yml`). (8 de diciembre de 2026)
- [x] **Sin copias de seguridad de la base**: decidido. El plan gratis no las hace y tampoco se sacan a mano.
      Si se dañara la base se perderían las cuentas. (8 de diciembre de 2026)
- [ ] **Correos de Resend**: el plan gratis envía 100 al día y 3.000 al mes, y cada alta gasta uno. Con
      la cuenta obligatoria ese es el tope de personas nuevas al día: pasar a un plan de pago antes de
      hacer publicidad. Mirar también el límite de correos por hora en Supabase (Rate Limits).

## 🟡 Limpieza

- [x] Quitar las dos variables `NEXT_PUBLIC_SUPABASE_*` de la app **aumcrsp** de Amplify
      (Virginia). Ahí no sirven; las buenas están en **BeeSmart** (Ohio). Comprobado el 22 de
      noviembre de 2026: ya no estaban, solo queda `SITE_URL`, que es de esa web.
- [x] Desconectar del repositorio el proyecto **beesmart** de Vercel, que no se usa y pone
      una marca roja o verde en cada commit. (22 de noviembre de 2026)

## 🔵 Construir

- [ ] **App de tienda con Capacitor**, en una rama (`app/capacitor`), sin tocar `main` hasta
      que la web siga funcionando igual.
      - [x] Build de tienda estático, Capacitor 8.6.0 y proyecto `android/` (rama
            `app/capacitor`).
      - [x] Instalar Android Studio y Java 21, compilar la app y abrirla en el emulador.
            (6 de diciembre de 2026)
      - [x] Icono y pantalla de arranque propios, e icono y gráfico destacado de Google Play en
            `store/play/`. (6 de diciembre de 2026)
      - [x] Ver el icono y el arranque en el emulador (Android 17). (6 de diciembre de 2026)
      - [x] El gesto Atrás ya no cierra la app: cierra lo que esté abierto, pregunta en una partida
            y vuelve a la pantalla anterior. (6 de diciembre de 2026)
      - [ ] **Probarla en un teléfono real** por USB: velocidad, sonido, voz y pintar con el dedo.
      - [x] Recuperar la contraseña con código de 6 dígitos, sin salir de la app. Publicado en la
            web, con la plantilla puesta en Supabase y probado con un correo real. (6 de diciembre
            de 2026)
      - [x] Enseñar las cuentas en el build de tienda: la primera versión sale con ellas.
            (6 de diciembre de 2026)
      - Apple rechaza las apps que son "una web dentro de una caja" (regla 4.2): los archivos
        van dentro de la app, se juega sin conexión una vez dentro y se siente nativa
        (vibración, icono y pantalla de arranque propios).
- [ ] **Ficha de cada tienda**: icono, capturas, descripción, formulario de datos ("Data
      safety" de Google, "Privacy labels" de Apple) y edad (18+). Como sale con cuentas, el
      formulario de datos declara nombre, correo y fecha de nacimiento, y las dos tiendas piden
      una cuenta de prueba para quien revisa la app. Con anuncios se declara además que la app los
      lleva y el identificador de publicidad que usa AdMob.
      - [x] Google Play: textos, capturas y respuestas de los formularios en `store/play/FICHA.md`.
            (6 de diciembre de 2026)
      - [x] Ficha copiada en Google Play Console, en inglés y en español de Estados Unidos (`es-US`), con icono,
            gráfico, capturas de teléfono y de tableta; categoría Educación, contacto y Privacidad. Declarados
            anuncios, ID de publicidad (publicidad, análisis y fraude) y "no" a gobierno, finanzas y salud.
            (8 de diciembre de 2026)
      - [x] Cuenta de BIntuitive para quien revisa: `aumdevel+google@gmail.com`, confirmada, con Plus regalado
            en `plus_grants` (Google no compra Plus para revisar). Su contraseña la guarda el dueño y solo se
            escribe en Google Play Console. (8 de diciembre de 2026)
      - [x] Probado en un teléfono con la versión 1.2: esa cuenta abre Puente de palabras sin pagar. (13 de
            diciembre de 2026)
      - [x] Contacto cambiado a `aumsupport@aumcrsp.com` en la ficha, Privacidad y Términos. (13 de
            diciembre de 2026)
      - [x] Público objetivo (solo 18+, con el bloqueo de menores), clasificación de contenido ("Para todos",
            con compras) y seguridad de los datos, guardados en Google Play. (13 de diciembre de 2026)
      - [x] Cuenta de revisión con su contraseña en Sign in details. (13 de diciembre de 2026)
      - [ ] App Store.
- [ ] **Adaptar el contenido a adultos**, antes de publicar. Google puede rechazar una app para mayores de
      18 que parezca infantil, y en Estados Unidos cuenta el contenido, no lo que digan los Términos. Los
      juegos se quedan; cambian los temas, las palabras y los dibujos.
      - [x] Lecciones nuevas (Viajes, Cálculo mental, Tonos), Trazos pasa a Pulso, pistas, frases y
            portada. (8 de diciembre de 2026)
      - [x] Once láminas nuevas de Colorear, su icono, y pintar por números desde el primer nivel.
            (8 de diciembre de 2026)
      - [x] Rehacer las capturas de Google Play, con una de Colorear. (8 de diciembre de 2026)
      - [ ] Quitar las claves de grado escolar (`pre-k` a `grade-3`, en `src/lib/grade.ts`).
- [ ] **Subir la app a Pruebas internas de Google Play**, con la pieza de pagos ya dentro: Google la
      pide para poder crear la suscripción.
      - [x] Versión de publicación firmada, probada en el emulador con una clave temporal.
            (8 de diciembre de 2026)
      - [x] Crear la clave de verdad y construir con ella el archivo que se sube. (8 de diciembre de 2026)
      - [ ] Guardar una copia de `upload-key.jks` fuera del computador.
      - [x] App creada en Google Play Console y versión 1 (1.0) enviada a Pruebas internas, sin anuncios ni
            Plus. La lista de quien prueba se llama "BIntuitive testers". (8 de diciembre de 2026)
      - [x] Instalada desde Google Play y probada por el dueño: funciona bien. Enlace, solo para los correos
            de la lista: https://play.google.com/apps/internaltest/4701671604750868817
            (8 de diciembre de 2026)
      - [x] Colombia añadida y aprobada: Privacidad tiene su sección de la Ley 1581 y Plus cuesta COP 7.000
            al mes (diciembre de 2026).
      - [x] Solo Estados Unidos. **Publicada en producción** con la versión 1.2: Google la aprobó y está
            en https://play.google.com/store/apps/details?id=com.aumcrsp.bintuitive (diciembre de 2026).
      - [ ] Google avisa que el código no está optimizado ("DEX code optimization", ofuscación 2 %) y pide
            arreglarlo antes de febrero de 2027: activar R8 (`minifyEnabled`) en la versión de publicación
            y probar que Capacitor, RevenueCat y AdMob siguen funcionando.
      - [ ] Google recomienda revisar el "edge-to-edge" en Android 15.
      - [x] Versión 2 (1.1) construida y firmada, con Plus, anuncios **de prueba** y los textos legales nuevos.
            (8 de diciembre de 2026)
      - [x] Probados en el emulador los anuncios de prueba, el candado de Puente de palabras y Perfil, con la
            cuenta de prueba. (8 de diciembre de 2026)
      - [x] Compras de prueba sin cobro para la lista "BIntuitive testers" (Manage account → License testing).
            (8 de diciembre de 2026)
      - [ ] Subirla a Pruebas internas y ver en un teléfono real lo que el emulador no puede sin cuenta de
            Google: el precio, la oferta de Plus después del anuncio y la compra.
      - Los avisos de Google sobre símbolos no se pueden quitar: son de una librería ajena, ya sin ellos.
- [ ] **Progreso en la nube**, ligado a la cuenta.
      - [x] El código, probado con dos aparatos, dos cuentas y cortes de red contra una base falsa.
            (8 de diciembre de 2026)
      - [x] Tabla `player_saves` creada en Supabase, con los permisos probados. (8 de diciembre de 2026)
      - [x] Probado con una cuenta real: jugar, borrar la copia del navegador y recuperarlo todo de la
            nube. (8 de diciembre de 2026)
      - [ ] Repetirlo con la app en un teléfono de verdad.
- [x] **Cuenta obligatoria para jugar**, también sin conexión una vez dentro. (8 de diciembre de 2026)
- La primera versión pública sale **con anuncios y con Plus** (decidido el 6 de diciembre de 2026),
  así que los dos puntos siguientes van antes de publicar.
- [ ] **Anuncios (AdMob)** al terminar cada partida y la oferta de Plus al cerrarlos, con el aviso
      de consentimiento y el permiso de seguimiento de iPhone.
      - [x] Android: anuncio tras cada partida, oferta de Plus al cerrarlo, consentimiento y ninguno
            con Plus, apagados hasta tener los identificadores. Probados en el emulador con los de prueba de Google.
            (6 de diciembre de 2026)
      - [x] Poner el identificador de la app en `strings.xml`. (8 de diciembre de 2026)
      - [x] Probado en el emulador con el identificador real y el bloque de prueba de Google: sale el
            anuncio al terminar, y el mensaje de privacidad simulando Estados Unidos. (8 de diciembre
            de 2026)
      - [x] Bloque de verdad en `.env.local`, dentro de la versión 1.2 (`versionCode` 3). Hasta que AdMob
            apruebe la app no sirve anuncios. No pulsar nunca uno de verdad. (13 de diciembre de 2026)
      - [x] `app-ads.txt` en `public/`, servido en https://bintuitive.aumcrsp.com/app-ads.txt (la web de la
            ficha de Google Play). (13 de diciembre de 2026)
      - [ ] iPhone, con su permiso de seguimiento.
- [ ] **Plus a $1,99 al mes** con 7 días gratis (RevenueCat): sin anuncios + Puente de
      palabras con candado, pantalla de suscripción y "Restaurar compras".
      - [x] Pantalla, candado, compra y restaurar, apagados hasta tener la clave. Probados en el
            emulador con respuestas simuladas. (6 de diciembre de 2026)
      - [x] Suscripción `plus_monthly` creada y activa en Google Play: plan `monthly` a US$1.99 y oferta
            `free-trial-7-days` para quien nunca la tuvo. (8 de diciembre de 2026)
      - [ ] Ponerle el nombre y las ventajas en español, cuando la ficha tenga esa traducción.
      - [ ] Conectarla con RevenueCat, poner la clave y hacer una compra de prueba de verdad.
- [ ] **Actualizar Privacidad y Términos el mismo día** que entren anuncios o pagos, y mover
      `LEGAL_UPDATED`.
- [x] **Copia de seguridad de Android**: guarda el progreso, el perfil, los favoritos y los ajustes,
      y deja fuera la sesión. Probado copiando, reinstalando y recuperando. (6 de diciembre de 2026)
- [ ] **Pantalla de créditos y licencias** dentro de la app: fuentes (OFL, ver
      `src/app/fonts/README.md`) e iconos (Twemoji, CC BY 4.0).

## ⚪ Producto (no bloquea, pero las tiendas comparan contenido y edad)

- [ ] Que las lecciones de preguntas guarden en `byGrade` como los juegos (decidir si
      mantienen la dificultad adaptativa o pasan al selector de niveles).
- [ ] Iniciar sesión con Google (Google no da la fecha de nacimiento: hay que pedirla
      después de entrar y ajustar el disparador de `profiles`).

## ✅ Hecho

- [x] Cuentas con Supabase, registro en 4 pasos, solo mayores de 18.
- [x] Correo propio con Resend (`no-reply@bintuitive.aumcrsp.com`), sin caer en spam.
- [x] Activación con código de 6 dígitos.
- [x] Borrar la cuenta desde Perfil.
- [x] Privacidad (`/privacy`) y Términos (`/terms`), en los dos idiomas.
- [x] Puente de palabras, el juego de Plus.
- [x] Tipografías dentro del proyecto (el build ya no depende de Google Fonts).
