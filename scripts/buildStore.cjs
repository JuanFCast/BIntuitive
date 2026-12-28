/*
 * Construye el build de tienda: el que va dentro de la app de Android y de iOS.
 *
 * Existe porque `NEXT_PUBLIC_BUILD_TARGET=store next build` no funciona igual
 * en todos los sistemas (en Windows, npm lanza los scripts con cmd.exe, que no
 * entiende esa forma de poner una variable). Aquí se pone la variable y se
 * lanza el build de Next, que con ella exporta la app estática en `out/`
 * (ver `next.config.ts`).
 *
 * Se usa con `npm run build:store` para Android y `npm run build:store -- ios`
 * para iPhone; `npm run app:sync` y `npm run app:sync:ios` además copian `out/` a
 * su proyecto nativo. **`out/` no vale para las dos tiendas**: cada una lleva sus
 * claves y sus textos.
 */
const { spawnSync } = require("child_process");
const { readFileSync } = require("fs");
const { loadEnvConfig } = require("@next/env");

// Las mismas variables que va a leer Next (`.env.local` incluido). Sin las dos
// de Supabase no hay cuentas y la app se abriría sin pedir ninguna, que es justo
// lo que no puede salir publicado: `.env.local` no viaja con git.
loadEnvConfig(process.cwd());
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.error(
    "\nFaltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY." +
      "\nLa cuenta es obligatoria y sin ellas no hay cuentas (ver .env.example).\n",
  );
  process.exit(1);
}

// Lo que cambia de una tienda a otra. Sin decir nada se construye la de Android.
const STORES = {
  android: {
    store: "Google Play",
    plusVariable: "NEXT_PUBLIC_REVENUECAT_ANDROID_KEY",
    plusPrefix: "goog_",
    adVariable: "NEXT_PUBLIC_ADMOB_ANDROID_INTERSTITIAL",
    appIdFile: "android/app/src/main/res/values/strings.xml",
    appIdPattern: /name="admob_app_id"[^>]*>([^<]+)</,
  },
  ios: {
    store: "App Store",
    plusVariable: "NEXT_PUBLIC_REVENUECAT_IOS_KEY",
    plusPrefix: "appl_",
    adVariable: "NEXT_PUBLIC_ADMOB_IOS_INTERSTITIAL",
    appIdFile: "ios/App/App/Info.plist",
    appIdPattern: /<key>GADApplicationIdentifier<\/key>\s*<string>([^<]+)</,
  },
};
const platform = process.argv[2] ?? "android";
if (!Object.hasOwn(STORES, platform)) {
  console.error(`\nNo conozco la plataforma "${platform}": es android o ios.\n`);
  process.exit(1);
}
const target = STORES[platform];
console.log(`\nBuild de tienda para ${target.store}.`);

// Igual con Plus: sin la clave, la app sale con todo abierto y sin cobrar. Y con
// la de la tienda de pruebas (`test_`) no se puede publicar: no cobra de verdad.
const plusKey = process.env[target.plusVariable] ?? "";
if (!plusKey) {
  console.warn(`\nFalta ${target.plusVariable}: esta app saldrá SIN Plus.\n`);
} else if (plusKey.startsWith("sk_")) {
  console.error(`\nEsa clave de RevenueCat es la SECRETA (sk_). Va la pública, ${target.plusPrefix}.\n`);
  process.exit(1);
} else if (!plusKey.startsWith(target.plusPrefix)) {
  console.warn(
    `\nLa clave de RevenueCat no es la de ${target.store} (${target.plusPrefix}): NO publicar esta app.\n`,
  );
}

// Y con los anuncios. El bloque viene de las variables y el identificador de la
// app va en el proyecto nativo: si son de cuentas distintas no sale ninguno.
// El bloque de prueba de Google es la excepción: funciona con cualquier app.
const adUnit = process.env[target.adVariable] ?? "";
if (!adUnit) {
  console.warn(`\nFalta ${target.adVariable}: esta app saldrá SIN anuncios.\n`);
} else {
  const appId = readFileSync(target.appIdFile, "utf8").match(target.appIdPattern)?.[1] ?? "";
  const unitAccount = adUnit.match(/^(ca-app-pub-\d+)\/\d+$/)?.[1];
  if (unitAccount === "ca-app-pub-3940256099942544") {
    console.warn("\nLos anuncios son los de PRUEBA de Google: NO publicar esta app.\n");
  } else if (!unitAccount || !appId.startsWith(`${unitAccount}~`)) {
    console.error(
      `\nEl bloque de anuncios y el identificador de la app (${target.appIdFile}) no son de la` +
        `\nmisma cuenta de AdMob, o alguno está mal escrito: ${adUnit} y ${appId}\n`,
    );
    process.exit(1);
  }
}
if (Boolean(plusKey) !== Boolean(adUnit)) {
  console.warn("\nPlus y anuncios van juntos: esta app lleva solo uno de los dos. NO publicarla.\n");
}

const result = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NEXT_PUBLIC_BUILD_TARGET: "store", NEXT_PUBLIC_STORE_PLATFORM: platform },
});

process.exit(result.status ?? 1);
