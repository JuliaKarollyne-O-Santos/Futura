import { Quote, Star } from "lucide-react";
import Aparecer from "@/components/Aparecer";
import type { Avaliacao } from "@/lib/avaliacoes-exemplo";

// Cores do círculo com a inicial do aluno, alternando entre as cores da marca
const coresAvatar = ["bg-primaria text-white", "bg-secundaria text-white", "bg-detalhes text-tinta"];

function Estrelas({ nota }: { nota: number }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`Nota ${nota} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-4.5 w-4.5 ${n <= nota ? "fill-detalhes text-detalhes" : "fill-borda text-borda"}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export default function Avaliacoes({ avaliacoes }: { avaliacoes: Avaliacao[] }) {
  return (
    <section id="avaliacoes" className="mt-20 bg-secundaria/6 py-16">
      <div className="mx-auto max-w-298 px-5">
        <Aparecer className="text-center">
          <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Avaliações</p>
          <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">
            O que dizem os alunos
          </h2>
        </Aparecer>

        <ul className="mt-9 grid gap-5 md:grid-cols-3">
          {avaliacoes.map((av, i) => (
            <li key={av.id} className="grid">
              <Aparecer atraso={i * 120} className="grid">
                <figure className="relative flex flex-col rounded-lg bg-white p-6 shadow-[0_10px_30px_rgba(30,27,46,0.06)]">
                  <Quote
                    className="absolute right-5 top-5 h-9 w-9 fill-secundaria/10 text-secundaria/20"
                    aria-hidden="true"
                  />
                  <Estrelas nota={av.nota} />
                  <blockquote className="mb-5 mt-4 text-[15px] leading-relaxed text-tinta">“{av.comentario}”</blockquote>
                  <figcaption className="mt-auto flex items-center gap-3 border-t border-[#efedf4] pt-4">
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        coresAvatar[i % coresAvatar.length]
                      }`}
                      aria-hidden="true"
                    >
                      {av.aluno.charAt(0)}
                    </span>
                    <span>
                      <span className="block text-[15px] font-bold">{av.aluno}</span>
                      <span className="block text-[13px] text-tinta-suave">{av.curso}</span>
                    </span>
                  </figcaption>
                </figure>
              </Aparecer>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
