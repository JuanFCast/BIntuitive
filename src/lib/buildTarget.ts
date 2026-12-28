/**
 * Para dónde se construye la aplicación: la web o las tiendas.
 *
 * El build de tienda (App Store y Google Play) se hace con
 * `NEXT_PUBLIC_BUILD_TARGET=store`. Next escribe el valor dentro del código al
 * compilar, así que no se puede cambiar después sin volver a construir.
 */
export const IS_STORE_BUILD = process.env.NEXT_PUBLIC_BUILD_TARGET === "store";

/**
 * Si es la app de iPhone y iPad. Lo pone `npm run build:store -- ios`; sin decir
 * nada, el build de tienda es el de Android.
 *
 * Se decide al construir y no al abrir la app: de aquí salen `SHOWS_PLUS` y
 * `SHOWS_ADS`, que ya se usan al exportar las páginas, y preguntarlo en el
 * teléfono dibujaría una cosa y encontraría escrita otra. Por eso cada tienda
 * lleva su propio `out/`, con sus claves y sus textos.
 */
export const IS_IOS_APP = IS_STORE_BUILD && process.env.NEXT_PUBLIC_STORE_PLATFORM === "ios";

/**
 * La clave pública de RevenueCat: `goog_` en Android y `appl_` en iPhone. Va dentro
 * de la aplicación, como las de Supabase; la secreta (`sk_`) no entra nunca.
 */
export const REVENUECAT_KEY =
  (IS_IOS_APP
    ? process.env.NEXT_PUBLIC_REVENUECAT_IOS_KEY
    : process.env.NEXT_PUBLIC_REVENUECAT_ANDROID_KEY) ?? "";

/**
 * Si este build vende BIntuitive Plus: solo la app de tienda, y solo con la
 * clave puesta. Sin ella no hay pantalla de Plus ni candados, porque no habría
 * forma de abrirlos pagando.
 */
export const SHOWS_PLUS = IS_STORE_BUILD && REVENUECAT_KEY !== "";

/**
 * El bloque de anuncios de AdMob, a pantalla completa (`ca-app-pub-…/…`, con
 * barra). El identificador de la **aplicación**, el de la virgulilla, es otro y
 * va en `strings.xml` de Android y en `Info.plist` de iOS; `build:store` comprueba
 * que casen.
 */
export const ADMOB_INTERSTITIAL =
  (IS_IOS_APP
    ? process.env.NEXT_PUBLIC_ADMOB_IOS_INTERSTITIAL
    : process.env.NEXT_PUBLIC_ADMOB_ANDROID_INTERSTITIAL) ?? "";

/** Si este build enseña anuncios: solo la app de tienda, y solo con el bloque puesto. */
export const SHOWS_ADS = IS_STORE_BUILD && ADMOB_INTERSTITIAL !== "";
