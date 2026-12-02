import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, CircleCheck, Clock, GraduationCap, Layers, MonitorPlay, Users } from "lucide-react";
import ConteudoCurso from "@/components/cursos/ConteudoCurso";
import PainelMatricula from "@/components/cursos/PainelMatricula";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";
import Carregando from "@/components/ui/Carregando";
import { areas, buscarCurso, duracaoTotal, listarCursos, todasAsAulas } from "@/lib/catalogo";

// Gera as páginas de todos os cursos do catálogo no build
export function generateStaticParams() {
  return listarCursos().map((c) => ({ id: String(c.id) }));
}

export async function generateMetadata({ params }: PageProps<"/cursos/[id]">): Promise<Metadata> {
  const curso = buscarCurso((await params).id);
  return curso ? { title: `${curso.nome} | Futura`, description: curso.descricao } : { title: "Curso não encontrado | Futura" };
}

export default function PaginaCurso({ params }: PageProps<"/cursos/[id]">) {
  return (
    <Suspense fallback={<Carregando texto="Carregando curso…" />}>
      <DetalhesCurso params={params} />
    </Suspense>
  );
}

async function DetalhesCurso({ params }: { params: Promise<{ id: string }> }) {
  const curso = buscarCurso((await params).id);
  if (!curso) notFound();

  const area = areas.find((a) => a.valor === curso.area);
  const totalAulas = todasAsAulas(curso).length;
  const horasDeAula = Math.round((duracaoTotal(curso) / 60) * 10) / 10;

  return (
    <>
      <nav aria-label="Você está em" className="mx-auto max-w-298 px-5 pt-5 text-sm text-tinta-suave">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-secundaria">
              Início
            </Link>
          </li>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <li>
            <Link href="/cursos" className="hover:text-secundaria">
              Cursos
            </Link>
          </li>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <li aria-current="page" className="font-semibold text-tinta">
            {curso.nome}
          </li>
        </ol>
      </nav>

      <div className="-mt-2">
        <CabecalhoPagina etiqueta={area?.nome ?? "Curso"} titulo={curso.nome} texto={curso.descricao}>
          <ul className="mt-7 flex flex-wrap gap-2.5 text-sm font-semibold">
            <li className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3.5 py-1.5">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {curso.carga_horaria} horas
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3.5 py-1.5">
              <Layers className="h-4 w-4" aria-hidden="true" />
              {curso.total_modulos} módulos
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3.5 py-1.5">
              <MonitorPlay className="h-4 w-4" aria-hidden="true" />
              {totalAulas} aulas
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3.5 py-1.5">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              {curso.nivel}
            </li>
          </ul>
          <p className="mt-5 text-[15px] text-white/85">
            Com <strong className="text-white">{curso.professor}</strong>
          </p>
        </CabecalhoPagina>
      </div>

      <div className="mx-auto mt-10 grid max-w-298 items-start gap-10 px-5 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-10">
          <section aria-labelledby="titulo-objetivos">
            <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">O que você vai aprender</p>
            <h2 id="titulo-objetivos" className="text-[24px] font-extrabold uppercase leading-[1.1] tracking-wider">
              Objetivos do curso
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {curso.objetivos.map((obj) => (
                <li key={obj} className="flex items-start gap-2.5 rounded-md border-2 border-borda bg-white p-4 text-[15px] font-medium">
                  <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-secundaria" aria-hidden="true" />
                  {obj}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="titulo-publico" className="flex gap-4 rounded-lg bg-secundaria/6 p-6">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-secundaria/10">
              <Users className="h-5.5 w-5.5 text-secundaria" aria-hidden="true" />
            </div>
            <div>
              <h2 id="titulo-publico" className="text-[17px] font-bold">
                Para quem é este curso
              </h2>
              <p className="mt-1 text-tinta-suave">{curso.publico}</p>
            </div>
          </section>

          <section aria-labelledby="titulo-conteudo">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Conteúdo</p>
                <h2 id="titulo-conteudo" className="text-[24px] font-extrabold uppercase leading-[1.1] tracking-wider">
                  Módulos e aulas
                </h2>
              </div>
              <p className="text-sm text-tinta-suave">
                {curso.total_modulos} módulos · {totalAulas} aulas · cerca de {horasDeAula.toLocaleString("pt-BR")} h de aula
              </p>
            </div>
            <ConteudoCurso curso={curso} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <PainelMatricula curso={curso} />
        </aside>
      </div>
    </>
  );
}
