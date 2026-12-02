import type { Metadata } from "next";
import MeusCertificados from "@/components/aluno/MeusCertificados";

export const metadata: Metadata = {
  title: "Meus certificados | Futura",
};

export default function PaginaCertificados() {
  return <MeusCertificados />;
}
