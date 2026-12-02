"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CircleX, ShieldCheck } from "lucide-react";
import Carregando from "@/components/ui/Carregando";
import { botaoPrimario, classeEntrada } from "@/components/ui/formulario";
import { validarCertificado, type Certificado } from "@/lib/banco";
import { formatarData } from "@/lib/progresso";

export default function ValidadorCertificado() {
  const params = useSearchParams();
  const router = useRouter();
  const caminho = usePathname();
  const codigo = (params.get("codigo") ?? "").trim().toUpperCase();

  return (
    <div>
      <FormCodigo
        key={codigo}
        inicial={codigo}
        aoValidar={(texto) => {
          const limpo = texto.trim().toUpperCase();
          router.replace(limpo ? `${caminho}?codigo=${encodeURIComponent(limpo)}` : caminho, { scroll: false });
        }}
      />
      <div className="mt-6" aria-live="polite">
        {codigo && <Resultado key={codigo} codigo={codigo} />}
      </div>
    </div>
  );
}

function FormCodigo({ inicial, aoValidar }: { inicial: string; aoValidar: (codigo: string) => void }) {
  const [texto, setTexto] = useState(inicial);
  const [erro, setErro] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!texto.trim()) {
          setErro("Digite o código que aparece no certificado.");
          return;
        }
        aoValidar(texto);
      }}
      noValidate
      className="rounded-lg border-2 border-borda bg-white p-6"
    >
      <label htmlFor="codigo" className="mb-1.5 block text-[15px] font-semibold">
        Código de validação
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="codigo"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setErro("");
          }}
          placeholder="FUT-XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={erro ? true : undefined}
          aria-describedby="codigo-dica"
          className={`${classeEntrada} font-mono uppercase tracking-wider`}
        />
        <button type="submit" className={botaoPrimario}>
          Validar
        </button>
      </div>
      <p id="codigo-dica" className={`mt-2 text-[13px] ${erro ? "font-medium text-red-600" : "text-tinta-suave"}`}>
        {erro || (
          <>
            Quer testar? Use o código de exemplo <strong className="font-mono text-tinta">FUT-DEMO-2026</strong>.
          </>
        )}
      </p>
    </form>
  );
}

function Resultado({ codigo }: { codigo: string }) {
  // undefined = ainda procurando
  const [cert, setCert] = useState<Certificado | null | undefined>(undefined);
  const [falha, setFalha] = useState("");

  useEffect(() => {
    validarCertificado(codigo).then(setCert, (e: Error) => setFalha(e.message));
  }, [codigo]);

  if (falha) return <p role="alert" className="font-medium text-red-600">{falha}</p>;
  if (cert === undefined) return <Carregando texto="Procurando certificado…" />;

  if (!cert) {
    return (
      <div role="alert" className="flex gap-4 rounded-lg border-2 border-red-200 bg-red-50 p-6">
        <CircleX className="h-8 w-8 shrink-0 text-red-600" aria-hidden="true" />
        <div>
          <p className="text-lg font-bold text-red-900">Certificado não encontrado</p>
          <p className="mt-1 text-[15px] text-red-900/80">
            Não existe certificado com o código <strong className="font-mono">{codigo}</strong>. Confira se digitou
            todas as letras e números, incluindo os hífens.
          </p>
        </div>
      </div>
    );
  }

  const dados = [
    { rotulo: "Aluno", valor: cert.nome_aluno },
    { rotulo: "Curso", valor: cert.nome_curso },
    { rotulo: "Carga horária", valor: `${cert.carga_horaria} horas` },
    { rotulo: "Professor responsável", valor: cert.professor },
    { rotulo: "Período", valor: `${formatarData(cert.data_inicio)} a ${formatarData(cert.data_conclusao)}` },
    { rotulo: "Código", valor: cert.codigo },
  ];

  return (
    <div className="overflow-hidden rounded-lg border-2 border-emerald-200 bg-white">
      <div className="flex items-center gap-4 bg-emerald-50 p-6">
        <ShieldCheck className="h-9 w-9 shrink-0 text-emerald-600" aria-hidden="true" />
        <div>
          <p className="text-lg font-bold text-emerald-900">Certificado válido</p>
          <p className="text-[15px] text-emerald-900/80">Este certificado foi emitido pela Futura.</p>
        </div>
      </div>
      <dl className="grid gap-x-6 gap-y-4 p-6 sm:grid-cols-2">
        {dados.map((d) => (
          <div key={d.rotulo}>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-secundaria">{d.rotulo}</dt>
            <dd className="mt-0.5 font-semibold">{d.valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
