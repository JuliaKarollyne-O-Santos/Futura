import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import Aparecer from "@/components/Aparecer";
import { visualTrilha } from "@/components/inicio/SecaoTrilhas";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";
import { buscarCurso } from "@/lib/catalogo";
import { trilhas } from "@/lib/trilhas";

export const metadata: Metadata = {
  title: "Trilhas | Futura",
  description: "Sequências de cursos sobre um mesmo objetivo, na ordem certa para fazer.",
};

export default function PaginaTrilhas() {
  return (
    <>
      <CabecalhoPagina
        etiqueta="Trilhas"
        titulo="Não sabe por onde começar?"
        texto="As trilhas juntam cursos sobre um mesmo objetivo, na ordem certa para fazer. Termine cada curso e ganhe um certificado por ele."
      />

      <div className="mx-auto mt-10 grid max-w-298 gap-8 px-5">
        {trilhas.map((trilha, i) => {
          const { icone: Icone, fundo } = visualTrilha[trilha.slug] ?? visualTrilha["primeiro-emprego"];
          const cursos = trilha.cursos.map((id) => buscarCurso(id)).filter((c) => c !== undefined);
          const horas = cursos.reduce((s, c) => s + c.carga_horaria, 0);
          return (
            <Aparecer key={trilha.slug} atraso={i * 100}>
              <article className="grid overflow-hidden rounded-lg border-2 border-borda bg-white md:grid-cols-[340px_1fr]">
                <div className={`relative overflow-hidden p-7 text-white ${fundo}`}>
                  <div aria-hidden="true" className="absolute -right-10 -top-10 h-36 w-36 rounded-full border-2 border-white/15" />
                  <div className="grid h-12 w-12 place-items-center rounded-md bg-white/15">
                    <Icone className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold">{trilha.nome}</h2>
                  <p className="mt-1.5 text-[15px] text-white/85">{trilha.descricao}</p>
                  <p className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-white/15 px-3 py-1 text-sm font-semibold">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    {cursos.length} cursos · {horas} horas
                  </p>
                </div>

                <div className="flex flex-col p-6 md:p-7">
                  <ol className="grid gap-3">
                    {cursos.map((curso, n) => (
                      <li key={curso.id}>
                        <Link
                          href={`/cursos/${curso.id}`}
                          className="group flex items-center gap-4 rounded-md px-3 py-2.5 hover:bg-secundaria/[0.06]"
                        >
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primaria font-extrabold text-white">
                            {n + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-bold group-hover:text-secundaria">{curso.nome}</span>
                            <span className="block text-[13px] text-tinta-suave">
                              {curso.carga_horaria} horas · {curso.nivel}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                  <Link
                    href={`/trilhas/${trilha.slug}`}
                    className="mt-5 inline-flex items-center gap-1.5 self-start rounded-md border-2 border-primaria px-5 py-2.5 font-bold text-primaria hover:bg-primaria hover:text-white"
                  >
                    Ver trilha completa
                    <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </Aparecer>
          );
        })}
      </div>
    </>
  );
}
