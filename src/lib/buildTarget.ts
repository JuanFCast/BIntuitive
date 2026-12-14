/**
 * Para dónde se construye la aplicación: la web o las tiendas.
 *
 * El build de tienda (App Store y Google Play) se hace con
 * `NEXT_PUBLIC_BUILD_TARGET=store`. Next escribe el valor dentro del código al
 * compilar, así que no se puede cambiar después sin volver a construir.
 */
export const IS_STORE_BUILD = process.env.NEXT_PUBLIC_BUILD_TARGET === "store";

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
