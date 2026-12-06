import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOWS_ACCOUNTS } from "@/lib/buildTarget";
import AuthCallbackClient from "./AuthCallbackClient";

export const metadata: Metadata = {
  title: "Welcome · BIntuitive",
  robots: { index: false },
};

export default function AuthCallbackPage() {
  // Un build de tienda sin Supabase no enseña las cuentas: ver `buildTarget.ts`.
  if (!SHOWS_ACCOUNTS) notFound();
  return <AuthCallbackClient />;
}
