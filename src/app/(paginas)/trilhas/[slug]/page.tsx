import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Award, Clock, Layers } from "lucide-react";
import CursoCard from "@/components/inicio/CursoCard";
import { visualTrilha } from "@/components/inicio/SecaoTrilhas";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";
import Carregando from "@/components/ui/Carregando";
import { botaoPrimario } from "@/components/ui/formulario";
import { buscarCurso } from "@/lib/catalogo";
import { buscarTrilha, trilhas } from "@/lib/trilhas";

export function generateStaticParams() {
  return trilhas.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/trilhas/[slug]">): Promise<Metadata> {
  const trilha = buscarTrilha((await params).slug);
  return trilha
    ? { title: `Trilha ${trilha.nome} | Futura`, description: trilha.descricao }
    : { title: "Trilha não encontrada | Futura" };
}

export default function PaginaTrilha({ params }: PageProps<"/trilhas/[slug]">) {
  return (
    <Suspense fallback={<Carregando texto="Carregando trilha…" />}>
      <DetalhesTrilha params={params} />
    </Suspense>
  );
}

// Cor do cabeçalho de cada trilha (combina com o cartão da tela inicial)
const corCabecalho: Record<string, "azul" | "roxo" | "preto"> = {
  "primeiro-emprego": "azul",
  programacao: "roxo",
  "criacao-de-conteudo": "preto",
};

async function DetalhesTrilha({ params }: { params: Promise<{ slug: string }> }) {
  const trilha = buscarTrilha((await params).slug);
  if (!trilha) notFound();

  const cursos = trilha.cursos.map((id) => buscarCurso(id)).filter((c) => c !== undefined);
  const horas = cursos.reduce((s, c) => s + c.carga_horaria, 0);
  const modulos = cursos.reduce((s, c) => s + c.total_modulos, 0);
  const outras = trilhas.filter((t) => t.slug !== trilha.slug);
  const { icone: Icone } = visualTrilha[trilha.slug] ?? visualTrilha["primeiro-emprego"];

  return (
    <>
      <CabecalhoPagina
        cor={corCabecalho[trilha.slug] ?? "azul"}
        etiqueta="Trilha"
        titulo={trilha.nome}
        texto={trilha.descricao}
        lateral={
          <div className="hidden h-28 w-28 place-items-center rounded-lg bg-white/15 md:grid">
            <Icone className="h-14 w-14" strokeWidth={1.5} aria-hidden="true" />
          </div>
        }
      >
        <ul className="mt-7 flex flex-wrap gap-2.5 text-sm font-semibold">
          <li className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3.5 py-1.5">
            <Layers className="h-4 w-4" aria-hidden="true" />
            {cursos.length} cursos · {modulos} módulos
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3.5 py-1.5">
            <Clock className="h-4 w-4" aria-hidden="true" />
            {horas} horas no total
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3.5 py-1.5">
            <Award className="h-4 w-4" aria-hidden="true" />
            {cursos.length} certificados
          </li>
        </ul>
        {cursos[0] && (
          <Link href={`/cursos/${cursos[0].id}`} className={`mt-7 ${botaoPrimario}`}>
            Começar pelo primeiro curso
          </Link>
        )}
      </CabecalhoPagina>

      <section aria-labelledby="titulo-ordem" className="mx-auto mt-12 max-w-298 px-5">
        <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Passo a passo</p>
        <h2 id="titulo-ordem" className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">
          A ordem dos cursos
        </h2>

        <ol className="relative mt-8 grid gap-6">
          {/* Linha que liga os passos */}
          <span aria-hidden="true" className="absolute bottom-6 left-5.5 top-6 border-l-[3px] border-dashed border-secundaria/35" />
          {cursos.map((curso, i) => (
            <li key={curso.id} className="relative grid gap-3 pl-16">
              <span className="absolute left-0 top-0 grid h-11 w-11 place-items-center rounded-md bg-primaria text-lg font-extrabold text-white shadow-[0_0_0_5px_var(--color-fundo)]">
                {i + 1}
              </span>
              <p className="pt-2.5 text-sm font-semibold uppercase tracking-[0.12em] text-tinta-suave">
                {i === 0 ? "Comece por aqui" : i === cursos.length - 1 ? "Para fechar a trilha" : "Em seguida"}
              </p>
              <CursoCard curso={curso} />
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="titulo-outras" className="mx-auto mt-16 max-w-298 px-5">
        <h2 id="titulo-outras" className="text-[22px] font-extrabold uppercase tracking-wider">
          Outras trilhas
        </h2>
        <ul className="mt-5 grid gap-5 md:grid-cols-2">
          {outras.map((t) => {
            const { icone: I, fundo } = visualTrilha[t.slug] ?? visualTrilha["primeiro-emprego"];
            return (
              <li key={t.slug}>
                <Link
                  href={`/trilhas/${t.slug}`}
                  className="group flex items-center gap-4 rounded-lg border-2 border-borda bg-white p-5 hover:border-secundaria/40"
                >
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-md text-white ${fundo}`}>
                    <I className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold group-hover:text-secundaria">{t.nome}</span>
                    <span className="block text-sm text-tinta-suave">{t.resumo}</span>
                  </span>
                  <ArrowRight className="h-5 w-5 text-primaria transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
