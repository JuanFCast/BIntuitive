import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { LanguageProvider } from "@/lib/i18n";
import { siteDescription, siteName, siteUrl } from "./siteMetadata";
import AccountGate from "@/components/AccountGate";
import AdsStarter from "@/components/AdsStarter";
import AppShell from "@/components/AppShell";
import BackGesture from "@/components/BackGesture";
import { IS_IOS_APP, IS_STORE_BUILD, SHOWS_ADS } from "@/lib/buildTarget";
import TextSizePreference from "@/components/TextSizePreference";
import "./globals.css";

/*
 * Las dos tipografías viven en el repositorio (`src/app/fonts/`), no se
 * descargan al compilar.
 *
 * Con `next/font/google` cada build salía a Google Fonts a por ellas, y el
 * 2026-11-15 Google respondió dos veces algo que `next/font` no supo leer
 * ("Cannot read properties of null (reading '1')"): falló el despliegue de
 * Amplify y el de Vercel con un código que compilaba bien en local. Un build
 * no puede depender de que un tercero conteste bien ese minuto.
 *
 * Son los mismos archivos que servía Google: el corte latino de cada familia,
 * que cubre español e inglés enteros (tildes, ñ, ¿¡, comillas y guiones), y
 * variables, así que un solo archivo da todos los grosores. Licencia OFL: ver
 * `src/app/fonts/README.md`.
 */
const baloo = localFont({
  src: "./fonts/baloo-2-latin.woff2",
  variable: "--font-baloo",
  weight: "400 800",
  display: "swap",
});

/*
 * La tipografía de AUM, aquí solo para los títulos.
 *
 * Es el vínculo de marca más directo que hay: quien vea BIntuitive y luego
 * aumcrsp.com reconoce la misma letra en los titulares. Baloo se queda para
 * todo lo demás —instrucciones, etiquetas, los juegos— porque su redondez se
 * lee mejor a los cuatro años y porque la geometría del panal está medida
 * contra sus métricas. Dos familias con un papel claro cada una, no dos
 * fuentes compitiendo.
 */
const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin.woff2",
  variable: "--font-bricolage",
  weight: "600 800",
  display: "swap",
});

const title = siteName;
const description = siteDescription;
const socialImageUrl = `${siteUrl}/bintuitive-og.png`;

const IOS_CHROME_RECOVERY_STYLE = `
html.bintuitive-ios-booting,
html.bintuitive-ios-booting body {
  background: #f5f4ee !important;
}

html.bintuitive-ios-booting body {
  opacity: 0 !important;
  pointer-events: none !important;
}

html.bintuitive-ios-booting::before {
  position: fixed;
  z-index: 2147483647;
  /*
   * El porcentaje de un elemento fixed sigue el viewport dinámico de Chrome y
   * salta cuando sus barras cambian de tamaño. svh conserva la altura del
   * viewport pequeño durante toda la transición.
   */
  top: 50%;
  top: 50svh;
  left: 50vw;
  width: 5.5rem;
  height: 5.5rem;
  border-radius: 1.25rem;
  background: url("/brand-mark.png") center / contain no-repeat;
  box-shadow: 0 0.75rem 2.5rem rgb(74 56 0 / 0.16);
  content: "";
  opacity: 0;
  transform: translate3d(-50%, -50%, 0);
  transition: opacity 180ms ease;
  will-change: opacity;
}

html.bintuitive-ios-booting.bintuitive-ios-logo-visible::before {
  opacity: 1;
}

html.bintuitive-ios-booting.bintuitive-ios-ready body {
  opacity: 1 !important;
  transition: opacity 180ms ease;
}

html.bintuitive-ios-booting.bintuitive-ios-ready::before {
  opacity: 0;
}

`;

/*
 * Chrome/iOS puede presentar una navegación abierta desde otra aplicación en
 * un WKWebView cuyo lienzo conserva el inset de la pestaña anterior. La página
 * no puede detectarlo: sus rectángulos, scrollY y visualViewport siguen siendo
 * correctos, aunque Chrome pinte todo detrás de sus barras. Una recarga sí
 * obliga al navegador a crear la superficie con los insets actuales.
 *
 * El script se instala antes de pintar, solo en CriOS y solo al entrar mediante
 * una navegación nueva. Todas las aperturas enseñan la misma pantalla de marca:
 * una primera entrada la funde con la aplicación al terminar de cargar y solo
 * una apertura posterior activa la recuperación. Mientras Chrome termina de
 * animar su barra se oculta el documento, de modo que nunca se enseña el layout
 * desplazado. sessionStorage sobrevive a la recarga y se consume en el segundo
 * documento, por lo que cada entrada se recarga una vez y nunca forma un bucle.
 * Las navegaciones internas y las partidas no se tocan.
 */
