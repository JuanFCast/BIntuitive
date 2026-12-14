import LandingClient from "./LandingClient";

/*
 * La portada publica: lo primero que ve quien teclea el dominio.
 *
 * Presenta BIntuitive y es donde se crea la cuenta o se entra con ella: sin
 * cuenta no se juega (`AccountGate`). El panal vive en `/explore`.
 *
 * El titulo se hereda del layout: el nombre del sitio a secas es exactamente
 * lo que quiere ver quien guarda esta direccion en marcadores.
 */
export default function LandingPage() {
  return <LandingClient />;
}
