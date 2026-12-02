import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { CircleAlert } from "lucide-react";
import AcoesUsuario from "@/components/inicio/AcoesUsuario";
import MenuPrincipal, { ItensMenu } from "@/components/inicio/MenuPrincipal";
import { linksApoio } from "@/components/inicio/menu-dados";

export default function NavbarDupla() {
  return (
    // Fica presa no topo ao rolar. No computador, a faixa cinza de cima sobe e só a barra branca fica.
    <header className="sticky top-0 z-50 md:-top-9">
      {/* Faixa de cima: links de apoio */}
      <div className="hidden bg-cinza-topo text-sm text-[#ececf1] md:block">
        <div className="mx-auto flex h-9 max-w-298 items-center justify-between px-5">
          <div className="flex items-center gap-6">
            <Link href="/ajuda" className="inline-flex items-center gap-2 hover:text-white">
              <CircleAlert className="h-4.25 w-4.25" aria-hidden="true" />
              Central de ajuda
            </Link>
            <Link href="/contato" className="hover:text-white">
              Fale conosco
            </Link>
          </div>

          <nav aria-label="Links de apoio" className="flex items-center gap-6">
            {linksApoio.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-white">
                {link.texto}
              </Link>
            ))}
            <span className="h-4.5 w-px bg-white/25" aria-hidden="true" />
            <Link href="/acessibilidade" className="font-bold text-white">
              Acessibilidade
            </Link>
          </nav>
        </div>
      </div>

      {/* Barra principal */}
      <div className="border-b border-borda bg-white">
        <div className="mx-auto flex h-17.5 max-w-298 items-center justify-between gap-6 px-5">
          <Link href="/" aria-label="Futura, página inicial">
            <Image
              src="/img/logo/futura-logo.png"
              alt="Futura"
              width={1046}
              height={344}
              priority
              className="h-10.5 w-auto"
            />
          </Link>

          {/* O item da página aberta fica destacado; enquanto o endereço não é lido, o menu aparece sem destaque */}
          <Suspense fallback={<ItensMenu caminho={null} />}>
            <MenuPrincipal />
          </Suspense>

          <AcoesUsuario />
        </div>
      </div>
    </header>
  );
}
