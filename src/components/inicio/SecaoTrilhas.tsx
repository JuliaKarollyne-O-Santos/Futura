import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Code, Palette, type LucideIcon } from "lucide-react";
import Aparecer from "@/components/Aparecer";
import { trilhas } from "@/lib/trilhas";

// Ícone e cor de cada trilha (pelo slug). Também usado nas páginas /trilhas.
export const visualTrilha: Record<string, { icone: LucideIcon; fundo: string }> = {
  "primeiro-emprego": { icone: BriefcaseBusiness, fundo: "bg-primaria" },
  programacao: { icone: Code, fundo: "bg-secundaria" },
  "criacao-de-conteudo": { icone: Palette, fundo: "bg-[#111014]" },
};

export default function SecaoTrilhas() {
  return (
    <section id="trilhas" className="pt-20">
      <div className="mx-auto max-w-298 px-5">
        <Aparecer className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Trilhas</p>
            <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">
              Não sabe por onde começar?
            </h2>
            <p className="mt-3 text-tinta-suave">
              As trilhas juntam cursos sobre um mesmo objetivo, na ordem certa para fazer.
            </p>
          </div>
          <Link href="/trilhas" className="font-bold text-primaria hover:underline">
            Ver todas as trilhas
          </Link>
        </Aparecer>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {trilhas.map((trilha, i) => {
            const { icone: Icone, fundo } = visualTrilha[trilha.slug] ?? visualTrilha["primeiro-emprego"];
            return (
              <Aparecer key={trilha.slug} atraso={i * 120} className="grid">
                <Link
                  href={`/trilhas/${trilha.slug}`}
                  className={`group relative flex flex-col overflow-hidden rounded-lg p-6 text-white ${fundo}`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute -right-10 -top-10 h-36 w-36 rounded-full border-2 border-white/15"
                  />
                  <div className="grid h-12 w-12 place-items-center rounded-md bg-white/15">
                    <Icone className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{trilha.nome}</h3>
                  <p className="mt-1.5 text-[15px] text-white/85">{trilha.descricao}</p>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {trilha.temas.map((tema) => (
                      <li key={tema} className="rounded-md bg-white/15 px-3 py-1 text-xs font-semibold">
                        {tema}
                      </li>
                    ))}
                  </ul>

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-bold text-detalhes">
                    Ver trilha
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </Aparecer>
            );
          })}
        </div>
      </div>
    </section>
  );
}
