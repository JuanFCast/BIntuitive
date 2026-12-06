import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOWS_ACCOUNTS } from "@/lib/buildTarget";
import ForgotPasswordClient from "./ForgotPasswordClient";

export const metadata: Metadata = {
  title: "Recover your password · BIntuitive",
};

export default function ForgotPasswordPage() {
  // Un build de tienda sin Supabase no enseña las cuentas: ver `buildTarget.ts`.
  if (!SHOWS_ACCOUNTS) notFound();
  return <ForgotPasswordClient />;
}
