"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import ExigirLogin from "@/components/ui/ExigirLogin";
import { botaoPrimario } from "@/components/ui/formulario";
import { avisarErro, matricular } from "@/lib/banco";
import { useCursoAluno } from "@/lib/use-curso-aluno";
import type { CursoCompleto } from "@/types/curso";

type Situacao = ReturnType<typeof useCursoAluno>;

// Libera a aula/atividade só para quem está logado e matriculado no curso
export default function ExigirMatricula({
  curso,
  children,
}: {
  curso: CursoCompleto;
  children: (situacao: Situacao & { progresso: NonNullable<Situacao["progresso"]> }) => ReactNode;
}) {
  return <ExigirLogin>{() => <Conteudo curso={curso}>{children}</Conteudo>}</ExigirLogin>;
}

function Conteudo({
  curso,
  children,
}: {
  curso: CursoCompleto;
  children: (situacao: Situacao & { progresso: NonNullable<Situacao["progresso"]> }) => ReactNode;
}) {
  const situacao = useCursoAluno(curso);

  if (!situacao.matricula || !situacao.progresso) {
    return (
      <div className="mx-auto max-w-lg px-5 py-16 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-md bg-secundaria/10">
          <BookOpen className="h-7 w-7 text-secundaria" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold">Você ainda não está matriculado</h1>
        <p className="mt-2 text-tinta-suave">
          Matricule-se em <strong className="text-tinta">{curso.nome}</strong> para assistir às aulas e fazer as
          atividades. É gratuito.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => matricular(curso.id).catch(avisarErro)} className={botaoPrimario}>
            Matricular-se agora
          </button>
          <Link href={`/cursos/${curso.id}`} className="rounded-md px-5 py-3.5 font-bold text-primaria hover:underline">
            Ver detalhes do curso
          </Link>
        </div>
      </div>
    );
  }

  return <>{children({ ...situacao, progresso: situacao.progresso })}</>;
}
