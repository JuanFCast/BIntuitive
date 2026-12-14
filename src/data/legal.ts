import type { Language } from "@/lib/language";

/**
 * La política de privacidad y los términos de uso.
 *
 * Tienen que decir la verdad de lo que hace la aplicación hoy, no lo que hará:
 * las tiendas los comparan con lo que declara su formulario de datos, y quien
 * los lee decide con ellos. Por eso, **al cambiar qué datos se guardan, a quién
 * se envían o qué se cobra, se cambia aquí y se mueve `LEGAL_UPDATED`**. Los
 * anuncios y la suscripción solo existen en la app de Android, y la web comparte
 * estos textos: por eso dicen en cuál de las dos pasa cada cosa.
 *
 * No lo ha revisado un abogado: el 2026-12-13 se repasó con ChatGPT (leyes de
 * privacidad de EE. UU., renovación automática, normas de Google Play) y se
 * aplicó lo que era texto. Lo que pedía cambiar la app (aceptar los términos con
 * una casilla, guardar solo "mayor de edad" en vez de la fecha, menos anuncios)
 * está en PENDIENTES.md. **Solo se escribe aquí lo que la app ya hace.**
 */

export const LEGAL_ENTITY = "AUM Creative Specialists LLC";

/** El único buzón de contacto: soporte, privacidad y borrado de cuentas. */
export const SUPPORT_EMAIL = "aumsupport@aumcrsp.com";

/** ISO corto. Se enseña con el formato del idioma. */
export const LEGAL_UPDATED = "2026-12-13";

export type LegalSection = {
  /** Ancla para enlazar a una sección concreta (`/privacy#delete`). */
  id?: string;
  heading: string;
  paragraphs: string[];
  list?: string[];
  /** Páginas de otros que amplían la sección. Se abren fuera de la aplicación. */
  links?: { label: string; href: string }[];
};

export type LegalDocument = {
  title: string;
  intro: string;
  sections: LegalSection[];
};

