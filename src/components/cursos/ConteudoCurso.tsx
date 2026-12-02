"use client";

import Link from "next/link";
import { ChevronDown, CircleCheck, CirclePlay, FileText, ListChecks, Lock } from "lucide-react";
import { formatarNota, hrefAtividade, hrefAula } from "@/lib/progresso";
import { useCursoAluno } from "@/lib/use-curso-aluno";
import type { CursoCompleto } from "@/types/curso";

// Lista de módulos, aulas e atividades. Para quem está matriculado, cada item vira um link
// e mostra o que já foi feito.
export default function ConteudoCurso({ curso }: { curso: CursoCompleto }) {
  const { matricula, progresso } = useCursoAluno(curso);
  const liberado = Boolean(matricula);

  return (
    <div className="mt-6 grid gap-3">
      {curso.modulos.map((modulo, i) => {
        const feitasNoModulo = modulo.aulas.filter((a) => progresso?.aulasConcluidas.has(a.id)).length;
        return (
          <details
            key={modulo.id}
            open={i === 0}
            className="group rounded-md border-2 border-borda bg-white open:border-secundaria/30"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-secundaria">
                  Módulo {modulo.ordem}
                </span>
                <span className="block font-bold">{modulo.nome}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="hidden text-sm text-tinta-suave sm:inline">
                  {liberado ? `${feitasNoModulo}/${modulo.aulas.length} aulas` : `${modulo.aulas.length} aulas`}
                </span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-secundaria transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </span>
            </summary>

            <ul className="border-t border-[#efedf4] px-2 py-2">
              {modulo.aulas.map((aula) => {
                const feita = progresso?.aulasConcluidas.has(aula.id);
                const IconeTipo = aula.tipo_midia === "video" ? CirclePlay : FileText;
                const conteudo = (
                  <>
                    {feita ? (
                      <CircleCheck className="h-5 w-5 shrink-0 text-emerald-600" aria-label="Concluída" />
                    ) : (
                      <IconeTipo className="h-5 w-5 shrink-0 text-primaria" aria-hidden="true" />
                    )}
                    <span className="flex-1">{aula.titulo}</span>
                    <span className="shrink-0 text-[13px] text-tinta-suave">
                      {aula.tipo_midia === "video" ? "Vídeo" : "Texto"} · {aula.duracao_min} min
                    </span>
                  </>
                );
                return (
                  <li key={aula.id}>
                    {liberado ? (
                      <Link
                        href={hrefAula(curso.id, aula.id)}
                        className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] hover:bg-secundaria/[0.06]"
                      >
                        {conteudo}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 px-3 py-2.5 text-[15px]">{conteudo}</div>
                    )}
                  </li>
                );
              })}

              {modulo.atividades.map((atividade) => {
                const nota = progresso?.melhoresNotas.get(atividade.id);
                const aprovada = nota !== undefined && nota >= atividade.nota_minima;
                const conteudo = (
                  <>
                    {aprovada ? (
                      <CircleCheck className="h-5 w-5 shrink-0 text-emerald-600" aria-label="Aprovada" />
                    ) : (
                      <ListChecks className="h-5 w-5 shrink-0 text-[#c77700]" aria-hidden="true" />
                    )}
                    <span className="flex-1 font-semibold">{atividade.titulo}</span>
                    <span className="shrink-0 text-[13px] text-tinta-suave">
                      {nota !== undefined
                        ? `Sua nota: ${formatarNota(nota)}`
                        : `${atividade.questoes.length} questões · mínimo ${atividade.nota_minima}`}
                    </span>
                  </>
                );
                return (
                  <li key={atividade.id}>
                    {liberado ? (
                      <Link
                        href={hrefAtividade(curso.id, atividade.id)}
                        className="flex items-center gap-3 rounded-md bg-detalhes/8 px-3 py-2.5 text-[15px] hover:bg-detalhes/15"
                      >
                        {conteudo}
                      </Link>
                    ) : (
                      <div className="flex items-center gap-3 rounded-md bg-detalhes/8 px-3 py-2.5 text-[15px]">{conteudo}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}

      {!liberado && (
        <p className="flex items-center gap-2 text-sm text-tinta-suave">
          <Lock className="h-4 w-4" aria-hidden="true" />
          As aulas e atividades ficam liberadas assim que você se matricula.
        </p>
      )}
    </div>
  );
}
