"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Award, Check, Copy, Download, ShieldCheck } from "lucide-react";
import AbasAluno from "@/components/aluno/AbasAluno";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";
import ExigirLogin from "@/components/ui/ExigirLogin";
import { botaoSecundario } from "@/components/ui/formulario";
import { useBanco, type Certificado, type Usuario } from "@/lib/banco-local";
import { baixarCertificado } from "@/lib/certificado-pdf";
import { formatarData } from "@/lib/progresso";

export default function MeusCertificados() {
  return <ExigirLogin>{(usuario) => <Lista usuario={usuario} />}</ExigirLogin>;
}

function Lista({ usuario }: { usuario: Usuario }) {
  const banco = useBanco()!;
  const certificados = banco.certificados
    .filter((c) => c.usuario_id === usuario.id)
    .sort((a, b) => b.data_conclusao.localeCompare(a.data_conclusao));

  return (
    <>
      <CabecalhoPagina
        cor="preto"
        etiqueta="Área do aluno"
        titulo="Meus certificados"
        texto="Baixe seus certificados em PDF e compartilhe o código de validação com quem quiser conferir."
      />

      <div className="mx-auto mt-8 max-w-298 px-5">
        <AbasAluno atual="/aluno/certificados" />

        {certificados.length === 0 ? (
          <div className="mt-8 grid items-center gap-8 rounded-lg border-2 border-dashed border-borda bg-white p-8 md:grid-cols-[1fr_340px]">
            <div>
              <Award className="h-11 w-11 text-secundaria" strokeWidth={1.6} aria-hidden="true" />
              <h2 className="mt-3 text-xl font-bold">Você ainda não tem certificados</h2>
              <p className="mt-1 max-w-md text-tinta-suave">
                O certificado é liberado automaticamente quando você conclui todas as aulas de um curso e atinge a nota
                mínima em todas as atividades.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/aluno" className={botaoSecundario}>
                  Ver meus cursos
                </Link>
                <Link href="/cursos" className="rounded-md px-5 py-3.5 font-bold text-primaria hover:underline">
                  Explorar cursos
                </Link>
              </div>
            </div>
            <Image
              src="/img/certificado/certificado-modelo-sem-ass.png"
              alt="Modelo do certificado de conclusão da Futura"
              width={2000}
              height={1414}
              className="w-full rotate-2 rounded-md opacity-90 shadow-[0_18px_40px_rgba(0,20,60,0.2)]"
            />
          </div>
        ) : (
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {certificados.map((c) => (
              <CartaoCertificado key={c.codigo} certificado={c} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function CartaoCertificado({ certificado: c }: { certificado: Certificado }) {
  const [copiado, setCopiado] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(c.codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setErro("Não foi possível copiar. Selecione o código e copie manualmente.");
    }
  };

  const baixar = async () => {
    setGerando(true);
    setErro("");
    try {
      await baixarCertificado(c);
    } catch {
      setErro("Não foi possível gerar o PDF. Tente de novo.");
    } finally {
      setGerando(false);
    }
  };

  return (
    <li className="relative flex flex-col overflow-hidden rounded-lg border-2 border-borda bg-white">
      <div className="h-2 bg-linear-to-r from-primaria via-secundaria to-detalhes" aria-hidden="true" />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-detalhes/15">
            <Award className="h-6 w-6 text-[#c77700]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold leading-snug">{c.nome_curso}</h2>
            <p className="text-[13px] text-tinta-suave">
              Concluído em {formatarData(c.data_conclusao)} · {c.carga_horaria} horas
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-md bg-secundaria/6 px-4 py-3">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-secundaria">Código de validação</p>
            <p className="font-mono text-[17px] font-bold tracking-wider">{c.codigo}</p>
          </div>
          <button
            type="button"
            onClick={copiar}
            aria-label={copiado ? "Código copiado" : "Copiar código"}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md border-[1.5px] border-borda bg-white text-tinta-suave hover:border-secundaria hover:text-secundaria"
          >
            {copiado ? <Check className="h-4.5 w-4.5 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4.5 w-4.5" aria-hidden="true" />}
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {copiado ? "Código copiado" : ""}
        </span>

        {erro && <p className="mt-3 text-sm font-medium text-red-600">{erro}</p>}

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
          <button type="button" onClick={baixar} disabled={gerando} className="inline-flex items-center gap-2 rounded-md bg-detalhes px-5 py-2.5 text-[15px] font-bold text-tinta hover:bg-detalhes-claro disabled:opacity-60">
            <Download className="h-4.5 w-4.5" aria-hidden="true" />
            {gerando ? "Gerando PDF…" : "Baixar PDF"}
          </button>
          <Link
            href={`/validar-certificado?codigo=${encodeURIComponent(c.codigo)}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primaria hover:underline"
          >
            <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
            Ver validação
          </Link>
        </div>
      </div>
    </li>
  );
}
