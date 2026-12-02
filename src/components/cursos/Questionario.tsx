"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CircleCheck, CircleX, ListChecks, RotateCcw, Trophy } from "lucide-react";
import AvisoConclusao from "@/components/cursos/AvisoConclusao";
import ExigirMatricula from "@/components/cursos/ExigirMatricula";
import NavegacaoCurso from "@/components/cursos/NavegacaoCurso";
import { Aviso, botaoPrimario, botaoSecundario } from "@/components/ui/formulario";
import { avisarErro, registrarTentativa, type ProgressoAtividade } from "@/lib/banco";
import { formatarData, formatarNota } from "@/lib/progresso";
import type { Atividade, CursoCompleto } from "@/types/curso";

export default function Questionario({ curso, atividadeId }: { curso: CursoCompleto; atividadeId: number }) {
  const modulo = curso.modulos.find((m) => m.atividades.some((a) => a.id === atividadeId))!;
  const atividade = modulo.atividades.find((a) => a.id === atividadeId)!;

  return (
    <ExigirMatricula curso={curso}>
      {({ progresso, certificado, tentativas }) => {
        const minhas = tentativas.filter((t) => t.atividade_id === atividade.id).reverse();
        const melhor = progresso.melhoresNotas.get(atividade.id);
        return (
          <div className="mx-auto grid max-w-298 items-start gap-8 px-5 pt-8 lg:grid-cols-[1fr_340px]">
            <div className="min-w-0">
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
              <h1 className="mt-2 text-[26px] font-extrabold leading-tight md:text-[32px]">{atividade.titulo}</h1>

              <ul className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                <li className="inline-flex items-center gap-1.5 rounded-md bg-secundaria/10 px-3.5 py-1.5 text-secundaria">
                  <ListChecks className="h-4 w-4" aria-hidden="true" />
                  {atividade.questoes.length} questões
                </li>
                <li className="rounded-md bg-detalhes/15 px-3.5 py-1.5 text-[#9a5c00]">
                  Nota mínima: {atividade.nota_minima}
                </li>
                {melhor !== undefined && (
                  <li className="rounded-md bg-primaria/10 px-3.5 py-1.5 text-primaria">
                    Sua melhor nota: {formatarNota(melhor)}
                  </li>
                )}
              </ul>

              <Formulario
                curso={curso}
                atividade={atividade}
                proximoHref={progresso.proximo?.href ?? null}
                proximoTitulo={progresso.proximo?.titulo ?? null}
              />

              {minhas.length > 0 && (
                <section aria-labelledby="titulo-historico" className="mt-10">
                  <h2 id="titulo-historico" className="text-lg font-bold">
                    Suas tentativas
                  </h2>
                  <div className="mt-3 overflow-x-auto rounded-md border-2 border-borda bg-white">
                    <table className="w-full text-left text-[15px]">
                      <thead className="bg-secundaria/6 text-sm text-tinta-suave">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">Tentativa</th>
                          <th className="px-4 py-2.5 font-semibold">Data</th>
                          <th className="px-4 py-2.5 font-semibold">Acertos</th>
                          <th className="px-4 py-2.5 font-semibold">Nota</th>
                        </tr>
                      </thead>
                      <tbody>
                        {minhas.map((t, i) => (
                          <tr key={t.id} className="border-t border-[#efedf4]">
                            <td className="px-4 py-2.5">{minhas.length - i}ª</td>
                            <td className="px-4 py-2.5">{formatarData(t.data)}</td>
                            <td className="px-4 py-2.5">
                              {t.acertos} de {t.total}
                            </td>
                            <td
                              className={`px-4 py-2.5 font-bold ${
                                t.nota >= atividade.nota_minima ? "text-emerald-700" : "text-red-600"
                              }`}
                            >
                              {formatarNota(t.nota)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>

            <aside className="lg:sticky lg:top-24">
              <NavegacaoCurso curso={curso} progresso={progresso} atual={{ tipo: "atividade", id: atividade.id }} />
            </aside>
          </div>
        );
      }}
    </ExigirMatricula>
  );
}

function Formulario({
  curso,
  atividade,
  proximoHref,
  proximoTitulo,
}: {
  curso: CursoCompleto;
  atividade: Atividade;
  proximoHref: string | null;
  proximoTitulo: string | null;
}) {
  const [respostas, setRespostas] = useState<Record<number, number>>({});
  const [resultado, setResultado] = useState<ProgressoAtividade | null>(null);
  const [faltando, setFaltando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  // Muda a cada "Refazer" para o formulário recomeçar limpo
  const [refazer, setRefazer] = useState(0);

  const respondidas = Object.keys(respostas).length;
  const total = atividade.questoes.length;

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (respondidas < total) {
      setFaltando(true);
      return;
    }
    setEnviando(true);
    try {
      setResultado(await registrarTentativa(curso.id, atividade.id, respostas));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (erro) {
      avisarErro(erro);
    } finally {
      setEnviando(false);
    }
  };

  const aprovado = resultado ? resultado.nota >= atividade.nota_minima : false;

  return (
    <form onSubmit={enviar} className="mt-6 grid gap-5" key={refazer}>
      {resultado && (
        <div
          role="status"
          className={`flex flex-wrap items-center gap-4 rounded-lg p-5 ${
            aprovado ? "bg-emerald-50 text-emerald-950" : "bg-red-50 text-red-950"
          }`}
        >
          <div
            className={`grid h-16 w-16 shrink-0 place-items-center rounded-md text-2xl font-extrabold text-white ${
              aprovado ? "bg-emerald-600" : "bg-red-600"
            }`}
          >
            {formatarNota(resultado.nota)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-lg font-bold">
              {aprovado ? (
                <Trophy className="h-5 w-5" aria-hidden="true" />
              ) : (
                <CircleX className="h-5 w-5" aria-hidden="true" />
              )}
              {aprovado ? "Aprovado!" : "Ainda não foi desta vez"}
            </p>
            <p className="text-[15px]">
              Você acertou {resultado.acertos} de {resultado.total} questões.{" "}
              {aprovado
                ? "Atividade concluída."
                : `A nota mínima é ${atividade.nota_minima}. Revise as aulas do módulo e tente de novo.`}
            </p>
          </div>
        </div>
      )}

      {atividade.questoes.map((q, n) => {
        const escolhida = (resultado?.respostas ?? respostas)[q.id];
        return (
          <fieldset key={q.id} className="rounded-lg border-2 border-borda bg-white p-5 md:p-6">
            <legend className="sr-only">Questão {n + 1}</legend>
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-secundaria">Questão {n + 1}</p>
            <p className="mt-1.5 text-[17px] font-bold">{q.enunciado}</p>
            <div className="mt-4 grid gap-2.5">
              {q.alternativas.map((alt, k) => {
                const marcada = escolhida === alt.id;
                let estilo = marcada ? "border-secundaria bg-secundaria/6" : "border-borda hover:border-secundaria/40";
                if (resultado) {
                  if (alt.correta) estilo = "border-emerald-500 bg-emerald-50";
                  else if (marcada) estilo = "border-red-400 bg-red-50";
                  else estilo = "border-borda opacity-70";
                }
                return (
                  <label
                    key={alt.id}
                    className={`flex items-center gap-3 rounded-md border-2 px-4 py-3 text-[15px] transition-colors ${estilo} ${
                      resultado ? "" : "cursor-pointer"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`questao-${q.id}`}
                      value={alt.id}
                      checked={marcada}
                      disabled={!!resultado}
                      onChange={() => {
                        setRespostas((r) => ({ ...r, [q.id]: alt.id }));
                        setFaltando(false);
                      }}
                      className="h-4.5 w-4.5 shrink-0 accent-secundaria"
                    />
                    <span className="font-semibold text-tinta-suave">{String.fromCharCode(65 + k)})</span>
                    <span className="flex-1">{alt.texto}</span>
                    {resultado && alt.correta && (
                      <CircleCheck className="h-5 w-5 shrink-0 text-emerald-600" aria-label="Resposta correta" />
                    )}
                    {resultado && marcada && !alt.correta && (
                      <CircleX className="h-5 w-5 shrink-0 text-red-500" aria-label="Sua resposta" />
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      {faltando && (
        <Aviso tipo="erro">
          Responda todas as questões antes de enviar ({respondidas} de {total} respondidas).
        </Aviso>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {!resultado ? (
          <>
            <button type="submit" disabled={enviando} className={botaoPrimario}>
              {enviando ? "Corrigindo…" : "Enviar respostas"}
            </button>
            <span className="text-sm text-tinta-suave">
              {respondidas} de {total} respondidas
            </span>
          </>
        ) : (
          <>
            {aprovado && proximoHref ? (
              <Link href={proximoHref} className={botaoSecundario}>
                Continuar: {proximoTitulo}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setResultado(null);
                setRespostas({});
                setRefazer((r) => r + 1);
              }}
              className={aprovado ? "inline-flex items-center gap-2 rounded-md px-5 py-3 font-bold text-primaria hover:underline" : botaoPrimario}
            >
              <RotateCcw className="h-4.5 w-4.5" aria-hidden="true" />
              Refazer atividade
            </button>
          </>
        )}
      </div>
    </form>
  );
}
