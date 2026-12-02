"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CircleCheck, Clock, RotateCcw } from "lucide-react";
import AvisoConclusao from "@/components/cursos/AvisoConclusao";
import ExigirMatricula from "@/components/cursos/ExigirMatricula";
import NavegacaoCurso, { itensDoCurso } from "@/components/cursos/NavegacaoCurso";
import PlayerVideo from "@/components/cursos/PlayerVideo";
import { botaoSecundario } from "@/components/ui/formulario";
import { avisarErro, concluirAula, desmarcarAula } from "@/lib/banco";
import type { CursoCompleto } from "@/types/curso";

export default function SalaDeAula({ curso, aulaId }: { curso: CursoCompleto; aulaId: number }) {
  const modulo = curso.modulos.find((m) => m.aulas.some((a) => a.id === aulaId))!;
  const aula = modulo.aulas.find((a) => a.id === aulaId)!;

  const itens = itensDoCurso(curso);
  const posicao = itens.findIndex((i) => i.tipo === "aula" && i.id === aulaId);
  const anterior = itens[posicao - 1];
  const proximo = itens[posicao + 1];

  return (
    <ExigirMatricula curso={curso}>
      {({ progresso, certificado }) => {
        const concluida = progresso.aulasConcluidas.has(aula.id);
        return (
          <div className="mx-auto grid max-w-298 items-start gap-8 px-5 pt-8 lg:grid-cols-[1fr_340px]">
            <article className="min-w-0">
              <Link
                href={`/cursos/${curso.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primaria hover:underline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Voltar para o curso
              </Link>

              {certificado && (
                <div className="mt-4">
                  <AvisoConclusao nomeCurso={curso.nome} />
                </div>
              )}

              <p className="mt-5 text-sm uppercase tracking-[0.14em] text-secundaria">
                Módulo {modulo.ordem} · {modulo.nome}
              </p>
              <h1 className="mt-2 text-[26px] font-extrabold leading-tight md:text-[32px]">{aula.titulo}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-tinta-suave">
                <Clock className="h-4 w-4" aria-hidden="true" />
                {aula.tipo_midia === "video" ? "Aula em vídeo" : "Aula em texto"} · {aula.duracao_min} min
              </p>

              {aula.tipo_midia === "video" && (
                <div className="mt-6">
                  <PlayerVideo url={aula.url_video} titulo={aula.titulo} />
                </div>
              )}

              <div className="mt-6 rounded-lg border-2 border-borda bg-white p-6 md:p-8">
                {aula.tipo_midia === "video" && (
                  <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-secundaria">
                    Resumo da aula
                  </h2>
                )}
                <div className="grid gap-4 text-[17px] leading-relaxed">
                  {aula.texto.split("\n\n").map((paragrafo, i) => (
                    <p key={i} className="whitespace-pre-wrap">
                      {paragrafo}
                    </p>
                  ))}
                </div>
              </div>

              {/* Concluir aula */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {concluida ? (
                  <>
                    <span className="inline-flex items-center gap-2 rounded-md bg-emerald-50 px-5 py-3 font-bold text-emerald-700">
                      <CircleCheck className="h-5 w-5" aria-hidden="true" />
                      Aula concluída
                    </span>
                    <button
                      type="button"
                      onClick={() => desmarcarAula(aula.id).catch(avisarErro)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-tinta-suave hover:text-tinta hover:underline"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Desmarcar
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => concluirAula(curso.id, aula.id).catch(avisarErro)} className={botaoSecundario}>
                    <Check className="h-5 w-5" aria-hidden="true" />
                    Marcar como concluída
                  </button>
                )}
              </div>

              {/* Anterior / próximo */}
              <div className="mt-8 grid gap-3 border-t border-borda pt-6 sm:grid-cols-2">
                {anterior ? (
                  <Link
                    href={anterior.href}
                    className="group rounded-md border-2 border-borda bg-white p-4 hover:border-secundaria/40"
                  >
                    <span className="flex items-center gap-1.5 text-[13px] text-tinta-suave">
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Anterior
                    </span>
                    <span className="mt-1 block font-semibold group-hover:text-secundaria">{anterior.titulo}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {proximo && (
                  <Link
                    href={proximo.href}
                    onClick={() => {
                      // Seguir em frente também conta como concluir a aula
                      if (!concluida) concluirAula(curso.id, aula.id).catch(avisarErro);
                    }}
                    className="group rounded-md border-2 border-secundaria/30 bg-secundaria/6 p-4 text-right hover:border-secundaria"
                  >
                    <span className="flex items-center justify-end gap-1.5 text-[13px] text-tinta-suave">
                      {proximo.tipo === "atividade" ? "Próximo: atividade" : "Próxima aula"}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="mt-1 block font-semibold group-hover:text-secundaria">{proximo.titulo}</span>
                  </Link>
                )}
              </div>
            </article>

            <aside className="lg:sticky lg:top-24">
              <NavegacaoCurso curso={curso} progresso={progresso} atual={{ tipo: "aula", id: aula.id }} />
            </aside>
          </div>
        );
      }}
    </ExigirMatricula>
  );
}
