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
 * Es un texto de partida escrito para la aplicación, no asesoría legal:
 * conviene que lo revise un abogado antes de publicar en las tiendas.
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
        paragraphs: ["Only what the sign-up form asks for:"],
        list: [
          "Your name, to greet you in the app.",
          "Your date of birth, only to confirm that you are 18 or older.",
          "Your email address, to sign you in, send you the code that activates your account and help you recover your password.",
          "Your password, which is stored encrypted by our account provider. We never see it.",
          "The language you used to sign up, so our emails reach you in that language.",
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
        heading: "BIntuitive Plus purchases",
        paragraphs: [
          "Google Play handles the payment for BIntuitive Plus. We never see your card or bank details.",
          "We use RevenueCat to know whether a subscription is active. The Android app gives RevenueCat a random identifier, your purchase history in BIntuitive, and your device's language and currency, even if you never buy anything. Like any service your phone connects to, it also receives your IP address. We do not give it your name, email address or date of birth, and the subscription is not linked to your BIntuitive account.",
        ],
      },
      {
        heading: "What we do not do",
        paragraphs: [
          "We do not sell your information for money, and we do not use analytics tools of our own to follow what you do. Your progress is yours: other players cannot see it.",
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
        heading: "How long we keep it",
        paragraphs: [
          "We keep your account information while your account exists. When you delete your account, your name, date of birth, email address, password and progress are removed from our systems right away. You can also delete only your progress, from Profile.",
          "Purchase records are kept for as long as they are needed to manage the subscription and meet legal obligations. Google decides how long it keeps the information it collects through ads and payments.",
        ],
      },
      {
        id: "delete",
        heading: "Your choices and how to delete your account",
        paragraphs: [
          "You can delete your account at any time inside the app: go to Profile, then Account, and tap \"Delete my account\". It is permanent and takes effect immediately.",
          "Deleting your account does not cancel BIntuitive Plus, because the subscription belongs to your Google Play account. Cancel it in Google Play.",
          `You can also ask us to see, correct or delete your information by writing to ${SUPPORT_EMAIL} from the email address of your account. To ask about a purchase, include the order number from your Google Play receipt so that we can find it. We will answer within 30 days.`,
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "BIntuitive is served only over an encrypted connection (HTTPS), and passwords are stored encrypted. No system is perfectly secure, but we only collect what the app needs, which limits what could ever be exposed.",
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "If we change how BIntuitive uses information, we will update this page and its date before the change takes effect, and we will let you know in the app if the change is important.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`${LEGAL_ENTITY} · ${SUPPORT_EMAIL}`],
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
        paragraphs: ["Solo lo que pide el formulario de registro:"],
        list: [
          "Tu nombre, para saludarte en la aplicación.",
          "Tu fecha de nacimiento, solo para comprobar que tienes 18 años o más.",
          "Tu correo electrónico, para iniciar sesión, enviarte el código que activa tu cuenta y ayudarte a recuperar tu contraseña.",
          "Tu contraseña, que nuestro proveedor de cuentas guarda cifrada. Nosotros nunca la vemos.",
          "El idioma con el que te registraste, para que nuestros correos te lleguen en ese idioma.",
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
        heading: "Compras de BIntuitive Plus",
        paragraphs: [
          "Google Play gestiona el pago de BIntuitive Plus. Nosotros nunca vemos los datos de tu tarjeta ni de tu banco.",
          "Usamos RevenueCat para saber si una suscripción está activa. La app de Android le da un identificador aleatorio, tu historial de compras en BIntuitive, y el idioma y la moneda de tu dispositivo, aunque nunca compres nada. Como cualquier servicio al que se conecta tu teléfono, también recibe tu dirección IP. No le damos tu nombre, tu correo ni tu fecha de nacimiento, y la suscripción no está ligada a tu cuenta de BIntuitive.",
        ],
      },
      {
        heading: "Lo que no hacemos",
        paragraphs: [
          "No vendemos tu información por dinero y no usamos herramientas de analítica propias para seguir lo que haces. Tu progreso es tuyo: las demás personas que juegan no pueden verlo.",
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
        heading: "Cuánto tiempo la guardamos",
        paragraphs: [
          "Guardamos la información de tu cuenta mientras la cuenta exista. Cuando la borras, tu nombre, tu fecha de nacimiento, tu correo, tu contraseña y tu progreso se eliminan de nuestros sistemas en el momento. También puedes borrar solo tu progreso, desde Perfil.",
          "Los registros de compra se guardan mientras hagan falta para gestionar la suscripción y cumplir obligaciones legales. Google decide cuánto tiempo guarda la información que recoge con los anuncios y los pagos.",
        ],
      },
      {
        id: "delete",
        heading: "Tus opciones y cómo borrar tu cuenta",
        paragraphs: [
          "Puedes borrar tu cuenta cuando quieras desde la aplicación: entra en Perfil, luego en Cuenta, y toca \"Borrar mi cuenta\". Es definitivo y se hace en el momento.",
          "Borrar tu cuenta no cancela BIntuitive Plus, porque la suscripción es de tu cuenta de Google Play. Cancélala en Google Play.",
          `También puedes pedirnos ver, corregir o borrar tu información escribiendo a ${SUPPORT_EMAIL} desde el correo de tu cuenta. Si es sobre una compra, incluye el número de pedido del recibo de Google Play para que podamos encontrarla. Te responderemos en un plazo de 30 días.`,
        ],
      },
      {
        heading: "Seguridad",
        paragraphs: [
          "BIntuitive se sirve solo por conexión cifrada (HTTPS) y las contraseñas se guardan cifradas. Ningún sistema es totalmente seguro, pero solo recogemos lo que la aplicación necesita, y eso limita lo que podría quedar expuesto.",
        ],
      },
      {
        heading: "Cambios en esta política",
        paragraphs: [
          "Si cambiamos cómo usa BIntuitive la información, actualizaremos esta página y su fecha antes de que el cambio entre en vigor, y te avisaremos en la aplicación si el cambio es importante.",
        ],
      },
      {
        heading: "Contacto",
        paragraphs: [`${LEGAL_ENTITY} · ${SUPPORT_EMAIL}`],
      },
    ],
  },
};

export const TERMS: Record<Language, LegalDocument> = {
  en: {
    title: "Terms of Use",
    intro: `These terms apply when you use BIntuitive, an educational game made by ${LEGAL_ENTITY} ("we"). By using BIntuitive you accept them.`,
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
          "Use BIntuitive for learning and having fun. Do not try to break it, get around its limits, access other people's accounts or use it in a way that breaks the law.",
        ],
      },
      {
        heading: "Free use and ads",
        paragraphs: [
          "You can use BIntuitive without paying. The free version of the Android app shows ads, and some activities are only for people with BIntuitive Plus. Advertisers are responsible for their ads and for what they sell.",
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
          "Refunds: Google Play handles refunds under its own refund policy. This does not limit any right to a refund that the law gives you.",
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
          "The games, texts and drawings in BIntuitive belong to us or are used with permission. The activity icons are adapted from Twemoji, © Twitter and contributors, licensed under CC BY 4.0. You may use BIntuitive for your own learning, but not copy or resell it.",
        ],
      },
      {
        heading: "No guarantees",
        paragraphs: [
          "We work to keep BIntuitive available and correct, but it is provided as it is, and we cannot promise it will always be available or free of mistakes. To the extent the law allows, we are not responsible for indirect losses that come from using it.",
        ],
      },
      {
        heading: "Ending your use",
        paragraphs: [
          "You can stop using BIntuitive and delete your account whenever you want. If you have BIntuitive Plus, cancel it in Google Play as well. We may suspend an account that breaks these terms.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          "If we change these terms, we will update this page and its date. If the change is important, we will tell you in the app before it applies.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`${LEGAL_ENTITY} · ${SUPPORT_EMAIL}`],
      },
    ],
  },
  es: {
    title: "Términos de uso",
    intro: `Estos términos se aplican cuando usas BIntuitive, un juego educativo de ${LEGAL_ENTITY} ("nosotros"). Al usar BIntuitive los aceptas.`,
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
          "Usa BIntuitive para aprender y divertirte. No intentes romperlo, saltarte sus límites, entrar en cuentas de otras personas ni usarlo de una forma que vaya contra la ley.",
        ],
      },
      {
        heading: "Uso gratuito y anuncios",
        paragraphs: [
          "Puedes usar BIntuitive sin pagar. La versión gratuita de la app de Android muestra anuncios, y algunas actividades son solo para quien tiene BIntuitive Plus. Cada anunciante responde de sus anuncios y de lo que vende.",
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
          "Reembolsos: Google Play gestiona los reembolsos según su propia política. Esto no limita ningún derecho a reembolso que te dé la ley.",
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
          "Los juegos, textos y dibujos de BIntuitive son nuestros o se usan con permiso. Los iconos de las actividades están adaptados de Twemoji, © Twitter y colaboradores, con licencia CC BY 4.0. Puedes usar BIntuitive para tu propio aprendizaje, pero no copiarlo ni revenderlo.",
        ],
      },
      {
        heading: "Sin garantías",
        paragraphs: [
          "Trabajamos para que BIntuitive esté disponible y funcione bien, pero se ofrece tal como es, y no podemos prometer que siempre esté disponible ni libre de errores. En la medida en que la ley lo permita, no respondemos por pérdidas indirectas derivadas de su uso.",
        ],
      },
      {
        heading: "Dejar de usarlo",
        paragraphs: [
          "Puedes dejar de usar BIntuitive y borrar tu cuenta cuando quieras. Si tienes BIntuitive Plus, cancélalo también en Google Play. Podemos suspender una cuenta que no cumpla estos términos.",
        ],
      },
      {
        heading: "Cambios",
        paragraphs: [
          "Si cambiamos estos términos, actualizaremos esta página y su fecha. Si el cambio es importante, te avisaremos en la aplicación antes de que se aplique.",
        ],
      },
      {
        heading: "Contacto",
        paragraphs: [`${LEGAL_ENTITY} · ${SUPPORT_EMAIL}`],
      },
    ],
  },
};
