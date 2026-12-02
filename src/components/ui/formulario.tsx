import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { CircleAlert, CircleCheck, Info } from "lucide-react";

// Classes reaproveitadas pelos formulários e botões das páginas internas
export const classeEntrada =
  "w-full rounded-md border-2 border-borda bg-white px-4 py-3 text-base text-tinta outline-none transition-colors placeholder:text-[#8b88a0] focus:border-secundaria aria-invalid:border-red-500";

export const botaoPrimario =
  "inline-flex items-center justify-center gap-2 rounded-md bg-detalhes px-7 py-3.5 font-bold text-tinta hover:bg-detalhes-claro disabled:cursor-not-allowed disabled:opacity-60";

export const botaoSecundario =
  "inline-flex items-center justify-center gap-2 rounded-md bg-secundaria px-7 py-3.5 font-bold text-white hover:bg-secundaria/90 disabled:cursor-not-allowed disabled:opacity-60";

export const botaoContorno =
  "inline-flex items-center justify-center gap-2 rounded-md border-2 border-primaria px-6 py-3 font-bold text-primaria hover:bg-primaria hover:text-white disabled:cursor-not-allowed disabled:opacity-60";

type BaseCampo = { id: string; rotulo: string; erro?: string; dica?: ReactNode };

function Rotulo({ id, rotulo, obrigatorio }: { id: string; rotulo: string; obrigatorio?: boolean }) {
  return (
    <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">
      {rotulo}
      {obrigatorio && (
        <span className="text-secundaria" aria-hidden="true">
          {" "}
          *
        </span>
      )}
    </label>
  );
}

function Rodape({ id, erro, dica }: { id: string; erro?: string; dica?: ReactNode }) {
  if (erro) {
    return (
      <p id={`${id}-erro`} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red-600">
        <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
        {erro}
      </p>
    );
  }
  if (dica) {
    return (
      <p id={`${id}-dica`} className="mt-1.5 text-[13px] text-tinta-suave">
        {dica}
      </p>
    );
  }
  return null;
}

function descricao(id: string, erro?: string, dica?: ReactNode) {
  return erro ? `${id}-erro` : dica ? `${id}-dica` : undefined;
}

export function Campo({
  id,
  rotulo,
  erro,
  dica,
  className = "",
  sufixo,
  ...resto
}: BaseCampo & InputHTMLAttributes<HTMLInputElement> & { /** Algo dentro do campo, à direita (ex.: mostrar senha) */ sufixo?: ReactNode }) {
  return (
    <div>
      <Rotulo id={id} rotulo={rotulo} obrigatorio={resto.required} />
      <div className="relative">
        <input
          id={id}
          name={id}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricao(id, erro, dica)}
          {...resto}
          className={`${classeEntrada} ${className}`}
        />
        {sufixo}
      </div>
      <Rodape id={id} erro={erro} dica={dica} />
    </div>
  );
}

export function CampoTexto({ id, rotulo, erro, dica, ...resto }: BaseCampo & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      <Rotulo id={id} rotulo={rotulo} obrigatorio={resto.required} />
      <textarea
        id={id}
        name={id}
        rows={5}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao(id, erro, dica)}
        className={`${classeEntrada} resize-y`}
        {...resto}
      />
      <Rodape id={id} erro={erro} dica={dica} />
    </div>
  );
}

export function CampoSelecao({
  id,
  rotulo,
  erro,
  dica,
  children,
  ...resto
}: BaseCampo & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <Rotulo id={id} rotulo={rotulo} obrigatorio={resto.required} />
      <select
        id={id}
        name={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao(id, erro, dica)}
        className={`${classeEntrada} cursor-pointer`}
        {...resto}
      >
        {children}
      </select>
      <Rodape id={id} erro={erro} dica={dica} />
    </div>
  );
}

type TipoAviso = "sucesso" | "erro" | "info";

const estilosAviso: Record<TipoAviso, { classe: string; Icone: typeof Info }> = {
  sucesso: { classe: "border-emerald-200 bg-emerald-50 text-emerald-900", Icone: CircleCheck },
  erro: { classe: "border-red-200 bg-red-50 text-red-900", Icone: CircleAlert },
  info: { classe: "border-primaria/20 bg-primaria/[0.06] text-tinta", Icone: Info },
};

export function Aviso({ tipo = "info", children }: { tipo?: TipoAviso; children: ReactNode }) {
  const { classe, Icone } = estilosAviso[tipo];
  return (
    <div role={tipo === "erro" ? "alert" : "status"} className={`flex items-start gap-3 rounded-md border-2 px-4 py-3.5 ${classe}`}>
      <Icone className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="text-[15px]">{children}</div>
    </div>
  );
}
