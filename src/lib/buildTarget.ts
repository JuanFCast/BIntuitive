import { IS_SUPABASE_CONFIGURED } from "./supabase";

/**
 * Para dónde se construye la aplicación: la web o las tiendas.
 *
 * El build de tienda (App Store y Google Play) se hace con
 * `NEXT_PUBLIC_BUILD_TARGET=store`. Next escribe el valor dentro del código al
 * compilar, así que no se puede cambiar después sin volver a construir.
 *
 * La tienda enseña las cuentas igual que la web (decidido el 6 de diciembre de
 * 2026). Solo cambia lo que pasa si el build sale sin las variables de
 * Supabase: ver `SHOWS_ACCOUNTS`.
 */
export const IS_STORE_BUILD = process.env.NEXT_PUBLIC_BUILD_TARGET === "store";

/**
 * Si se enseñan iniciar sesión y crear cuenta.
 *
 * La web, siempre: sin proyecto configurado, los formularios dicen que las
 * cuentas aún no están. La tienda, solo si funcionan de verdad: una función
 * que no hace nada es motivo de rechazo en la revisión, así que un build de
 * tienda sin las variables se queda en modo invitado y sus rutas dan 404.
 */
export const SHOWS_ACCOUNTS = !IS_STORE_BUILD || IS_SUPABASE_CONFIGURED;

/**
 * La clave pública de RevenueCat para Android (empieza por `goog_`). Va dentro
 * de la aplicación, como las de Supabase; la secreta (`sk_`) no entra nunca.
 */
export const REVENUECAT_KEY = process.env.NEXT_PUBLIC_REVENUECAT_ANDROID_KEY ?? "";

/**
 * Si este build vende BIntuitive Plus: solo la app de tienda, y solo con la
 * clave puesta. Sin ella no hay pantalla de Plus ni candados, porque no habría
 * forma de abrirlos pagando.
 */
export const SHOWS_PLUS = IS_STORE_BUILD && REVENUECAT_KEY !== "";

/**
 * El bloque de anuncios de AdMob, a pantalla completa (`ca-app-pub-…/…`, con
 * barra). El identificador de la **aplicación**, el de la virgulilla, es otro y
 * va en `strings.xml` de Android; `build:store` comprueba que casen.
 */
export const ADMOB_INTERSTITIAL = process.env.NEXT_PUBLIC_ADMOB_ANDROID_INTERSTITIAL ?? "";

/** Si este build enseña anuncios: solo la app de tienda, y solo con el bloque puesto. */
export const SHOWS_ADS = IS_STORE_BUILD && ADMOB_INTERSTITIAL !== "";
