import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import CentralAjuda from "@/components/ajuda/CentralAjuda";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = {
  title: "Central de ajuda | Futura",
  description: "Respostas para as dúvidas mais comuns sobre conta, cursos, atividades e certificados.",
};

export default function PaginaAjuda() {
  return (
    <>
      <CabecalhoPagina
        etiqueta="Central de ajuda"
        titulo="Como podemos ajudar?"
        texto="Busque pela sua dúvida ou navegue pelos assuntos. Se não encontrar a resposta, fale com a gente."
      />

      <CentralAjuda />

      <section className="pt-16">
        <div className="mx-auto max-w-298 px-5">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-lg bg-secundaria px-6 py-9 text-white md:px-12">
            <div>
              <h2 className="text-[24px] font-extrabold uppercase leading-[1.1] tracking-wider">Ainda com dúvida?</h2>
              <p className="mt-2 text-white/90">Mande uma mensagem e respondemos por e-mail em até 2 dias úteis.</p>
            </div>
            <Link
              href="/contato"
              className="inline-flex items-center gap-2 rounded-md bg-detalhes px-7 py-3.5 font-bold text-tinta hover:bg-detalhes-claro"
            >
              <Mail className="h-5 w-5" aria-hidden="true" />
              Fale conosco
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
