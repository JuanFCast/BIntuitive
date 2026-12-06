import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOWS_ACCOUNTS } from "@/lib/buildTarget";
import SignInClient from "./SignInClient";

export const metadata: Metadata = {
  title: "Sign in · BIntuitive",
};

export default function SignInPage() {
  // Un build de tienda sin Supabase no enseña las cuentas: ver `buildTarget.ts`.
  if (!SHOWS_ACCOUNTS) notFound();
  return <SignInClient />;
}
