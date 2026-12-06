import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOWS_ACCOUNTS } from "@/lib/buildTarget";
import ResetPasswordClient from "./ResetPasswordClient";

export const metadata: Metadata = {
  title: "Choose a new password · BIntuitive",
  robots: { index: false },
};

export default function ResetPasswordPage() {
  // Un build de tienda sin Supabase no enseña las cuentas: ver `buildTarget.ts`.
  if (!SHOWS_ACCOUNTS) notFound();
  return <ResetPasswordClient />;
}
