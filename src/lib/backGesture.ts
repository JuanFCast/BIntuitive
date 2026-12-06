"use client";

import { useEffect, useRef } from "react";
import { AUTH_CALLBACK, EXPLORE, LANDING, RESET_PASSWORD } from "./routes";

/**
 * El gesto Atrás de Android, en la app de tienda.
 *
 * Sin esto cerraba la aplicación entera, también en plena partida. Quien lo
 * recibe es `MainActivity.java`, que pregunta a la página con
 * `window.bintuitiveBack()` (lo pone `BackGesture`): si la página no tiene nada
 * que hacer con él, la aplicación pasa a segundo plano.
 *
 * Hay dos respuestas posibles, en este orden: la de lo que esté abierto encima
 * (`useBackHandler`) y, si no hay nada, volver a la pantalla anterior
 * (`nextTrail`). En la web nadie llama a nada de esto.
 */

const handlers: { run: () => void }[] = [];

/**
 * Se queda con el gesto Atrás mientras `active` sea cierto. Manda el último en
 * activarse: la ayuda abierta encima de una partida se cierra antes de que la
 * partida pregunte si se quiere salir.
 */
export function useBackHandler(active: boolean, onBack: () => void): void {
  // Por ref, para que una función nueva en cada render no cambie el orden.
  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  });

  useEffect(() => {
    if (!active) return;
    const entry = { run: () => onBackRef.current() };
    handlers.push(entry);
    return () => {
      handlers.splice(handlers.indexOf(entry), 1);
    };
  }, [active]);
}

/** Devuelve `true` si algo abierto se quedó con el gesto. */
export function runBackHandler(): boolean {
  const top = handlers[handlers.length - 1];
  if (!top) return false;
  top.run();
  return true;
}

/**
 * El camino de vuelta tras entrar en `path`: la última es la pantalla actual y
 * la de antes, adonde lleva Atrás.
 *
 * No es el historial del navegador a propósito. Salir de un juego **navega** al
 * panal, así que con el historial Atrás volvería a meterse en el juego recién
 * terminado. Aquí volver a una pantalla ya visitada recorta el camino, el panal
 * cuelga siempre de la portada y un juego siempre del panal. Las dos pantallas
 * que cierran un trámite de cuenta también cuelgan de la portada: detrás solo
 * tienen un formulario que ya se usó.
 */
export function nextTrail(trail: readonly string[], path: string): string[] {
  if (path === LANDING) return [LANDING];
  if (path === EXPLORE || path === AUTH_CALLBACK || path === RESET_PASSWORD) {
    return [LANDING, path];
  }
  if (path === "/game" || path.startsWith("/game/")) {
    return [LANDING, EXPLORE, path];
  }
  const visited = trail.indexOf(path);
  if (visited >= 0) return trail.slice(0, visited + 1);
  return [...(trail.length > 0 ? trail : [LANDING]), path];
}
