import { Suspense } from "react";
import type { Metadata } from "next";
import { FileText, KeyRound, ShieldCheck } from "lucide-react";
import ValidadorCertificado from "@/components/certificado/ValidadorCertificado";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";
import Carregando from "@/components/ui/Carregando";

export const metadata: Metadata = {
  title: "Validar certificado | Futura",
  description: "Confira se um certificado emitido pela Futura é verdadeiro usando o código de validação.",
};

const passos = [
  { icone: FileText, titulo: "Encontre o código", texto: "Ele fica no rodapé do certificado em PDF, no formato FUT-XXXX-XXXX." },
  { icone: KeyRound, titulo: "Digite no campo", texto: "Não importa se usar letras maiúsculas ou minúsculas." },
  { icone: ShieldCheck, titulo: "Confira os dados", texto: "Nome, curso, carga horária e datas precisam bater com o PDF." },
];

export default function PaginaValidarCertificado() {
  return (
    <>
      <CabecalhoPagina
        cor="preto"
        etiqueta="Certificados"
        titulo="Validar certificado"
        texto="Recebeu um certificado da Futura? Digite o código de validação para conferir se ele é verdadeiro."
      />

      <div className="mx-auto mt-10 grid max-w-298 items-start gap-10 px-5 lg:grid-cols-[1.4fr_1fr]">
        <Suspense fallback={<Carregando />}>
          <ValidadorCertificado />
        </Suspense>

        <aside aria-labelledby="titulo-como-validar" className="rounded-lg bg-secundaria/6 p-6">
          <h2 id="titulo-como-validar" className="text-lg font-bold">
            Como validar
          </h2>
          <ol className="mt-4 grid gap-5">
            {passos.map(({ icone: Icone, titulo, texto }, i) => (
              <li key={titulo} className="flex gap-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-white text-secundaria">
                  <Icone className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold">
                    {i + 1}. {titulo}
                  </span>
                  <span className="block text-sm text-tinta-suave">{texto}</span>
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </>
  );
}
