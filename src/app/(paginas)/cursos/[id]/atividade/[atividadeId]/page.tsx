import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Questionario from "@/components/cursos/Questionario";
import Carregando from "@/components/ui/Carregando";
import { buscarCurso, listarCursos, todasAsAtividades } from "@/lib/catalogo";

export function generateStaticParams() {
  return listarCursos().flatMap((c) =>
    todasAsAtividades(c).map(({ atividade }) => ({ id: String(c.id), atividadeId: String(atividade.id) }))
  );
}

function encontrar(id: string, atividadeId: string) {
  const curso = buscarCurso(id);
  const achado = curso && todasAsAtividades(curso).find(({ atividade }) => atividade.id === Number(atividadeId));
  return curso && achado ? { curso, ...achado } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/cursos/[id]/atividade/[atividadeId]">): Promise<Metadata> {
  const { id, atividadeId } = await params;
  const achado = encontrar(id, atividadeId);
  return {
    title: achado ? `${achado.atividade.titulo}: ${achado.modulo.nome} | Futura` : "Atividade não encontrada | Futura",
  };
}

export default function PaginaAtividade({ params }: PageProps<"/cursos/[id]/atividade/[atividadeId]">) {
  return (
    <Suspense fallback={<Carregando texto="Carregando atividade…" />}>
      <Atividade params={params} />
    </Suspense>
  );
}

async function Atividade({ params }: { params: Promise<{ id: string; atividadeId: string }> }) {
  const { id, atividadeId } = await params;
  const achado = encontrar(id, atividadeId);
  if (!achado) notFound();
  return <Questionario curso={achado.curso} atividadeId={achado.atividade.id} />;
}
