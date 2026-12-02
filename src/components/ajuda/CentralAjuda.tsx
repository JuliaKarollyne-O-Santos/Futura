"use client";

import { useState } from "react";
import { Award, ChevronDown, CircleUserRound, ListChecks, MonitorPlay, Search, SearchX, Wrench, type LucideIcon } from "lucide-react";
import { topicosAjuda } from "@/lib/ajuda";
import { normalizar } from "@/lib/catalogo";

const icones: Record<string, LucideIcon> = {
  conta: CircleUserRound,
  cursos: MonitorPlay,
  atividades: ListChecks,
  certificados: Award,
  tecnico: Wrench,
};

export default function CentralAjuda() {
  const [busca, setBusca] = useState("");
  const termo = normalizar(busca);

  const topicos = topicosAjuda
    .map((t) => ({
      ...t,
      perguntas: termo
        ? t.perguntas.filter((p) => normalizar(`${p.pergunta} ${p.resposta}`).includes(termo))
        : t.perguntas,
    }))
    .filter((t) => t.perguntas.length > 0);

  const total = topicos.reduce((s, t) => s + t.perguntas.length, 0);

  return (
    <div className="mx-auto mt-10 max-w-298 px-5">
      <div className="flex items-center gap-3.5 rounded-md border-2 border-borda bg-white py-3 pl-6 pr-4 focus-within:border-secundaria">
        <Search className="h-5.5 w-5.5 shrink-0 text-secundaria" aria-hidden="true" />
        <label htmlFor="busca-ajuda" className="sr-only">
          Buscar na Central de ajuda
        </label>
        <input
          id="busca-ajuda"
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Ex.: certificado, senha, nota mínima…"
          className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-[#8b88a0]"
        />
      </div>

      {!termo && (
        <nav aria-label="Assuntos" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {topicosAjuda.map((t) => {
            const Icone = icones[t.id] ?? Search;
            return (
              <a
                key={t.id}
                href={`#${t.id}`}
                className="rounded-lg border-2 border-borda bg-white p-4 transition-transform hover:-translate-y-1 hover:border-secundaria/40"
              >
                <Icone className="h-6 w-6 text-secundaria" aria-hidden="true" />
                <span className="mt-2 block font-bold">{t.titulo}</span>
                <span className="block text-[13px] text-tinta-suave">{t.descricao}</span>
              </a>
            );
          })}
        </nav>
      )}

      <p className="sr-only" aria-live="polite">
        {termo ? `${total} ${total === 1 ? "resultado" : "resultados"}` : ""}
      </p>

      {topicos.length === 0 ? (
        <div className="mt-8 rounded-lg border-2 border-dashed border-borda bg-white px-6 py-12 text-center">
          <SearchX className="mx-auto h-11 w-11 text-secundaria" strokeWidth={1.6} aria-hidden="true" />
          <p className="mt-3 text-lg font-bold">Nenhuma resposta para “{busca}”</p>
          <p className="mt-1 text-tinta-suave">Tente outras palavras ou fale com a gente pelo Fale conosco.</p>
        </div>
      ) : (
        <div className="mt-10 grid gap-10">
          {topicos.map((t) => (
            <section key={t.id} id={t.id} aria-labelledby={`titulo-${t.id}`} className="scroll-mt-24">
              <h2 id={`titulo-${t.id}`} className="text-[22px] font-extrabold uppercase tracking-wider">
                {t.titulo}
              </h2>
              <div className="mt-4 grid gap-3">
                {t.perguntas.map((p) => (
                  <details
                    key={p.pergunta}
                    open={Boolean(termo)}
                    className="group rounded-md border-2 border-borda bg-white open:border-secundaria/30"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                      {p.pergunta}
                      <ChevronDown
                        className="h-5 w-5 shrink-0 text-secundaria transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="px-5 pb-4 text-[15px] text-tinta-suave">{p.resposta}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