export const PRIVACY: Record<Language, LegalDocument> = {
  en: {
    title: "Privacy Policy",
    intro: `BIntuitive is an educational game made by ${LEGAL_ENTITY} ("we"). This policy explains what information BIntuitive uses, why, and what you can do about it. It covers the website and the Android app, and says so when they differ. BIntuitive is for people aged 18 and over.`,
    sections: [
      {
        heading: "You need an account, and your progress is saved in it",
        paragraphs: [
          "To play BIntuitive you create a free account. Your progress in the games, your profile name and avatar and your favourites are saved in that account, so you find them when you sign in on another device. A copy also stays on each device so you can play without a connection. Your settings (language, sound, text size) are saved only on each device, and we do not receive them.",
          "If backup is turned on in your Android phone, Google may keep a copy of that progress, profile, favourites and settings in your own Google Account, so that you can restore them on another phone. The copy does not include your BIntuitive sign-in. You can turn this off in your phone's settings.",
        ],
      },
      {
        heading: "What we collect when you create your account",
        paragraphs: ["When you create an account, we collect what you give us in the sign-up form:"],
        list: [
          "Your name, to greet you in the app.",
          "Your date of birth, only to confirm that you are 18 or older.",
          "Your email address, to sign you in, send you the code that activates your account and help you recover your password.",
          "Your password. Our account provider, Supabase, stores only a secure one-way hash of it, never the password itself. We never see it.",
          "The language you used to sign up, so our emails reach you in that language.",
        ],
      },
      {
        heading: "Technical and security information",
        paragraphs: [
          "Our hosting, account and email providers also process technical information, such as IP addresses, the time of each request, sign-in events, email delivery status and error details. We use it to run the service, fix problems, protect accounts and prevent abuse.",
        ],
      },
      {
        heading: "What we save while you play",
        paragraphs: [
          "The levels you open, your stars, best scores and recent sessions with their dates, your profile name and avatar, and your favourites. We use them only to show you your own progress on any device.",
        ],
      },
      {
        heading: "Ads in the Android app",
        paragraphs: [
          "The Android app shows ads from Google AdMob to people who do not have BIntuitive Plus. The website has no ads.",
          "Google and its advertising partners may use the information below to show you personalized ads. We never give them your name, email address, date of birth or progress in the games.",
          "To choose, show and measure ads, and to prevent fraud, Google collects and shares:",
        ],
        list: [
          "Your IP address, which can be used to estimate your approximate location.",
          "Identifiers for your device, such as the Android advertising ID.",
          "How you interact with the app and its ads, such as opening the app, taps and video views.",
          "Technical information about how the app and the ads perform.",
        ],
        links: [
          { label: "How Google uses information from apps that use its services", href: "https://policies.google.com/technologies/partner-sites" },
        ],
      },
      {
        heading: "Your choices about ads",
        paragraphs: [
          "You can decide how ads use your information:",
        ],
        list: [
          "Where the law requires it, you can choose how your information is used for ads. Make or change that choice at any time in Profile, under \"Ad privacy options\".",
          "You can reset or delete your advertising ID in your Android settings.",
          "With BIntuitive Plus, the app does not request or show ads.",
        ],
      },
      {
        heading: "Sale, sharing and targeted advertising",
        paragraphs: [
          "We do not sell personal information for money. However, when Google AdMob and its advertising partners collect device identifiers, IP addresses and app interactions to show personalized ads, some U.S. state privacy laws may treat this as a \"sale\", as \"sharing\" or as targeted advertising.",
          `You can opt out in Profile, under "Ad privacy options", or by writing to ${SUPPORT_EMAIL}. If you opt out, you may still see ads that are not personalized, and advertising partners may still use limited information to deliver ads, measure them and prevent fraud. You do not need to buy BIntuitive Plus to use any of your privacy rights.`,
        ],
      },
      {
        heading: "Cookies, device storage and tracking",
        paragraphs: [
          "BIntuitive stores your sign-in, settings and a copy of your progress on your device so the app works, including without a connection. The website has no ads and no advertising cookies, so it does not respond differently to browser Do Not Track signals. In the Android app, advertising providers may collect information about your interactions over time and across different apps for the purposes described above.",
        ],
      },
      {
        heading: "BIntuitive Plus purchases",
        paragraphs: [
          "Google Play handles the payment for BIntuitive Plus. We never see your card or bank details.",
          "We use RevenueCat to know whether a subscription is active. The Android app gives RevenueCat a random identifier, your purchase history in BIntuitive, and your device's language and currency, even if you never buy anything. Like any service your phone connects to, it also receives your IP address. We do not give it your name, email address or date of birth, and the subscription is not linked to your BIntuitive account.",
        ],
      },
      {
        heading: "What we do not do",
        paragraphs: [
          "We do not run analytics or tracking tools of our own, and we do not sell personal information for money. The third-party services described in this policy, such as Google AdMob and RevenueCat, collect technical, usage, advertising and purchase information for the purposes explained here. Your progress is yours: other players cannot see it.",
        ],
      },
      {
        heading: "Who helps us run BIntuitive",
        paragraphs: [
          "These companies process information on our behalf to provide the service:",
        ],
        list: [
          "Supabase, which stores accounts and progress (servers in the United States).",
          "Resend, which sends account emails such as your activation code.",
          "Amazon Web Services, which hosts the website.",
          "RevenueCat, which tells the Android app whether a subscription is active.",
          "Google, which provides the ads and the payments in the Android app and also uses information under its own privacy policy.",
        ],
        links: [{ label: "Google Privacy Policy", href: "https://policies.google.com/privacy" }],
      },
      {
        heading: "Other times we may share information",
        paragraphs: [
          "We may disclose limited information when it is reasonably necessary to comply with the law or a valid legal request, to protect the rights and safety of our users, to investigate fraud or security problems, or to establish or defend legal claims. If BIntuitive or our company is part of a merger, acquisition or similar transaction, information may be transferred, and this policy will keep protecting it.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "We keep your account information while your account exists. When you delete your account, your name, date of birth, email address, password and progress are removed from our database right away. Our service providers delete the related technical records, such as email delivery logs, according to their own schedules. You can also delete only your progress, from Profile.",
          "Purchase records are kept for as long as they are needed to manage the subscription and meet legal obligations. Google decides how long it keeps the information it collects through ads, payments and Android backups.",
        ],
      },
      {
        id: "delete",
        heading: "Your choices and how to delete your account",
        paragraphs: [
          "You can delete your account at any time inside the app: go to Profile, then Account, and tap \"Delete my account\". It is permanent and takes effect immediately.",
          `If you no longer have the app, you can ask us to delete your account and its information: write to ${SUPPORT_EMAIL} from the email address of your account, with the subject "Delete my BIntuitive account". We will never ask for your password. We may ask for information needed to confirm that the account is yours.`,
          "Deleting your account does not cancel BIntuitive Plus, because the subscription belongs to your Google Play account. Cancel it in Google Play.",
          `You can also ask us to see, correct or delete your information by writing to ${SUPPORT_EMAIL} from the email address of your account. To ask about a purchase, include the order number from your Google Play receipt so that we can find it.`,
        ],
        links: [{ label: "Google Play subscriptions", href: "https://play.google.com/store/account/subscriptions" }],
      },
      {
        heading: "Your privacy rights in the United States",
        paragraphs: ["Depending on the state where you live, you may have the right to:"],
        list: [
          "Confirm whether we process your personal information, and access it.",
          "Correct information that is wrong.",
          "Delete your personal information.",
          "Get a copy of your information in a portable format.",
          "Opt out of the sale or sharing of your information and of targeted advertising.",
          "Appeal if we turn down your request.",
          "Use these rights without being treated differently for it.",
        ],
      },
      {
        heading: "How to use your rights",
        paragraphs: [
          `Write to ${SUPPORT_EMAIL}. For ad choices you can also use Profile, "Ad privacy options". We may need to confirm who you are before we act, and an authorized agent may make a request for you where the law allows it. We will answer within the time the law requires. If we turn down your request, you can appeal by writing to the same address with the subject "Privacy request appeal".`,
        ],
      },
      {
        heading: "If you live in Colombia",
        paragraphs: [
          `${LEGAL_ENTITY} is responsible for processing your personal information, under Colombian Law 1581 of 2012 and its regulations. You can contact us at ${SUPPORT_EMAIL}, which is also the channel for your requests and complaints. When you create your account, you authorize us to process your information for the purposes described in this policy: running your account, saving your progress, sending account emails, managing BIntuitive Plus and, in the Android app, showing ads.`,
          "You have the right to know, update and correct your personal information; to ask for proof of your authorization; to be told how your information is used; to withdraw your authorization or ask us to delete your information when there is no legal or contractual duty to keep it; to access your information free of charge; and to complain to the Superintendencia de Industria y Comercio (SIC) once you have made your request to us.",
          "We answer questions within 10 business days, which we may extend by 5 more, and complaints within 15 business days, which we may extend by 8 more. If we need more time, we will tell you why before the first deadline ends.",
          "Your information is stored and processed in the United States by the providers listed above. By creating an account, you authorize this international transfer.",
        ],
      },
      {
        heading: "Children",
        paragraphs: [
          `BIntuitive is only for adults aged 18 and over. It is not directed to children, and people under 18 may not create an account. We check age before an account is created and we do not knowingly collect information from children under 13. If we learn that someone under 18 has an account, we will close it and delete its information. If you believe a minor has given us information, write to ${SUPPORT_EMAIL}.`,
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "BIntuitive is served only over an encrypted connection (HTTPS), and our account provider stores passwords as a secure one-way hash. No system is perfectly secure, but we only collect what the app needs, which limits what could ever be exposed.",
          "If a security incident affects your personal information, we will investigate it, take steps to contain it, and notify you and the authorities where the law requires it.",
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "If we change how BIntuitive uses information, we will update this page and its date before the change takes effect, and we will let you know in the app if the change is important. Where the law requires notice or consent before a new use of your information, we will give it first.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`${LEGAL_ENTITY}, a Florida limited liability company, United States · ${SUPPORT_EMAIL}`],
      },
    ],
  },
  es: {
    title: "Política de privacidad",
    intro: `BIntuitive es un juego educativo de ${LEGAL_ENTITY} ("nosotros"). Esta política explica qué información usa BIntuitive, para qué y qué puedes hacer con ella. Cubre la web y la app de Android, y lo dice cuando son distintas. BIntuitive es para personas mayores de 18 años.`,
    sections: [
      {
        heading: "Necesitas una cuenta, y tu progreso se guarda en ella",
        paragraphs: [
          "Para jugar en BIntuitive creas una cuenta gratis. Tu progreso en los juegos, tu nombre y avatar de perfil y tus favoritos se guardan en esa cuenta, para que los encuentres al entrar en otro dispositivo. En cada dispositivo queda además una copia, para que puedas jugar sin conexión. Tus ajustes (idioma, sonido, tamaño de texto) se guardan solo en cada dispositivo, y nosotros no los recibimos.",
          "Si tu teléfono Android tiene activada la copia de seguridad, Google puede guardar una copia de ese progreso, perfil, favoritos y ajustes en tu propia cuenta de Google, para que puedas recuperarlos en otro teléfono. La copia no incluye tu sesión de BIntuitive. Puedes desactivarla en los ajustes del teléfono.",
        ],
      },
      {
        heading: "Qué recogemos al crear tu cuenta",
        paragraphs: ["Al crear tu cuenta recogemos lo que nos das en el formulario de registro:"],
        list: [
          "Tu nombre, para saludarte en la aplicación.",
          "Tu fecha de nacimiento, solo para comprobar que tienes 18 años o más.",
          "Tu correo electrónico, para iniciar sesión, enviarte el código que activa tu cuenta y ayudarte a recuperar tu contraseña.",
          "Tu contraseña. Nuestro proveedor de cuentas, Supabase, guarda solo un resumen cifrado de un solo sentido (hash), nunca la contraseña en sí. Nosotros nunca la vemos.",
          "El idioma con el que te registraste, para que nuestros correos te lleguen en ese idioma.",
        ],
      },
      {
        heading: "Información técnica y de seguridad",
        paragraphs: [
          "Nuestros proveedores de alojamiento, de cuentas y de correo también tratan información técnica, como direcciones IP, la hora de cada petición, los inicios de sesión, el estado de entrega de los correos y los detalles de errores. La usamos para que el servicio funcione, arreglar problemas, proteger las cuentas y evitar abusos.",
        ],
      },
      {
        heading: "Qué guardamos mientras juegas",
        paragraphs: [
          "Los niveles que abres, tus estrellas, tus mejores marcas y tus sesiones recientes con su fecha, tu nombre y avatar de perfil, y tus favoritos. Los usamos solo para enseñarte tu propio progreso en cualquier dispositivo.",
        ],
      },
      {
        heading: "Anuncios en la app de Android",
        paragraphs: [
          "La app de Android muestra anuncios de Google AdMob a quien no tiene BIntuitive Plus. La web no tiene anuncios.",
          "Google y sus socios publicitarios pueden usar la información de abajo para mostrarte anuncios personalizados. Nosotros nunca les damos tu nombre, tu correo, tu fecha de nacimiento ni tu progreso en los juegos.",
          "Para elegir, mostrar y medir los anuncios, y para evitar fraudes, Google recoge y comparte:",
        ],
        list: [
          "Tu dirección IP, que puede servir para estimar tu ubicación aproximada.",
          "Identificadores de tu dispositivo, como el identificador de publicidad de Android.",
          "Cómo usas la app y sus anuncios, por ejemplo cuándo abres la app, qué tocas y qué vídeos ves.",
          "Información técnica sobre el funcionamiento de la app y de los anuncios.",
        ],
        links: [
          { label: "Cómo usa Google la información de las apps que utilizan sus servicios", href: "https://policies.google.com/technologies/partner-sites?hl=es" },
        ],
      },
      {
        heading: "Tus opciones sobre los anuncios",
        paragraphs: [
          "Puedes decidir cómo usan tu información los anuncios:",
        ],
        list: [
          "Donde la ley lo exige, puedes elegir cómo se usa tu información para los anuncios. Elige o cambia de opinión cuando quieras en Perfil, en \"Privacidad de los anuncios\".",
          "Puedes restablecer o eliminar tu identificador de publicidad en los ajustes de Android.",
          "Con BIntuitive Plus, la app no solicita ni muestra anuncios.",
        ],
      },
      {
        heading: "Venta, intercambio y publicidad dirigida",
        paragraphs: [
          "No vendemos información personal por dinero. Pero cuando Google AdMob y sus socios publicitarios recogen identificadores del dispositivo, direcciones IP y el uso de la app para mostrar anuncios personalizados, algunas leyes de privacidad de estados de EE. UU. pueden considerarlo una \"venta\", un \"intercambio\" o publicidad dirigida.",
          `Puedes oponerte en Perfil, en "Privacidad de los anuncios", o escribiendo a ${SUPPORT_EMAIL}. Si te opones, puedes seguir viendo anuncios no personalizados, y los socios publicitarios pueden seguir usando información limitada para mostrar los anuncios, medirlos y evitar fraudes. No necesitas comprar BIntuitive Plus para ejercer ninguno de tus derechos de privacidad.`,
        ],
      },
      {
        heading: "Cookies, almacenamiento en el dispositivo y seguimiento",
        paragraphs: [
          "BIntuitive guarda en tu dispositivo tu sesión, tus ajustes y una copia de tu progreso para que la app funcione, también sin conexión. La web no tiene anuncios ni cookies publicitarias, así que no responde de forma distinta a la señal \"Do Not Track\" del navegador. En la app de Android, los proveedores de anuncios pueden recoger información sobre cómo usas distintas apps a lo largo del tiempo, para los fines descritos arriba.",
        ],
      },
      {
        heading: "Compras de BIntuitive Plus",
        paragraphs: [
          "Google Play gestiona el pago de BIntuitive Plus. Nosotros nunca vemos los datos de tu tarjeta ni de tu banco.",
          "Usamos RevenueCat para saber si una suscripción está activa. La app de Android le da un identificador aleatorio, tu historial de compras en BIntuitive, y el idioma y la moneda de tu dispositivo, aunque nunca compres nada. Como cualquier servicio al que se conecta tu teléfono, también recibe tu dirección IP. No le damos tu nombre, tu correo ni tu fecha de nacimiento, y la suscripción no está ligada a tu cuenta de BIntuitive.",
        ],
      },
      {
        heading: "Lo que no hacemos",
        paragraphs: [
          "No usamos herramientas propias de analítica ni de seguimiento, y no vendemos información personal por dinero. Los servicios de terceros descritos en esta política, como Google AdMob y RevenueCat, recogen información técnica, de uso, de publicidad y de compras para los fines que aquí se explican. Tu progreso es tuyo: las demás personas que juegan no pueden verlo.",
        ],
      },
      {
        heading: "Quién nos ayuda a que BIntuitive funcione",
        paragraphs: [
          "Estas empresas tratan información en nuestro nombre para prestar el servicio:",
        ],
        list: [
          "Supabase, que guarda las cuentas y el progreso (servidores en Estados Unidos).",
          "Resend, que envía los correos de la cuenta, como tu código de activación.",
          "Amazon Web Services, que aloja la web.",
          "RevenueCat, que le dice a la app de Android si una suscripción está activa.",
          "Google, que proporciona los anuncios y los pagos de la app de Android y además usa información según su propia política de privacidad.",
        ],
        links: [{ label: "Política de privacidad de Google", href: "https://policies.google.com/privacy?hl=es" }],
      },
      {
        heading: "Otros casos en que podemos compartir información",
        paragraphs: [
          "Podemos revelar información limitada cuando sea razonablemente necesario para cumplir la ley o una petición legal válida, proteger los derechos y la seguridad de quienes usan BIntuitive, investigar fraudes o problemas de seguridad, o presentar o defender reclamaciones legales. Si BIntuitive o nuestra empresa forman parte de una fusión, adquisición u operación parecida, la información puede transferirse, y esta política la seguirá protegiendo.",
        ],
      },
      {
        heading: "Cuánto tiempo la guardamos",
        paragraphs: [
          "Guardamos la información de tu cuenta mientras la cuenta exista. Cuando la borras, tu nombre, tu fecha de nacimiento, tu correo, tu contraseña y tu progreso se eliminan de nuestra base de datos en el momento. Nuestros proveedores borran los registros técnicos relacionados, como los de entrega de correos, según sus propios plazos. También puedes borrar solo tu progreso, desde Perfil.",
          "Los registros de compra se guardan mientras hagan falta para gestionar la suscripción y cumplir obligaciones legales. Google decide cuánto tiempo guarda la información que recoge con los anuncios, los pagos y las copias de seguridad de Android.",
        ],
      },
      {
        id: "delete",
        heading: "Tus opciones y cómo borrar tu cuenta",
        paragraphs: [
          "Puedes borrar tu cuenta cuando quieras desde la aplicación: entra en Perfil, luego en Cuenta, y toca \"Borrar mi cuenta\". Es definitivo y se hace en el momento.",
          `Si ya no tienes la app, puedes pedirnos que borremos tu cuenta y su información: escribe a ${SUPPORT_EMAIL} desde el correo de tu cuenta, con el asunto "Borrar mi cuenta de BIntuitive". Nunca te pediremos tu contraseña. Podemos pedirte lo necesario para confirmar que la cuenta es tuya.`,
          "Borrar tu cuenta no cancela BIntuitive Plus, porque la suscripción es de tu cuenta de Google Play. Cancélala en Google Play.",
          `También puedes pedirnos ver, corregir o borrar tu información escribiendo a ${SUPPORT_EMAIL} desde el correo de tu cuenta. Si es sobre una compra, incluye el número de pedido del recibo de Google Play para que podamos encontrarla.`,
        ],
        links: [{ label: "Suscripciones de Google Play", href: "https://play.google.com/store/account/subscriptions" }],
      },
      {
        heading: "Tus derechos de privacidad en Estados Unidos",
        paragraphs: ["Según el estado donde vivas, puedes tener derecho a:"],
        list: [
          "Saber si tratamos tu información personal y acceder a ella.",
          "Corregir la información que esté mal.",
          "Borrar tu información personal.",
          "Recibir una copia de tu información en un formato que puedas llevarte.",
          "Oponerte a la venta o el intercambio de tu información y a la publicidad dirigida.",
          "Apelar si rechazamos tu petición.",
          "Ejercer estos derechos sin que te traten de forma distinta por ello.",
        ],
      },
      {
        heading: "Cómo ejercer tus derechos",
        paragraphs: [
          `Escribe a ${SUPPORT_EMAIL}. Para los anuncios también puedes usar Perfil, "Privacidad de los anuncios". Puede que necesitemos confirmar quién eres antes de actuar, y una persona autorizada puede hacer la petición por ti donde la ley lo permita. Responderemos en el plazo que exija la ley. Si rechazamos tu petición, puedes apelar escribiendo a la misma dirección con el asunto "Apelación de petición de privacidad".`,
        ],
      },
      {
        heading: "Si vives en Colombia",
        paragraphs: [
          `${LEGAL_ENTITY} es la responsable del tratamiento de tus datos personales, según la Ley 1581 de 2012 de Colombia y sus decretos. Puedes contactarnos en ${SUPPORT_EMAIL}, que es también el canal para tus consultas y reclamos. Al crear tu cuenta nos autorizas a tratar tus datos para los fines que describe esta política: gestionar tu cuenta, guardar tu progreso, enviarte los correos de la cuenta, gestionar BIntuitive Plus y, en la app de Android, mostrar anuncios.`,
          "Tienes derecho a conocer, actualizar y rectificar tus datos; a pedir prueba de tu autorización; a que te informemos cómo los usamos; a revocar la autorización o pedir que los borremos cuando no haya un deber legal o contractual de conservarlos; a acceder a ellos gratis; y a presentar quejas ante la Superintendencia de Industria y Comercio (SIC) después de habernos hecho tu petición.",
          "Respondemos las consultas en un máximo de 10 días hábiles, prorrogables por 5 más, y los reclamos en un máximo de 15 días hábiles, prorrogables por 8 más. Si necesitamos más tiempo, te diremos por qué antes de que venza el primer plazo.",
          "Tus datos se guardan y tratan en Estados Unidos, con los proveedores indicados arriba. Al crear tu cuenta autorizas esa transferencia internacional.",
        ],
      },
      {
        heading: "Menores",
        paragraphs: [
          `BIntuitive es solo para personas adultas de 18 años o más. No está dirigida a menores, y quien tenga menos de 18 años no puede crear una cuenta. Comprobamos la edad antes de crear la cuenta y no recogemos a sabiendas información de menores de 13 años. Si sabemos que alguien menor de 18 tiene una cuenta, la cerraremos y borraremos su información. Si crees que un menor nos ha dado información, escribe a ${SUPPORT_EMAIL}.`,
        ],
      },
      {
        heading: "Seguridad",
        paragraphs: [
          "BIntuitive se sirve solo por conexión cifrada (HTTPS), y nuestro proveedor de cuentas guarda las contraseñas como un resumen cifrado de un solo sentido. Ningún sistema es totalmente seguro, pero solo recogemos lo que la aplicación necesita, y eso limita lo que podría quedar expuesto.",
          "Si un incidente de seguridad afecta a tu información personal, lo investigaremos, tomaremos medidas para contenerlo y te avisaremos a ti y a las autoridades cuando la ley lo exija.",
        ],
      },
      {
        heading: "Cambios en esta política",
        paragraphs: [
          "Si cambiamos cómo usa BIntuitive la información, actualizaremos esta página y su fecha antes de que el cambio entre en vigor, y te avisaremos en la aplicación si el cambio es importante. Cuando la ley exija avisar o pedir consentimiento antes de un uso nuevo de tu información, lo haremos primero.",
        ],
      },
      {
        heading: "Contacto",
        paragraphs: [`${LEGAL_ENTITY}, una sociedad de responsabilidad limitada de Florida, Estados Unidos · ${SUPPORT_EMAIL}`],
      },
    ],
  },
};

export const TERMS: Record<Language, LegalDocument> = {
  en: {
    title: "Terms of Use",
    intro: `These terms are an agreement between you and ${LEGAL_ENTITY} ("we"), a Florida limited liability company, about your use of BIntuitive, an educational game. By creating an account or using BIntuitive you accept them. If you do not accept them, do not create an account or use BIntuitive.`,
    sections: [
      {
        heading: "Who can use BIntuitive",
        paragraphs: [
          "BIntuitive is for people aged 18 and over. You need an account to play, and to create it you must give your real date of birth.",
        ],
      },
      {
        heading: "Your account",
        paragraphs: [
          "Give accurate information, keep your password to yourself and tell us if you think someone else is using your account. You can delete your account at any time from Profile.",
        ],
      },
      {
        heading: "Using BIntuitive",
        paragraphs: [
          "Use BIntuitive for learning and having fun. Do not try to break it, get around its limits, access other people's accounts or use it in a way that breaks the law. In particular, do not get around the subscription, sign-in or age checks, use automated tools to change scores, progress or subscriptions, introduce malicious software, or copy or modify the app except where the law allows it.",
        ],
      },
      {
        heading: "For learning and entertainment",
        paragraphs: [
          "BIntuitive is for learning, practice and entertainment. Its games let you practice skills such as words, memory and attention, but it is not a medical device, a diagnosis, a psychological assessment or a treatment, and it is not meant to diagnose, prevent or treat any condition. Scores and statistics are for fun and are not a measure of your abilities or health. We do not promise any improvement in memory, attention, intelligence or other abilities.",
        ],
      },
      {
        heading: "Free use and ads",
        paragraphs: [
          "You can use BIntuitive without paying. The free version of the Android app shows ads at natural breaks between games, and some activities are only for people with BIntuitive Plus. Advertisers are responsible for their ads and for what they sell.",
        ],
      },
      {
        heading: "BIntuitive Plus",
        paragraphs: [
          "BIntuitive Plus is an optional monthly subscription in the Android app. It removes ads and opens the activities reserved for Plus.",
        ],
        list: [
          "Price: you see the price in your currency before you subscribe. Google Play charges it to your Google Play account.",
          "Free trial: if a free trial is offered to you, you see how long it lasts before you start. Unless you cancel before it ends, it becomes a paid subscription and Google Play charges the price shown.",
          "Renewal: the subscription renews automatically every month, at the price shown, until you cancel.",
          "How to cancel: you can cancel at any time in Google Play, under Payments & subscriptions, or from BIntuitive: Profile, BIntuitive Plus, \"Manage subscription\". You keep Plus until the end of the period you have already paid for.",
          "What does not cancel it: uninstalling the app or deleting your BIntuitive account does not cancel the subscription.",
          "Refunds: Google Play handles refunds under its own refund policy. This does not limit any right to a refund or to withdraw from the purchase that the law of your country gives you, such as the right of withdrawal (retracto) in Colombia where it applies.",
          "Changing phones: the subscription belongs to the Google Play account that bought it. On another Android phone with that account, use \"Restore purchases\".",
          "Price changes: if the price of your subscription goes up, you will be told before it applies, and you can cancel first.",
        ],
        links: [
          { label: "Google Play refund policy", href: "https://support.google.com/googleplay/answer/2479637" },
        ],
      },
      {
        heading: "Content",
        paragraphs: [
          "The games, texts and drawings in BIntuitive belong to us or are used with permission. The activity icons are adapted from Twemoji, © Twitter and contributors, licensed under CC BY 4.0. We give you a personal, non-exclusive, non-transferable license to use BIntuitive for your own learning, which ends if you break these terms. You may not copy, resell or commercially use BIntuitive. Third-party materials keep their own licenses, and nothing here limits the rights those licenses give you.",
        ],
      },
      {
        heading: "No guarantees",
        paragraphs: [
          "We work to keep BIntuitive available and correct, but to the extent the law allows it is provided \"as is\" and \"as available\", without warranties of any kind, express or implied. We cannot promise it will always be available, secure or free of mistakes. This does not limit any warranty or consumer right that the law does not allow us to exclude.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          `To the extent the law allows, ${LEGAL_ENTITY} and the people who work with it are not liable for indirect, incidental, special or consequential damages, or for lost data, progress or profits, that come from using or not being able to use BIntuitive. Our total liability for any claim about BIntuitive or these terms is limited to the greater of what you paid for BIntuitive in the twelve months before the claim, or US$100. Nothing in these terms limits liability for fraud, willful misconduct or gross negligence, or any right or remedy that the law does not allow us to limit.`,
        ],
      },
      {
        heading: "Ending your use",
        paragraphs: [
          "You can stop using BIntuitive and delete your account whenever you want. If you have BIntuitive Plus, cancel it in Google Play as well.",
          "We may suspend or close an account if we reasonably believe it seriously broke these terms, was used for fraud, put the service at risk, or is not eligible. When we can, we will tell you first and give you a chance to fix it. If we permanently close an account with time left on a paid subscription, we will handle the remaining period and any refund through Google Play's procedures and as the law requires.",
        ],
      },
      {
        heading: "Changes to BIntuitive",
        paragraphs: [
          "We may update, change or remove features of BIntuitive. If a change significantly affects BIntuitive Plus, we will tell you in advance where possible and respect your cancellation and refund rights.",
        ],
      },
      {
        heading: "Changes to these terms",
        paragraphs: [
          "If we change these terms, we will update this page and its date. If the change is important, we will tell you in the app before it applies. Changes do not take away rights you already have.",
        ],
      },
      {
        heading: "Governing law and disputes",
        paragraphs: [
          `These terms are governed by the laws of the State of Florida and the federal laws of the United States, except where the consumer protection laws of your state or country give you other rights. Before starting a legal claim, please write to ${SUPPORT_EMAIL} so we can try to solve the problem. Subject to your rights under the law, disputes may be brought before a competent court in Florida. Nothing here stops you from going to small claims court, filing a claim where the law allows it, or complaining to a government authority.`,
        ],
      },
      {
        heading: "Other terms",
        paragraphs: [
          "If part of these terms cannot be enforced, the rest still applies. If we do not enforce a part of these terms, we do not give up the right to do it later. These terms, together with the Privacy Policy and Google Play's purchase terms, are the whole agreement between you and us about BIntuitive.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`${LEGAL_ENTITY}, a Florida limited liability company, United States · ${SUPPORT_EMAIL}`],
      },
    ],
  },
  es: {
    title: "Términos de uso",
    intro: `Estos términos son un acuerdo entre tú y ${LEGAL_ENTITY} ("nosotros"), una sociedad de responsabilidad limitada de Florida, sobre tu uso de BIntuitive, un juego educativo. Al crear una cuenta o usar BIntuitive los aceptas. Si no los aceptas, no crees una cuenta ni uses BIntuitive.`,
    sections: [
      {
        heading: "Quién puede usar BIntuitive",
        paragraphs: [
          "BIntuitive es para personas mayores de 18 años. Para jugar necesitas una cuenta, y al crearla tienes que dar tu fecha de nacimiento real.",
        ],
      },
      {
        heading: "Tu cuenta",
        paragraphs: [
          "Da información correcta, no compartas tu contraseña y avísanos si crees que alguien más está usando tu cuenta. Puedes borrar tu cuenta cuando quieras desde Perfil.",
        ],
      },
      {
        heading: "Cómo usar BIntuitive",
        paragraphs: [
          "Usa BIntuitive para aprender y divertirte. No intentes romperlo, saltarte sus límites, entrar en cuentas de otras personas ni usarlo de una forma que vaya contra la ley. En particular, no te saltes la suscripción, el inicio de sesión ni la comprobación de edad, no uses herramientas automáticas para cambiar marcas, progreso o suscripciones, no metas software malicioso y no copies ni modifiques la app salvo donde la ley lo permita.",
        ],
      },
      {
        heading: "Para aprender y entretenerse",
        paragraphs: [
          "BIntuitive es para aprender, practicar y entretenerse. Sus juegos permiten practicar habilidades como las palabras, la memoria y la atención, pero no es un dispositivo médico, un diagnóstico, una evaluación psicológica ni un tratamiento, y no sirve para diagnosticar, prevenir ni tratar ninguna condición. Las marcas y estadísticas son un juego y no miden tus capacidades ni tu salud. No prometemos ninguna mejora de la memoria, la atención, la inteligencia ni otras capacidades.",
        ],
      },
      {
        heading: "Uso gratuito y anuncios",
        paragraphs: [
          "Puedes usar BIntuitive sin pagar. La versión gratuita de la app de Android muestra anuncios en las pausas naturales entre partidas, y algunas actividades son solo para quien tiene BIntuitive Plus. Cada anunciante responde de sus anuncios y de lo que vende.",
        ],
      },
      {
        heading: "BIntuitive Plus",
        paragraphs: [
          "BIntuitive Plus es una suscripción mensual opcional de la app de Android. Quita los anuncios y abre las actividades reservadas para Plus.",
        ],
        list: [
          "Precio: ves el precio en tu moneda antes de suscribirte. Google Play lo cobra a tu cuenta de Google Play.",
          "Prueba gratis: si se te ofrece una prueba gratis, ves cuánto dura antes de empezarla. Si no cancelas antes de que termine, pasa a ser una suscripción de pago y Google Play cobra el precio indicado.",
          "Renovación: la suscripción se renueva sola cada mes, al precio indicado, hasta que canceles.",
          "Cómo cancelar: puedes cancelar cuando quieras en Google Play, en Pagos y suscripciones, o desde BIntuitive: Perfil, BIntuitive Plus, \"Gestionar suscripción\". Conservas Plus hasta el final del periodo que ya pagaste.",
          "Qué no la cancela: desinstalar la app o borrar tu cuenta de BIntuitive no cancela la suscripción.",
          "Reembolsos: Google Play gestiona los reembolsos según su propia política. Esto no limita ningún derecho a reembolso o a desistir de la compra que te dé la ley de tu país, como el derecho de retracto en Colombia cuando aplique.",
          "Cambio de teléfono: la suscripción es de la cuenta de Google Play que la compró. En otro teléfono Android con esa cuenta, usa \"Restaurar compras\".",
          "Cambios de precio: si sube el precio de tu suscripción, se te avisará antes de que se aplique y podrás cancelar.",
        ],
        links: [
          { label: "Política de reembolsos de Google Play", href: "https://support.google.com/googleplay/answer/2479637?hl=es" },
        ],
      },
      {
        heading: "Contenido",
        paragraphs: [
          "Los juegos, textos y dibujos de BIntuitive son nuestros o se usan con permiso. Los iconos de las actividades están adaptados de Twemoji, © Twitter y colaboradores, con licencia CC BY 4.0. Te damos una licencia personal, no exclusiva e intransferible para usar BIntuitive en tu propio aprendizaje, que termina si incumples estos términos. No puedes copiar, revender ni usar BIntuitive con fines comerciales. Los materiales de terceros conservan sus propias licencias, y nada de esto limita los derechos que esas licencias te dan.",
        ],
      },
      {
        heading: "Sin garantías",
        paragraphs: [
          "Trabajamos para que BIntuitive esté disponible y funcione bien, pero, en la medida en que la ley lo permita, se ofrece \"tal cual\" y \"según disponibilidad\", sin garantías de ningún tipo, expresas ni implícitas. No podemos prometer que siempre esté disponible, que sea seguro ni que esté libre de errores. Esto no limita ninguna garantía ni derecho de consumidor que la ley no nos permita excluir.",
        ],
      },
      {
        heading: "Límite de responsabilidad",
        paragraphs: [
          `En la medida en que la ley lo permita, ${LEGAL_ENTITY} y las personas que trabajan con ella no responden por daños indirectos, incidentales, especiales o consecuentes, ni por la pérdida de datos, progreso o ganancias, derivados de usar o no poder usar BIntuitive. Nuestra responsabilidad total por cualquier reclamación sobre BIntuitive o estos términos se limita a lo que sea mayor: lo que pagaste por BIntuitive en los doce meses anteriores a la reclamación, o 100 dólares estadounidenses. Nada de estos términos limita la responsabilidad por fraude, dolo o negligencia grave, ni ningún derecho o recurso que la ley no nos permita limitar.`,
        ],
      },
      {
        heading: "Dejar de usarlo",
        paragraphs: [
          "Puedes dejar de usar BIntuitive y borrar tu cuenta cuando quieras. Si tienes BIntuitive Plus, cancélalo también en Google Play.",
          "Podemos suspender o cerrar una cuenta si creemos razonablemente que incumplió gravemente estos términos, se usó para un fraude, puso en riesgo el servicio o no cumple los requisitos. Cuando podamos, te avisaremos antes y te daremos la oportunidad de corregirlo. Si cerramos para siempre una cuenta con tiempo pendiente de una suscripción pagada, resolveremos ese periodo y cualquier reembolso por los procedimientos de Google Play y como exija la ley.",
        ],
      },
      {
        heading: "Cambios en BIntuitive",
        paragraphs: [
          "Podemos actualizar, cambiar o quitar funciones de BIntuitive. Si un cambio afecta de forma importante a BIntuitive Plus, te avisaremos con antelación cuando sea posible y respetaremos tus derechos de cancelación y reembolso.",
        ],
      },
      {
        heading: "Cambios en estos términos",
        paragraphs: [
          "Si cambiamos estos términos, actualizaremos esta página y su fecha. Si el cambio es importante, te avisaremos en la aplicación antes de que se aplique. Los cambios no te quitan derechos que ya tengas.",
        ],
      },
      {
        heading: "Ley aplicable y disputas",
        paragraphs: [
          `Estos términos se rigen por las leyes del estado de Florida y las leyes federales de Estados Unidos, salvo donde las leyes de protección al consumidor de tu estado o país te den otros derechos. Antes de iniciar una reclamación legal, escríbenos a ${SUPPORT_EMAIL} para intentar resolver el problema. Sin perjuicio de tus derechos según la ley, las disputas pueden presentarse ante un tribunal competente de Florida. Nada de esto te impide acudir a un tribunal de reclamaciones menores, presentar una reclamación donde la ley lo permita o quejarte ante una autoridad pública.`,
        ],
      },
      {
        heading: "Otras condiciones",
        paragraphs: [
          "Si una parte de estos términos no se puede aplicar, el resto sigue vigente. Si no exigimos el cumplimiento de una parte, no renunciamos a hacerlo más adelante. Estos términos, junto con la Política de privacidad y las condiciones de compra de Google Play, son el acuerdo completo entre tú y nosotros sobre BIntuitive.",
        ],
      },
      {
        heading: "Contacto",
        paragraphs: [`${LEGAL_ENTITY}, una sociedad de responsabilidad limitada de Florida, Estados Unidos · ${SUPPORT_EMAIL}`],
      },
    ],
  },
};
