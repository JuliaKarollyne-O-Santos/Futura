import type { Metadata } from "next";
import { HandHeart, LayoutDashboard, ListChecks, Users } from "lucide-react";
import Aparecer from "@/components/Aparecer";
import FormCandidatura from "@/components/professor/FormCandidatura";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = {
  title: "Seja professor | Futura",
  description: "Compartilhe o que você sabe: crie um curso na Futura e ensine pessoas de todo o Brasil.",
};

const motivos = [
  {
    icone: Users,
    titulo: "Alcance de verdade",
    texto: "Seu curso fica disponível 24 horas por dia para alunos de qualquer lugar.",
    cor: "bg-primaria/10 text-primaria",
  },
  {
    icone: LayoutDashboard,
    titulo: "Painel simples",
    texto: "Organize módulos, aulas em vídeo ou texto e acompanhe os alunos matriculados.",
    cor: "bg-secundaria/10 text-secundaria",
  },
  {
    icone: ListChecks,
    titulo: "Correção automática",
    texto: "Cadastre as questões uma vez; a plataforma corrige e emite os certificados sozinha.",
    cor: "bg-detalhes/15 text-[#c77700]",
  },
  {
    icone: HandHeart,
    titulo: "Impacto social",
    texto: "Ajude a ampliar o acesso à educação de qualidade (ODS 4) e ao trabalho decente (ODS 8).",
    cor: "bg-primaria/10 text-primaria",
  },
];

const etapas = [
  { titulo: "Envie sua proposta", texto: "Conte quem você é e qual curso quer criar." },
  { titulo: "Conversa com a equipe", texto: "Respondemos por e-mail em até 7 dias úteis." },
  { titulo: "Monte o curso", texto: "Grave as aulas e cadastre as atividades no painel do professor." },
  { titulo: "Publicação", texto: "Depois da revisão, o curso entra no catálogo." },
];

export default function PaginaSejaProfessor() {
  return (
    <>
      <CabecalhoPagina
        cor="roxo"
        etiqueta="Seja professor"
        titulo="Ensine o que você sabe"
        texto="Crie um curso na Futura e ajude pessoas a aprender no próprio ritmo. Você cuida do conteúdo; a plataforma cuida do resto."
      />

      <section className="pt-14">
        <div className="mx-auto max-w-298 px-5">
          <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Por que ensinar aqui</p>
          <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">Vantagens para o professor</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {motivos.map(({ icone: Icone, titulo, texto, cor }, i) => (
              <li key={titulo} className="grid">
                <Aparecer atraso={i * 100} className="grid">
                  <div className="rounded-lg border-2 border-borda bg-white p-5">
                    <div className={`grid h-11 w-11 place-items-center rounded-md ${cor}`}>
                      <Icone className="h-5.5 w-5.5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-[17px] font-bold">{titulo}</h3>
                    <p className="mt-1.5 text-sm text-tinta-suave">{texto}</p>
                  </div>
                </Aparecer>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pt-16">
        <div className="mx-auto grid max-w-298 items-start gap-10 px-5 lg:grid-cols-[1fr_1.3fr]">
          <div className="lg:sticky lg:top-24">
            <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Passo a passo</p>
            <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">Como funciona</h2>
            <ol className="mt-7 grid gap-5">
              {etapas.map((etapa, i) => (
                <li key={etapa.titulo} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-primaria text-lg font-extrabold text-white">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-bold">{etapa.titulo}</span>
                    <span className="block text-sm text-tinta-suave">{etapa.texto}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <FormCandidatura />
        </div>
      </section>
    </>
  );
}
