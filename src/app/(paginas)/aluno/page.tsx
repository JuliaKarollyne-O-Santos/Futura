import type { Metadata } from "next";
import MeusCursos from "@/components/aluno/MeusCursos";

export const metadata: Metadata = {
  title: "Meus cursos | Futura",
};

export default function PaginaAluno() {
  return <MeusCursos />;
}
