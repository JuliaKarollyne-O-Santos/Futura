import type { ReactNode } from "react";

type Cor = "azul" | "roxo" | "preto";

const fundos: Record<Cor, string> = {
  azul: "bg-primaria",
  roxo: "bg-secundaria",
  preto: "bg-[#111014]",
};

type Props = {
  etiqueta: string;
  titulo: string;
  texto?: ReactNode;
  cor?: Cor;
  /** Conteúdo extra abaixo do texto (busca, botões, informações do curso…) */
  children?: ReactNode;
  /** Conteúdo do lado direito no computador */
  lateral?: ReactNode;
};

// Faixa colorida do topo das páginas internas, no mesmo estilo do banner da tela inicial
export default function CabecalhoPagina({ etiqueta, titulo, texto, cor = "azul", children, lateral }: Props) {
  return (
    <section className="pt-6">
      <div className="mx-auto max-w-298 px-5">
        <div
          className={`relative overflow-hidden rounded-lg px-6 py-11 text-white md:px-14 md:py-14 ${fundos[cor]}`}
        >
          {/* Decoração */}
          <div
            aria-hidden="true"
            className="absolute right-10 top-8 hidden h-24 w-36 md:block"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.28) 2px, transparent 2.5px)",
              backgroundSize: "16px 16px",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-40 -right-20 hidden h-96 w-96 rounded-full border-2 border-white/20 md:block"
          />
          {cor === "preto" ? (
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-1.5 w-full bg-linear-to-r from-primaria via-secundaria to-detalhes"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute -bottom-28 right-24 hidden h-56 w-56 rounded-full bg-detalhes/90 md:block"
            />
          )}

          <div className={`relative ${lateral ? "grid items-center gap-8 md:grid-cols-[1fr_auto]" : ""}`}>
            <div className="max-w-170">
              <span className="inline-flex items-center gap-2 rounded-md bg-white/15 px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.12em]">
                <span className="h-2 w-2 rounded-full bg-detalhes" aria-hidden="true" />
                {etiqueta}
              </span>
              <h1 className="mt-5 text-[30px] font-extrabold uppercase leading-[1.1] tracking-wider md:text-[40px]">
                {titulo}
              </h1>
              {texto && <div className="mt-4 max-w-150 text-[17px] text-white/90">{texto}</div>}
              {children}
            </div>
            {lateral}
          </div>
        </div>
      </div>
    </section>
  );
}
