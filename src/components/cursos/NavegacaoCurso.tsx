"use client";

import Link from "next/link";
import { CircleCheck, CirclePlay, FileText, ListChecks } from "lucide-react";
import BarraProgresso from "@/components/cursos/BarraProgresso";
import { hrefAtividade, hrefAula, type ProgressoCurso } from "@/lib/progresso";
import type { CursoCompleto } from "@/types/curso";

export type ItemCurso = { tipo: "aula" | "atividade"; id: number; titulo: string; href: string };

/** Todas as aulas e atividades do curso, na ordem em que devem ser feitas */
export function itensDoCurso(curso: CursoCompleto): ItemCurso[] {
  return curso.modulos.flatMap((m) => [
    ...m.aulas.map((a) => ({ tipo: "aula" as const, id: a.id, titulo: a.titulo, href: hrefAula(curso.id, a.id) })),
    ...m.atividades.map((a) => ({
      tipo: "atividade" as const,
      id: a.id,
      titulo: a.titulo,
      href: hrefAtividade(curso.id, a.id),
    })),
  ]);
}

// Lista lateral da sala de aula, com o item aberto em destaque
export default function NavegacaoCurso({
  curso,
  progresso,
  atual,
}: {
  curso: CursoCompleto;
  progresso: ProgressoCurso;
  atual: { tipo: "aula" | "atividade"; id: number };
}) {
  return (
    <nav aria-label="Conteúdo do curso" className="rounded-lg border-2 border-borda bg-white p-5">
      <Link href={`/cursos/${curso.id}`} className="block font-bold leading-snug hover:text-secundaria">
        {curso.nome}
      </Link>
      <div className="mt-4">
        <BarraProgresso percentual={progresso.percentual} />
      </div>

      <ol className="mt-5 grid gap-4">
        {curso.modulos.map((modulo) => (
          <li key={modulo.id}>
            <p className="px-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-secundaria">
              Módulo {modulo.ordem}: {modulo.nome}
            </p>
            <ul className="mt-1.5 grid gap-0.5">
              {modulo.aulas.map((aula) => {
                const ativo = atual.tipo === "aula" && atual.id === aula.id;
                const feita = progresso.aulasConcluidas.has(aula.id);
                const Icone = feita ? CircleCheck : aula.tipo_midia === "video" ? CirclePlay : FileText;
                return (
                  <li key={aula.id}>
                    <Link
                      href={hrefAula(curso.id, aula.id)}
                      aria-current={ativo ? "page" : undefined}
                      className={`flex items-start gap-2.5 rounded-md px-2 py-2 text-sm ${
                        ativo ? "bg-secundaria font-semibold text-white" : "hover:bg-secundaria/[0.06]"
                      }`}
                    >
                      <Icone
                        className={`mt-px h-4.5 w-4.5 shrink-0 ${ativo ? "text-white" : feita ? "text-emerald-600" : "text-primaria"}`}
                        aria-hidden="true"
                      />
                      <span className="flex-1">
                        {aula.titulo}
                        {feita && <span className="sr-only"> (concluída)</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
              {modulo.atividades.map((atividade) => {
                const ativo = atual.tipo === "atividade" && atual.id === atividade.id;
                const nota = progresso.melhoresNotas.get(atividade.id);
                const aprovada = nota !== undefined && nota >= atividade.nota_minima;
                const Icone = aprovada ? CircleCheck : ListChecks;
                return (
                  <li key={atividade.id}>
                    <Link
                      href={hrefAtividade(curso.id, atividade.id)}
                      aria-current={ativo ? "page" : undefined}
                      className={`flex items-start gap-2.5 rounded-md px-2 py-2 text-sm font-semibold ${
                        ativo ? "bg-secundaria text-white" : "hover:bg-detalhes/15"
                      }`}
                    >
                      <Icone
                        className={`mt-px h-4.5 w-4.5 shrink-0 ${ativo ? "text-white" : aprovada ? "text-emerald-600" : "text-[#c77700]"}`}
                        aria-hidden="true"
                      />
                      <span className="flex-1">
                        {atividade.titulo}
                        {aprovada && <span className="sr-only"> (aprovada)</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
    </nav>
  );
}
