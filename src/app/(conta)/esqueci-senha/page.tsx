import { Suspense } from "react";
import type { Metadata } from "next";
import FormRecuperarSenha from "@/components/conta/FormRecuperarSenha";
import TelaConta from "@/components/conta/TelaConta";
import Carregando from "@/components/ui/Carregando";

export const metadata: Metadata = {
  title: "Esqueci minha senha | Futura",
  description: "Crie uma nova senha para a sua conta da Futura.",
};

export default function PaginaEsqueciSenha() {
  return (
    <TelaConta foto="senha">
      <Suspense fallback={<Carregando />}>
        <FormRecuperarSenha />
      </Suspense>
    </TelaConta>
  );
}
