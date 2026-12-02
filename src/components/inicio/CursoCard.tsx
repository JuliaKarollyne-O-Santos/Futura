import Link from "next/link";
import { BriefcaseBusiness, Clock, Code, Languages, Layers, Mic, Palette, Table, type LucideIcon } from "lucide-react";
import type { CategoriaCurso, CursoResumo } from "@/types/curso";

// Cor e ícone do quadrado de cada categoria (também usado na página do curso)
export const visualCategoria: Record<CategoriaCurso, { fundo: string; icone: LucideIcon; corIcone: string }> = {
  planilhas: { fundo: "bg-primaria", icone: Table, corIcone: "text-white" },
  programacao: { fundo: "bg-secundaria", icone: Code, corIcone: "text-white" },
  comunicacao: { fundo: "bg-detalhes", icone: Mic, corIcone: "text-tinta" },
  design: { fundo: "bg-primaria", icone: Palette, corIcone: "text-white" },
  negocios: { fundo: "bg-secundaria", icone: BriefcaseBusiness, corIcone: "text-white" },
  idiomas: { fundo: "bg-detalhes", icone: Languages, corIcone: "text-tinta" },
};
const visual = visualCategoria;

export default function CursoCard({ curso }: { curso: CursoResumo }) {
  const { fundo, icone: Icone, corIcone } = visual[curso.categoria];

  return (
    <article className="flex gap-4 rounded-lg border-2 border-borda bg-white p-4 transition-shadow hover:shadow-[0_12px_28px_rgba(30,27,46,0.08)] sm:gap-5 sm:p-5">
      <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-md sm:h-21 sm:w-21 ${fundo}`}>
        <Icone className={`h-8 w-8 sm:h-10 sm:w-10 ${corIcone}`} strokeWidth={1.7} aria-hidden="true" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[17px] font-bold leading-snug">{curso.nome}</h3>
          <span className="shrink-0 rounded-md bg-secundaria/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-secundaria">
            {curso.nivel}
          </span>
        </div>

        <dl className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-tinta-suave">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <dt className="sr-only">Carga horária</dt>
            <dd>{curso.carga_horaria} horas</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <dt className="sr-only">Módulos</dt>
            <dd>{curso.total_modulos} módulos</dd>
          </div>
        </dl>

        <p className="mt-2 line-clamp-2 text-sm text-tinta-suave">{curso.descricao}</p>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 border-t border-[#efedf4] pt-3">
            <small className="truncate text-[13px] text-tinta-suave">{curso.professor}</small>
            <Link
              href={`/cursos/${curso.id}`}
              className="shrink-0 rounded-md border-2 border-primaria px-3.5 py-1.5 text-[13px] font-bold text-primaria hover:bg-primaria hover:text-white"
            >
              Ver curso
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
