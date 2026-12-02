"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, CircleCheck, Infinity as Infinito, ListChecks, Smartphone } from "lucide-react";
import BarraProgresso from "@/components/cursos/BarraProgresso";
import { visualCategoria } from "@/components/inicio/CursoCard";
import { botaoPrimario, botaoSecundario } from "@/components/ui/formulario";
import { avisarErro, matricular } from "@/lib/banco";
import { todasAsAulas } from "@/lib/catalogo";
import { hrefAula } from "@/lib/progresso";
import { useCursoAluno } from "@/lib/use-curso-aluno";
import type { CursoCompleto } from "@/types/curso";

const vantagens = [
  { icone: Infinito, texto: "Acesso livre, no seu ritmo" },
  { icone: ListChecks, texto: "Atividades com correção automática" },
  { icone: Award, texto: "Certificado em PDF ao concluir" },
  { icone: Smartphone, texto: "Funciona no computador e no celular" },
];

export default function PainelMatricula({ curso }: { curso: CursoCompleto }) {
  const { carregando, usuario, matricula, progresso, certificado } = useCursoAluno(curso);
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const { fundo, icone: Icone, corIcone } = visualCategoria[curso.categoria];
  const primeiraAula = todasAsAulas(curso)[0]?.aula;
  const voltar = encodeURIComponent(`/cursos/${curso.id}`);

  const fazerMatricula = async () => {
    if (!usuario) {
      router.push(`/login?voltar=${voltar}`);
      return;
    }
    setEnviando(true);
    try {
      await matricular(curso.id);
      if (primeiraAula) router.push(hrefAula(curso.id, primeiraAula.id));
    } catch (erro) {
      avisarErro(erro);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="rounded-lg border-2 border-borda bg-white p-6 shadow-[0_12px_28px_rgba(30,27,46,0.06)]">
      <div className="flex items-center gap-4">
        <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-md ${fundo}`}>
          <Icone className={`h-8 w-8 ${corIcone}`} strokeWidth={1.7} aria-hidden="true" />
        </div>
        <div>
          <p className="text-2xl font-extrabold text-primaria">Gratuito</p>
          <p className="text-sm text-tinta-suave">{curso.carga_horaria} horas de certificado</p>
        </div>
      </div>

      <div className="mt-6" aria-live="polite">
        {carregando ? (
          <div className="h-13 animate-pulse rounded-md bg-borda motion-reduce:animate-none" />
        ) : matricula && progresso ? (
          <div className="grid gap-4">
            <BarraProgresso percentual={progresso.percentual} />
            <p className="text-[13px] text-tinta-suave">
              {progresso.aulasFeitas} de{" "}
              {progresso.totalAulas} aulas · {progresso.atividadesAprovadas} de {progresso.totalAtividades} atividades
              aprovadas
            </p>

            {certificado ? (
              <>
                <div className="flex items-start gap-3 rounded-md bg-detalhes/15 p-4">
                  <Award className="mt-0.5 h-5.5 w-5.5 shrink-0 text-[#c77700]" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Curso concluído!</p>
                    <p className="text-sm text-tinta-suave">Seu certificado já está disponível.</p>
                  </div>
                </div>
                <Link href="/aluno/certificados" className={botaoPrimario}>
                  Ver meu certificado
                </Link>
                {primeiraAula && (
                  <Link href={hrefAula(curso.id, primeiraAula.id)} className="text-center text-sm font-bold text-primaria hover:underline">
                    Rever as aulas
                  </Link>
                )}
              </>
            ) : progresso.proximo ? (
              <Link href={progresso.proximo.href} className={botaoSecundario}>
                {progresso.percentual === 0 ? "Começar o curso" : "Continuar de onde parei"}
              </Link>
            ) : null}

            {progresso.proximo && !certificado && (
              <p className="text-center text-[13px] text-tinta-suave">
                Próximo passo: <strong className="text-tinta">{progresso.proximo.titulo}</strong>
              </p>
            )}
          </div>
        ) : (
          <div className="grid gap-3">
            <button type="button" onClick={fazerMatricula} disabled={enviando} className={botaoPrimario}>
              {enviando ? "Matriculando…" : "Matricular-se agora"}
            </button>
            {!usuario && (
              <p className="text-center text-[13px] text-tinta-suave">
                Ainda não tem conta?{" "}
                <Link href={`/cadastro?voltar=${voltar}`} className="font-bold text-primaria hover:underline">
                  Crie grátis
                </Link>
              </p>
            )}
          </div>
        )}
      </div>

      <ul className="mt-6 grid gap-2.5 border-t border-[#efedf4] pt-5">
        {vantagens.map(({ icone: I, texto }) => (
          <li key={texto} className="flex items-center gap-2.5 text-[15px]">
            <I className="h-4.5 w-4.5 shrink-0 text-secundaria" aria-hidden="true" />
            {texto}
          </li>
        ))}
        <li className="flex items-center gap-2.5 text-[15px]">
          <CircleCheck className="h-4.5 w-4.5 shrink-0 text-secundaria" aria-hidden="true" />
          Nota mínima de 6 em cada atividade
        </li>
      </ul>
    </div>
  );
}

