import type { Metadata } from "next";
import AuthCallbackClient from "./AuthCallbackClient";

export const metadata: Metadata = {
  title: "Welcome · BIntuitive",
  robots: { index: false },
};

export default function AuthCallbackPage() {
  return <AuthCallbackClient />;
}
