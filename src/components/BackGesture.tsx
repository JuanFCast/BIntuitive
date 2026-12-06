"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { nextTrail, runBackHandler } from "@/lib/backGesture";
import { normalizePath } from "@/lib/routes";

declare global {
  interface Window {
    /** Lo llama `MainActivity.java`. `false`: no hay adónde volver. */
    bintuitiveBack?: () => boolean;
  }
}

/**
 * Contesta al gesto Atrás de Android (ver `backGesture.ts`). No pinta nada y
 * solo se monta en el build de tienda.
 */
export default function BackGesture() {
  const router = useRouter();
  const path = normalizePath(usePathname());
  const trailRef = useRef<string[]>([]);

  useEffect(() => {
    trailRef.current = nextTrail(trailRef.current, path);
  }, [path]);

  useEffect(() => {
    window.bintuitiveBack = () => {
      if (runBackHandler()) return true;
      const previous = trailRef.current[trailRef.current.length - 2];
      if (!previous) return false;
      router.replace(previous);
      return true;
    };
    return () => {
      delete window.bintuitiveBack;
    };
  }, [router]);

  return null;
}
