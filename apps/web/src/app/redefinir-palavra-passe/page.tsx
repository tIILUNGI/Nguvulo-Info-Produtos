import type { Metadata } from "next";
import { ResetPasswordView } from "@/components/reset-password-view";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Definir nova palavra-passe",
  description: "Define uma nova palavra-passe para a tua conta NGuvulo.",
  path: "/redefinir-palavra-passe",
  noIndex: true,
});

export default function ResetPasswordPage() {
  return <ResetPasswordView />;
}
