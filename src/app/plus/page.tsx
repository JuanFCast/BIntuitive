import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlusScreen from "@/components/PlusScreen";
import { SHOWS_PLUS } from "@/lib/buildTarget";
import { PROFILE } from "@/lib/routes";

export const metadata: Metadata = {
  title: "BIntuitive Plus",
};

export default function PlusPage() {
  // La web y un build de tienda sin configurar no venden Plus: ver `buildTarget.ts`.
  if (!SHOWS_PLUS) notFound();
  return <PlusScreen backHref={PROFILE} />;
}
