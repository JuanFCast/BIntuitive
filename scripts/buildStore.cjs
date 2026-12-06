/*
 * Construye el build de tienda: el que va dentro de la app de Android y de iOS.
 *
 * Existe porque `NEXT_PUBLIC_BUILD_TARGET=store next build` no funciona igual
 * en todos los sistemas (en Windows, npm lanza los scripts con cmd.exe, que no
 * entiende esa forma de poner una variable). Aquí se pone la variable y se
 * lanza el build de Next, que con ella exporta la app estática en `out/`
 * (ver `next.config.ts`).
 *
 * Se usa con `npm run build:store`; `npm run app:sync` además copia `out/` al
 * proyecto de Android con Capacitor.
 */
const { spawnSync } = require("child_process");
const { loadEnvConfig } = require("@next/env");

// Las mismas variables que va a leer Next (`.env.local` incluido). Sin las dos
// de Supabase el build sale bien pero sin cuentas, y eso no se nota hasta
// abrir la app: `.env.local` no viaja con git y en un computador nuevo falta.
loadEnvConfig(process.cwd());
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.warn(
    "\nFaltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY:" +
      "\nesta app de tienda saldrá SIN cuentas, solo como invitado (ver .env.example).\n",
  );
}

// Igual con Plus: sin la clave, la app sale con todo abierto y sin cobrar. Y con
// la de la tienda de pruebas (`test_`) no se puede publicar: no cobra de verdad.
const plusKey = process.env.NEXT_PUBLIC_REVENUECAT_ANDROID_KEY ?? "";
if (!plusKey) {
  console.warn("\nFalta NEXT_PUBLIC_REVENUECAT_ANDROID_KEY: esta app saldrá SIN Plus.\n");
} else if (plusKey.startsWith("sk_")) {
  console.error("\nEsa clave de RevenueCat es la SECRETA (sk_). Va la pública, goog_.\n");
  process.exit(1);
} else if (!plusKey.startsWith("goog_")) {
  console.warn("\nLa clave de RevenueCat no es la de Google Play (goog_): NO publicar esta app.\n");
}

const result = spawnSync("npx", ["next", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NEXT_PUBLIC_BUILD_TARGET: "store" },
});

process.exit(result.status ?? 1);
