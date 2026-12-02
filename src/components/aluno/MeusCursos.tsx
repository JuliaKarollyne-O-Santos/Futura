"use client";

import Link from "next/link";
import { Award, BookOpen, CircleCheck, Compass, MonitorPlay } from "lucide-react";
import AbasAluno from "@/components/aluno/AbasAluno";
import BarraProgresso from "@/components/cursos/BarraProgresso";
import CursoCard, { visualCategoria } from "@/components/inicio/CursoCard";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";
import ExigirLogin from "@/components/ui/ExigirLogin";
import { botaoSecundario } from "@/components/ui/formulario";
import { avisarErro, cancelarMatricula, useBanco, type Usuario } from "@/lib/banco";
import { buscarCurso, listarCursos } from "@/lib/catalogo";
import { calcularProgresso, formatarData } from "@/lib/progresso";

export default function MeusCursos() {
  return <ExigirLogin>{(usuario) => <Painel usuario={usuario} />}</ExigirLogin>;
}

function Painel({ usuario }: { usuario: Usuario }) {
  const banco = useBanco()!;

  const matriculas = banco.matriculas
    .filter((m) => m.usuario_id === usuario.id && m.status !== "Cancelado")
    .sort((a, b) => b.data_inicio.localeCompare(a.data_inicio))
    .flatMap((m) => {
      const curso = buscarCurso(m.curso_id);
      return curso ? [{ matricula: m, curso, progresso: calcularProgresso(banco, usuario.id, curso) }] : [];
    });

  const emAndamento = matriculas.filter((m) => !m.progresso.concluido);
  const concluidos = matriculas.filter((m) => m.progresso.concluido);
  const certificados = banco.certificados.filter((c) => c.usuario_id === usuario.id).length;
  const aulasFeitas = matriculas.reduce((soma, m) => soma + m.progresso.aulasFeitas, 0);

  const idsMatriculados = new Set(matriculas.map((m) => m.curso.id));
  const sugestoes = listarCursos()
    .filter((c) => !idsMatriculados.has(c.id))
    .slice(0, 2);

  const numeros = [
    { icone: BookOpen, valor: emAndamento.length, rotulo: "em andamento" },
    { icone: CircleCheck, valor: concluidos.length, rotulo: concluidos.length === 1 ? "concluído" : "concluídos" },
    { icone: MonitorPlay, valor: aulasFeitas, rotulo: aulasFeitas === 1 ? "aula assistida" : "aulas assistidas" },
    { icone: Award, valor: certificados, rotulo: certificados === 1 ? "certificado" : "certificados" },
  ];

  return (
    <>
      <CabecalhoPagina
        etiqueta="Área do aluno"
        titulo={`Olá, ${usuario.nome.split(" ")[0]}!`}
        texto="Aqui ficam os seus cursos, o seu progresso e os seus certificados."
      >
        <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {numeros.map(({ icone: Icone, valor, rotulo }) => (
            <li key={rotulo} className="rounded-md bg-white/12 px-4 py-3">
              <Icone className="h-5 w-5 text-detalhes" aria-hidden="true" />
              <p className="mt-1.5 text-2xl font-extrabold">{valor}</p>
              <p className="text-[13px] text-white/85">{rotulo}</p>
            </li>
          ))}
        </ul>
      </CabecalhoPagina>

      <div className="mx-auto mt-8 max-w-298 px-5">
        <AbasAluno atual="/aluno" />

        {matriculas.length === 0 ? (
          <div className="mt-8 rounded-lg border-2 border-dashed border-borda bg-white px-6 py-12 text-center">
            <Compass className="mx-auto h-11 w-11 text-secundaria" strokeWidth={1.6} aria-hidden="true" />
            <h2 className="mt-3 text-xl font-bold">Você ainda não está em nenhum curso</h2>
            <p className="mt-1 text-tinta-suave">Escolha um curso no catálogo e comece agora. É gratuito.</p>
            <Link href="/cursos" className={`mt-5 ${botaoSecundario}`}>
              Explorar cursos
            </Link>
          </div>
        ) : (
          <>
            {emAndamento.length > 0 && (
              <section aria-labelledby="titulo-andamento" className="mt-8">
                <h2 id="titulo-andamento" className="text-[22px] font-extrabold uppercase tracking-wider">
                  Em andamento
                </h2>
                <ul className="mt-5 grid gap-5 md:grid-cols-2">
                  {emAndamento.map(({ matricula, curso, progresso }) => {
                    const { fundo, icone: Icone, corIcone } = visualCategoria[curso.categoria];
                    return (
                      <li key={curso.id} className="flex flex-col rounded-lg border-2 border-borda bg-white p-5">
                        <div className="flex items-start gap-4">
                          <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-md ${fundo}`}>
                            <Icone className={`h-7 w-7 ${corIcone}`} strokeWidth={1.7} aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-[17px] font-bold leading-snug">
                              <Link href={`/cursos/${curso.id}`} className="hover:text-secundaria">
                                {curso.nome}
                              </Link>
                            </h3>
                            <p className="text-[13px] text-tinta-suave">
                              {curso.professor} · desde {formatarData(matricula.data_inicio)}
                            </p>
                          </div>
                        </div>

                        <div className="mb-5 mt-5">
                          <BarraProgresso percentual={progresso.percentual} rotulo="Progresso" />
                          <p className="mt-2 text-[13px] text-tinta-suave">
                            {progresso.aulasFeitas} de {progresso.totalAulas} aulas · {progresso.atividadesAprovadas} de{" "}
                            {progresso.totalAtividades} atividades
                          </p>
                        </div>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#efedf4] pt-4">
                          {progresso.proximo && (
                            <Link
                              href={progresso.proximo.href}
                              className="rounded-md bg-secundaria px-5 py-2.5 text-sm font-bold text-white hover:bg-secundaria/90"
                            >
                              {progresso.percentual === 0 ? "Começar" : "Continuar"}
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Sair do curso "${curso.nome}"? Seu progresso fica guardado se você voltar.`)) {
                                cancelarMatricula(curso.id).catch(avisarErro);
                              }
                            }}
                            className="text-[13px] font-semibold text-tinta-suave hover:text-red-600 hover:underline"
                          >
                            Sair do curso
                          </button>
                        </div>
                        {progresso.proximo && (
                          <p className="mt-2 truncate text-[13px] text-tinta-suave">
                            Próximo: <span className="font-semibold text-tinta">{progresso.proximo.titulo}</span>
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {concluidos.length > 0 && (
              <section aria-labelledby="titulo-concluidos" className="mt-12">
                <h2 id="titulo-concluidos" className="text-[22px] font-extrabold uppercase tracking-wider">
                  Concluídos
                </h2>
                <ul className="mt-5 grid gap-4 md:grid-cols-2">
                  {concluidos.map(({ curso }) => (
                    <li key={curso.id} className="flex items-center gap-4 rounded-lg bg-primaria/6 p-5">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-detalhes">
                        <Award className="h-6 w-6 text-tinta" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold leading-snug">
                          <Link href={`/cursos/${curso.id}`} className="hover:text-secundaria">
                            {curso.nome}
                          </Link>
                        </h3>
                        <p className="text-[13px] text-tinta-suave">{curso.carga_horaria} horas · 100% concluído</p>
                      </div>
                      <Link href="/aluno/certificados" className="shrink-0 text-sm font-bold text-primaria hover:underline">
                        Certificado
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}

        {sugestoes.length > 0 && (
          <section aria-labelledby="titulo-sugestoes" className="mt-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Continue aprendendo</p>
                <h2 id="titulo-sugestoes" className="text-[22px] font-extrabold uppercase tracking-wider">
                  Sugestões para você
                </h2>
              </div>
              <Link href="/cursos" className="font-bold text-primaria hover:underline">
                Ver todos os cursos
              </Link>
            </div>
            <ul className="mt-5 grid gap-5 md:grid-cols-2">
              {sugestoes.map((c) => (
                <li key={c.id} className="grid">
                  <CursoCard curso={c} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
