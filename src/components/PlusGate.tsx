"use client";

import { useEffect, useState, type ReactNode } from "react";
import PlusScreen from "./PlusScreen";
import { usePlus } from "@/lib/plus";
import { EXPLORE } from "@/lib/routes";

/**
 * La puerta de un juego de Plus: con Plus, el juego; sin él, la pantalla que lo
 * ofrece. Donde Plus no se vende (la web, un build sin configurar) el juego está
 * abierto: un candado que no se puede abrir pagando no es una oferta.
 *
 * Una vez abierta no se cierra hasta salir: si la suscripción caduca en mitad de
 * una partida, la partida se termina.
 */
export default function PlusGate({ children }: { children: ReactNode }) {
  const { status } = usePlus();
  const open = status === "active" || status === "unavailable";
  const [wasOpen, setWasOpen] = useState(open);

  useEffect(() => {
    if (open) setWasOpen(true);
  }, [open]);

  if (open || wasOpen) return children;
  if (status === "loading") return <main className="min-h-dvh bg-cream" aria-busy="true" />;
  return <PlusScreen backHref={EXPLORE} />;
}
