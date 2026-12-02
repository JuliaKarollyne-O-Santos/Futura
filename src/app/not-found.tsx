import Link from "next/link";
import { SearchX } from "lucide-react";
import NavbarDupla from "@/components/inicio/NavbarDupla";
import Rodape from "@/components/inicio/Rodape";

// Página mostrada quando o endereço não existe (ou o curso/trilha não foi encontrado)
export default function NaoEncontrada() {
  return (
    <>
      <NavbarDupla />
      <main id="conteudo" className="pt-6">
        <div className="mx-auto max-w-298 px-5">
          <div className="relative overflow-hidden rounded-lg bg-secundaria px-6 py-16 text-center text-white md:py-24">
            <div aria-hidden="true" className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-detalhes/90" />
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-2 border-white/20" />
            <div className="relative">
              <SearchX className="mx-auto h-14 w-14 text-detalhes" strokeWidth={1.6} aria-hidden="true" />
              <p className="mt-4 text-sm font-semibold uppercase tracking-[0.14em] text-white/80">Erro 404</p>
              <h1 className="mt-2 text-[30px] font-extrabold uppercase leading-[1.1] tracking-wider md:text-[40px]">
                Página não encontrada
              </h1>
              <p className="mx-auto mt-3 max-w-md text-[17px] text-white/90">
                O endereço pode ter mudado ou estar digitado errado. Que tal voltar para o início ou ver os cursos?
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3.5">
                <Link href="/" className="rounded-md bg-detalhes px-7 py-3.5 font-bold text-tinta hover:bg-detalhes-claro">
                  Ir para o início
                </Link>
                <Link
                  href="/cursos"
                  className="rounded-md border-2 border-white/60 px-7 py-3 font-bold text-white hover:border-white"
                >
                  Ver cursos
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Rodape />
    </>
  );
}
