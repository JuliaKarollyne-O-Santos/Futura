import { Suspense } from "react";
import type { Metadata } from "next";
import FormCadastro from "@/components/conta/FormCadastro";
import TelaConta from "@/components/conta/TelaConta";
import Carregando from "@/components/ui/Carregando";

export const metadata: Metadata = {
  title: "Criar conta | Futura",
  description: "Crie sua conta grátis na Futura e comece a estudar hoje.",
};

export default function PaginaCadastro() {
  return (
    <TelaConta foto="cadastro" compacto>
      <Suspense fallback={<Carregando />}>
        <FormCadastro />
      </Suspense>
    </TelaConta>
  );
}
