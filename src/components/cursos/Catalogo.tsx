"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SearchX, X } from "lucide-react";
import CursoCard from "@/components/inicio/CursoCard";
import { areaPeloNome, areas, filtrarCursos } from "@/lib/catalogo";
import type { NivelCurso } from "@/types/curso";

const niveis: NivelCurso[] = ["Iniciante", "Intermediário", "Todos os níveis"];

export default function Catalogo() {
  const params = useSearchParams();
  const router = useRouter();
  const caminho = usePathname();

  const busca = params.get("busca") ?? "";
  const area = areaPeloNome(params.get("categoria"));
  const nivelParam = params.get("nivel");
  const nivel = niveis.find((n) => n === nivelParam) ?? null;

  const cursos = filtrarCursos({ busca, area, nivel });
  const temFiltro = Boolean(busca || area || nivel);

  // Troca um filtro no endereço, mantendo os outros
  const atualizar = (mudancas: Record<string, string | null>) => {
    const novos = new URLSearchParams(params.toString());
    for (const [chave, valor] of Object.entries(mudancas)) {
      if (valor) novos.set(chave, valor);
      else novos.delete(chave);
    }
    const texto = novos.toString();
    router.replace(texto ? `${caminho}?${texto}` : caminho, { scroll: false });
  };

  return (
    <section className="pt-10">
      <div className="mx-auto max-w-298 px-5">
        {/* key: quando a busca muda por um link (ex.: navbar), o campo recomeça com o novo texto */}
        <FormBusca key={busca} inicial={busca} aoBuscar={(texto) => atualizar({ busca: texto.trim() || null })} />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por área">
            <BotaoFiltro ativo={!area} onClick={() => atualizar({ categoria: null })}>
              Todas as áreas
            </BotaoFiltro>
            {areas.map((a) => (
              <BotaoFiltro key={a.valor} ativo={area === a.valor} onClick={() => atualizar({ categoria: a.valor })}>
                {a.nome}
              </BotaoFiltro>
            ))}
          </div>

          <label className="flex items-center gap-2 text-[15px] font-semibold">
            Nível
            <select
              value={nivel ?? ""}
              onChange={(e) => atualizar({ nivel: e.target.value || null })}
              className="cursor-pointer rounded-md border-2 border-borda bg-white px-4 py-2 font-medium outline-none focus:border-secundaria"
            >
              <option value="">Todos</option>
              {niveis.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-borda pb-4">
          <p className="text-tinta-suave" aria-live="polite">
            <strong className="text-tinta">{cursos.length}</strong>{" "}
            {cursos.length === 1 ? "curso encontrado" : "cursos encontrados"}
            {busca && (
              <>
                {" "}
                para <strong className="text-tinta">“{busca}”</strong>
              </>
            )}
          </p>
          {temFiltro && (
            <Link href="/cursos" scroll={false} className="inline-flex items-center gap-1 text-sm font-bold text-primaria hover:underline">
              <X className="h-4 w-4" aria-hidden="true" />
              Limpar filtros
            </Link>
          )}
        </div>

        {cursos.length > 0 ? (
          <ul className="mt-6 grid gap-5 md:grid-cols-2">
            {cursos.map((curso) => (
              <li key={curso.id} className="grid">
                <CursoCard curso={curso} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-lg border-2 border-dashed border-borda bg-white px-6 py-14 text-center">
            <SearchX className="mx-auto h-11 w-11 text-secundaria" strokeWidth={1.6} aria-hidden="true" />
            <p className="mt-3 text-lg font-bold">Nenhum curso encontrado</p>
            <p className="mt-1 text-tinta-suave">Tente outras palavras ou tire alguns filtros.</p>
            <Link
              href="/cursos"
              scroll={false}
              className="mt-5 inline-block rounded-md bg-secundaria px-6 py-3 font-bold text-white hover:bg-secundaria/90"
            >
              Ver todos os cursos
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function FormBusca({ inicial, aoBuscar }: { inicial: string; aoBuscar: (texto: string) => void }) {
  const [texto, setTexto] = useState(inicial);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        aoBuscar(texto);
      }}
      className="flex items-center gap-3.5 rounded-md border-2 border-borda bg-white py-2 pl-6 pr-2 focus-within:border-secundaria"
    >
      <Search className="h-5.5 w-5.5 shrink-0 text-secundaria" aria-hidden="true" />
      <label htmlFor="busca-catalogo" className="sr-only">
        Buscar curso
      </label>
      <input
        id="busca-catalogo"
        type="search"
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          if (e.target.value === "") aoBuscar(""); // limpou o campo: mostra tudo de novo
        }}
        placeholder="Ex.: Excel, Python, oratória…"
        className="min-w-0 flex-1 bg-transparent text-[17px] text-tinta outline-none placeholder:text-[#8b88a0]"
      />
      <button type="submit" className="rounded-md bg-detalhes px-6 py-3 font-bold text-tinta hover:bg-detalhes-claro">
        Buscar
      </button>
    </form>
  );
}

function BotaoFiltro({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`rounded-md border-[1.5px] px-4.5 py-1.75 text-sm font-semibold transition-colors ${
        ativo
          ? "border-secundaria bg-secundaria text-white"
          : "border-borda bg-white text-tinta hover:border-secundaria hover:text-secundaria"
      }`}
    >
      {children}
    </button>
  );
}
