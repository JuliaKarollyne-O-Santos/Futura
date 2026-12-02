import { Suspense } from "react";
import type { Metadata } from "next";
import Catalogo from "@/components/cursos/Catalogo";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";
import Carregando from "@/components/ui/Carregando";

export const metadata: Metadata = {
  title: "Cursos | Futura",
  description: "Veja todos os cursos da Futura e encontre o próximo que você vai fazer.",
};

export default function PaginaCursos() {
  return (
    <>
      <CabecalhoPagina
        cor="roxo"
        etiqueta="Catálogo"
        titulo="Todos os cursos"
        texto="Busque pelo nome, filtre por área e nível e veja o que cada curso ensina antes de se matricular."
      />
      {/* O catálogo lê a busca e os filtros do endereço (?busca=…&categoria=…) */}
      <Suspense fallback={<Carregando texto="Carregando cursos…" />}>
        <Catalogo />
      </Suspense>
    </>
  );
}
