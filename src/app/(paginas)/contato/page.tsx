import type { Metadata } from "next";
import Link from "next/link";
import { Clock, GraduationCap, LifeBuoy } from "lucide-react";
import FormContato from "@/components/contato/FormContato";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = {
  title: "Fale conosco | Futura",
  description: "Mande uma mensagem para a equipe da Futura.",
};

const cartoes = [
  {
    icone: Clock,
    titulo: "Prazo de resposta",
    texto: "Respondemos em até 2 dias úteis, no e-mail que você informar.",
    cor: "bg-primaria/10 text-primaria",
  },
  {
    icone: LifeBuoy,
    titulo: "Resposta rápida",
    texto: (
      <>
        Muitas dúvidas já estão respondidas na{" "}
        <Link href="/ajuda" className="font-semibold text-primaria hover:underline">
          Central de ajuda
        </Link>
        .
      </>
    ),
    cor: "bg-secundaria/10 text-secundaria",
  },
  {
    icone: GraduationCap,
    titulo: "Quer dar aulas?",
    texto: (
      <>
        Envie sua proposta pela página{" "}
        <Link href="/seja-professor" className="font-semibold text-primaria hover:underline">
          Seja professor
        </Link>
        .
      </>
    ),
    cor: "bg-detalhes/15 text-[#c77700]",
  },
];

export default function PaginaContato() {
  return (
    <>
      <CabecalhoPagina
        cor="roxo"
        etiqueta="Fale conosco"
        titulo="Fale com a gente"
        texto="Dúvidas, sugestões ou problemas com algum curso? Mande uma mensagem."
      />

      <div className="mx-auto mt-10 grid max-w-298 items-start gap-10 px-5 lg:grid-cols-[1.5fr_1fr]">
        <FormContato />

        <ul className="grid gap-4">
          {cartoes.map(({ icone: Icone, titulo, texto, cor }) => (
            <li key={titulo} className="flex gap-4 rounded-lg border-2 border-borda bg-white p-5">
              <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-md ${cor}`}>
                <Icone className="h-5.5 w-5.5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-bold">{titulo}</h2>
                <p className="mt-1 text-sm text-tinta-suave">{texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
