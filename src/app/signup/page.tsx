import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOWS_ACCOUNTS } from "@/lib/buildTarget";
import SignUpClient from "./SignUpClient";

export const metadata: Metadata = {
  title: "Create an account · BIntuitive",
};

export default function SignUpPage() {
  // Un build de tienda sin Supabase no enseña las cuentas: ver `buildTarget.ts`.
  if (!SHOWS_ACCOUNTS) notFound();
  return <SignUpClient />;
}
