"use client";

import type { ReactNode } from "react";
import { Contrast, Pause, RotateCcw, Type, Underline, type LucideIcon } from "lucide-react";
import {
  preferenciasPadrao,
  salvarPreferencias,
  usePreferencias,
  type Preferencias,
} from "@/lib/acessibilidade";

type Opcao<K extends keyof Preferencias> = { valor: Preferencias[K]; texto: string };

export default function PainelAcessibilidade() {
  const prefs = usePreferencias();
  const atual = prefs ?? preferenciasPadrao;
  const mudar = <K extends keyof Preferencias>(chave: K, valor: Preferencias[K]) =>
    salvarPreferencias({ ...atual, [chave]: valor });
  const alterado = Object.entries(atual).some(([k, v]) => preferenciasPadrao[k as keyof Preferencias] !== v);

  return (
    <section aria-labelledby="titulo-preferencias" className="rounded-lg border-2 border-borda bg-white p-6 md:p-9">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Preferências</p>
          <h2 id="titulo-preferencias" className="text-[24px] font-extrabold uppercase leading-[1.1] tracking-wider">
            Ajuste o site
          </h2>
        </div>
        <button
          type="button"
          onClick={() => salvarPreferencias(preferenciasPadrao)}
          disabled={!alterado}
          className="inline-flex items-center gap-1.5 rounded-md border-2 border-borda px-4 py-2 text-sm font-bold text-tinta-suave hover:border-secundaria hover:text-secundaria disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Voltar ao padrão
        </button>
      </div>

      <div className={`mt-7 grid gap-5 md:grid-cols-2 ${prefs ? "" : "opacity-60"}`}>
        <Grupo icone={Type} titulo="Tamanho do texto" descricao="Aumenta todas as letras do site.">
          <Escolhas
            nome="fonte"
            valor={atual.fonte}
            opcoes={[
              { valor: "normal", texto: "Normal" },
              { valor: "grande", texto: "Grande" },
              { valor: "maior", texto: "Maior" },
            ]}
            aoMudar={(v) => mudar("fonte", v)}
          />
        </Grupo>
        <Grupo icone={Contrast} titulo="Contraste" descricao="Textos mais escuros e bordas mais marcadas.">
          <Escolhas
            nome="contraste"
            valor={atual.contraste}
            opcoes={[
              { valor: "normal", texto: "Normal" },
              { valor: "alto", texto: "Alto contraste" },
            ]}
            aoMudar={(v) => mudar("contraste", v)}
          />
        </Grupo>
        <Grupo icone={Pause} titulo="Animações" descricao="Desliga os movimentos ao rolar e o carrossel animado.">
          <Escolhas
            nome="movimento"
            valor={atual.movimento}
            opcoes={[
              { valor: "normal", texto: "Ligadas" },
              { valor: "reduzido", texto: "Desligadas" },
            ]}
            aoMudar={(v) => mudar("movimento", v)}
          />
        </Grupo>
        <Grupo icone={Underline} titulo="Links" descricao="Sublinha todos os links para encontrá-los mais fácil.">
          <Escolhas
            nome="links"
            valor={atual.links}
            opcoes={[
              { valor: "normal", texto: "Padrão" },
              { valor: "sublinhado", texto: "Sublinhados" },
            ]}
            aoMudar={(v) => mudar("links", v)}
          />
        </Grupo>
      </div>
      <p className="mt-5 text-[13px] text-tinta-suave" aria-live="polite">
        {alterado ? "Preferências salvas neste navegador." : "Você está usando a aparência padrão."}
      </p>
    </section>
  );
}

function Grupo({
  icone: Icone,
  titulo,
  descricao,
  children,
}: {
  icone: LucideIcon;
  titulo: string;
  descricao: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="rounded-lg bg-secundaria/6 p-5">
      <legend className="sr-only">{titulo}</legend>
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white text-secundaria">
          <Icone className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="font-bold" aria-hidden="true">
            {titulo}
          </p>
          <p className="text-sm text-tinta-suave">{descricao}</p>
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

function Escolhas<K extends keyof Preferencias>({
  nome,
  valor,
  opcoes,
  aoMudar,
}: {
  nome: K;
  valor: Preferencias[K];
  opcoes: Opcao<K>[];
  aoMudar: (v: Preferencias[K]) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {opcoes.map((o) => {
        const marcada = o.valor === valor;
        return (
          <label
            key={o.valor}
            className={`cursor-pointer rounded-md border-2 px-4 py-2 text-sm font-semibold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-detalhes ${
              marcada ? "border-secundaria bg-secundaria text-white" : "border-borda bg-white hover:border-secundaria"
            }`}
          >
            <input
              type="radio"
              name={nome}
              value={o.valor}
              checked={marcada}
              onChange={() => aoMudar(o.valor)}
              className="sr-only"
            />
            {o.texto}
          </label>
        );
      })}
    </div>
  );
}
