"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import BrandMark from "./BrandMark";
import { useAccount } from "@/lib/account";
import { useCloudSave } from "@/lib/cloudSync";
import { usePlusGrant } from "@/lib/plusGrant";
import { LANDING, normalizePath, OPEN_ROUTES } from "@/lib/routes";

const openRoutes = new Set<string>(OPEN_ROUTES);

/**
 * La puerta: sin cuenta no se juega.
 *
 * Envuelve la aplicación entera y deja pasar siempre a las pantallas de
 * `OPEN_ROUTES` —la portada, las de cuenta y las legales—. Al resto solo se
 * entra con sesión; sin ella se vuelve a la portada, que es donde se crea.
 * Cerrar la sesión o borrar la cuenta a mitad de algo también lleva allí.
 *
 * Mientras se lee la sesión guardada se enseña la marca y no la pantalla: si no,
 * quien no ha entrado vería un instante el panal. La primera vez que una cuenta
 * entra en un aparato se espera además a su progreso, unos segundos como mucho
 * (`useCloudSave`). Sin proyecto de Supabase no hay
 * cuentas que crear, así que la puerta se queda abierta: solo pasa en desarrollo,
 * porque `build:store` no construye sin él.
 *
 * Es una regla del producto y no una medida de seguridad: los juegos viajan
 * dentro de la aplicación y no hay nada secreto detrás.
 */
export default function AccountGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const account = useAccount();
  const { status } = account;
  const userId = account.status === "signed-in" ? account.user.id : null;
  const hasSave = useCloudSave(userId);
  usePlusGrant(userId);
  const isOpen = openRoutes.has(normalizePath(usePathname()));
  const turnedAway = !isOpen && status === "signed-out";

  useEffect(() => {
    if (turnedAway) router.replace(LANDING);
  }, [turnedAway, router]);

  if (isOpen || hasSave || status === "unavailable") return children;

  return (
    <main
      className="flex min-h-[100svh] items-center justify-center bg-cream"
      aria-busy="true"
    >
      <BrandMark size={84} priority />
    </main>
  );
}
