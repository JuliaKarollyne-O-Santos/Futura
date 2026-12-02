import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SalaDeAula from "@/components/cursos/SalaDeAula";
import Carregando from "@/components/ui/Carregando";
import { buscarCurso, listarCursos, todasAsAulas } from "@/lib/catalogo";

export function generateStaticParams() {
  return listarCursos().flatMap((c) =>
    todasAsAulas(c).map(({ aula }) => ({ id: String(c.id), aulaId: String(aula.id) }))
  );
}

function encontrar(id: string, aulaId: string) {
  const curso = buscarCurso(id);
  const aula = curso && todasAsAulas(curso).find(({ aula }) => aula.id === Number(aulaId))?.aula;
  return curso && aula ? { curso, aula } : null;
}

export async function generateMetadata({ params }: PageProps<"/cursos/[id]/aula/[aulaId]">): Promise<Metadata> {
  const { id, aulaId } = await params;
  const achado = encontrar(id, aulaId);
  return { title: achado ? `${achado.aula.titulo} | ${achado.curso.nome}` : "Aula não encontrada | Futura" };
}

export default function PaginaAula({ params }: PageProps<"/cursos/[id]/aula/[aulaId]">) {
  return (
    <Suspense fallback={<Carregando texto="Carregando aula…" />}>
      <Aula params={params} />
    </Suspense>
  );
}

async function Aula({ params }: { params: Promise<{ id: string; aulaId: string }> }) {
  const { id, aulaId } = await params;
  const achado = encontrar(id, aulaId);
  if (!achado) notFound();
  return <SalaDeAula curso={achado.curso} aulaId={achado.aula.id} />;
}
