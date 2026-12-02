import Link from "next/link";
import { Award, BookOpen } from "lucide-react";

const abas = [
  { href: "/aluno", texto: "Meus cursos", icone: BookOpen },
  { href: "/aluno/certificados", texto: "Meus certificados", icone: Award },
];

export default function AbasAluno({ atual }: { atual: "/aluno" | "/aluno/certificados" }) {
  return (
    <nav aria-label="Área do aluno" className="flex flex-wrap gap-2 border-b border-borda">
      {abas.map(({ href, texto, icone: Icone }) => {
        const ativa = href === atual;
        return (
          <Link
            key={href}
            href={href}
            aria-current={ativa ? "page" : undefined}
            className={`-mb-px inline-flex items-center gap-2 border-b-[3px] px-4 py-3 font-semibold ${
              ativa ? "border-detalhes text-secundaria" : "border-transparent text-tinta-suave hover:text-tinta"
            }`}
          >
            <Icone className="h-4.5 w-4.5" aria-hidden="true" />
            {texto}
          </Link>
        );
      })}
    </nav>
  );
}
