import type { Metadata } from "next";
import { AuthView } from "@/components/auth-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Entrar ou criar conta",
  description:
    "Entra na tua conta NGuvulo ou cria uma conta gratuita para comprar, vender e acompanhar as tuas oportunidades no marketplace digital de Angola.",
  path: "/login",
});

export default function LoginPage() {
  return <AuthView />;
}
