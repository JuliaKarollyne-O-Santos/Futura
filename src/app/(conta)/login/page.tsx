import { Suspense } from "react";
import type { Metadata } from "next";
import FormLogin from "@/components/conta/FormLogin";
import TelaConta from "@/components/conta/TelaConta";
import Carregando from "@/components/ui/Carregando";

export const metadata: Metadata = {
  title: "Entrar | Futura",
  description: "Entre na sua conta da Futura para continuar os seus cursos.",
};

export default function PaginaLogin() {
  return (
    <TelaConta foto="login">
      {/* O formulário lê o ?voltar= do endereço para levar a pessoa de volta depois de entrar */}
      <Suspense fallback={<Carregando />}>
        <FormLogin />
      </Suspense>
    </TelaConta>
  );
}