const IOS_CHROME_VIEWPORT_RECOVERY = String.raw`
(function () {
  if (!/CriOS\//.test(navigator.userAgent)) return;
  // Las rutas principales, las que se abren desde fuera: la portada —que es
  // por donde entra el icono instalado y el dominio—, el panal y las otras dos
  // pestañas. "/hexagons" sigue en la lista porque es la dirección anterior del
  // panal y hay quien la tiene guardada. "/explore" faltaba: el panal se mudó
  // ahí y la lista se quedó nombrando solo su dirección vieja, así que la
  // recuperación llevaba meses sin correr en la pantalla de entrada.
  if (!/^\/(explore|hexagons|progress|profile)?\/?$/.test(location.pathname)) return;

  var guard = "bintuitive:ios-chrome-viewport-reload";
  var lastEntryKey = "bintuitive:ios-chrome-last-entry";
  var entry = location.href;
  var bootClass = "bintuitive-ios-booting";
  var logoClass = "bintuitive-ios-logo-visible";
  var readyClass = "bintuitive-ios-ready";
  var root = document.documentElement;

  function revealAfterLoad(settleDelay) {
    addEventListener("load", function () {
      setTimeout(function () {
        // Chrome ya terminó de cambiar el tamaño y la posición de su lienzo.
        // El logo solo se pinta a partir de este punto, nunca mientras se mueve.
        root.classList.add(logoClass);
        setTimeout(function () {
          root.classList.add(readyClass);
          setTimeout(function () {
            root.classList.remove(readyClass);
            root.classList.remove(logoClass);
            root.classList.remove(bootClass);
          }, 220);
        }, 550);
      }, settleDelay);
    }, { once: true });
  }

  try {
    if (sessionStorage.getItem(guard) === entry) {
      sessionStorage.removeItem(guard);
      root.classList.add(bootClass);
      revealAfterLoad(350);
      return;
    }

    var navigations = performance.getEntriesByType("navigation");
    if (navigations.length && navigations[0].type !== "navigate") return;

    root.classList.add(bootClass);

    var now = Date.now();
    var lastEntry = Number(localStorage.getItem(lastEntryKey) || 0);
    localStorage.setItem(lastEntryKey, String(now));

    // Una entrada aislada nace bien. El fallo aparece al abrir otro enlace
    // desde WhatsApp mientras Chrome conserva la superficie de la anterior.
    if (!lastEntry || now - lastEntry > 24 * 60 * 60 * 1000) {
      revealAfterLoad(700);
      return;
    }

    addEventListener("load", function () {
      setTimeout(function () {
        try {
          sessionStorage.setItem(guard, entry);
          location.reload();
        } catch (_) {
          root.classList.remove(bootClass);
        }
      }, 1500);
    }, { once: true });
  } catch (_) {
    // Sin sessionStorage no es posible garantizar que la recarga no se repita.
    root.classList.remove(bootClass);
  }
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "BIntuitive",
    locale: "en_US",
    title,
    description,
    images: [
      {
        url: socialImageUrl,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "BIntuitive logo on a warm cream background",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [socialImageUrl],
  },
  /*
   * iOS no lee `display` del manifest: para que "Añadir a pantalla de inicio"
   * abra sin la barra del navegador hace falta declararlo aquí. No es un truco
   * heredado, es la única vía en Safari, y Next genera las etiquetas.
   */
  appleWebApp: {
    capable: true,
    title: siteName,
    statusBarStyle: "default",
  },
  other: {
    /*
     * De `appleWebApp.capable` Next genera el nombre estandarizado,
     * `mobile-web-app-capable`, que Safari solo entiende en versiones
     * recientes. El nombre con prefijo sigue siendo el que activa standalone
     * en un iPad de hace unos años, que es justo el dispositivo objetivo.
     * Duplicarlo no cuesta nada: quien entiende el nuevo ignora este.
     */
    "apple-mobile-web-app-capable": "yes",
    // La aplicación ya ofrece español e inglés. Además de ser redundante, el
    // panel nativo de traducción cambia los insets del viewport mientras
    // Chrome/iOS termina de abrir una pestaña desde WhatsApp.
    google: "notranslate",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // En la app de Android el hueco de la barra de estado y de la de gestos lo deja
  // Capacitor fuera de la página, y solo lo hace si esta no pide `cover`. Con
  // `cover`, las pantallas sin `AppShell` quedaban debajo de la hora y la batería.
  // En la de iPhone el de arriba lo deja `SafeAreaViewController` (Swift) y el de
  // abajo lo pone la página, como en la web: por eso ahí sí pide `cover`.
  viewportFit: IS_STORE_BUILD && !IS_IOS_APP ? "auto" : "cover",
  themeColor: "#ffc400",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${baloo.variable} ${bricolage.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: IOS_CHROME_RECOVERY_STYLE }} />
        <script
          dangerouslySetInnerHTML={{ __html: IOS_CHROME_VIEWPORT_RECOVERY }}
        />
      </head>
      <body className="font-sans antialiased">
        <LanguageProvider>
          <TextSizePreference />
          {IS_STORE_BUILD && <BackGesture />}
          <AccountGate>
            {SHOWS_ADS && <AdsStarter />}
            <AppShell>{children}</AppShell>
          </AccountGate>
        </LanguageProvider>
      </body>
    </html>
  );
}
