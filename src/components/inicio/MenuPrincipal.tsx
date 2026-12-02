"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { menu } from "@/components/inicio/menu-dados";

/** Menu principal do computador, marcando o item da página aberta */
export default function MenuPrincipal() {
  return <ItensMenu caminho={usePathname()} />;
}

/** Mesma lista, sem saber a página (usada enquanto o endereço ainda não foi lido) */
export function ItensMenu({ caminho }: { caminho: string | null }) {
  return (
    <nav aria-label="Principal" className="hidden items-center gap-7.5 lg:flex">
      {menu.map((item) => {
        const ativo = caminho !== null && item.ativoEm(caminho);
        const classeLink = `inline-flex items-center gap-1 py-1.5 ${
          ativo
            ? "font-bold text-secundaria shadow-[inset_0_-3px_0_var(--color-detalhes)]"
            : "font-medium text-tinta hover:text-secundaria"
        }`;

        if (!item.submenu) {
          return (
            <Link key={item.href} href={item.href} className={classeLink} aria-current={ativo ? "page" : undefined}>
              {item.texto}
            </Link>
          );
        }

        // Menu suspenso: abre ao passar o mouse ou ao chegar nele com o Tab
        return (
          <div key={item.href} className="group relative">
            <Link href={item.href} className={classeLink} aria-current={ativo ? "page" : undefined}>
              {item.texto}
              <ChevronDown
                className="h-3.75 w-3.75 transition-transform group-focus-within:rotate-180 group-hover:rotate-180"
                aria-hidden="true"
              />
            </Link>
            <div className="invisible absolute left-1/2 top-full z-50 w-75 -translate-x-1/2 pt-3 opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <ul className="rounded-md border border-borda bg-white p-2 shadow-[0_18px_40px_rgba(30,27,46,0.14)]">
                {item.submenu.itens.map((sub) => (
                  <li key={sub.href}>
                    <Link href={sub.href} className="block rounded-md px-3.5 py-2.5 hover:bg-secundaria/[0.07]">
                      <span className="block text-[15px] font-semibold text-tinta">{sub.texto}</span>
                      <span className="block text-[13px] text-tinta-suave">{sub.descricao}</span>
                    </Link>
                  </li>
                ))}
                <li className="mt-1 border-t border-borda pt-1">
                  <Link
                    href={item.submenu.rodape.href}
                    className="block rounded-md px-3.5 py-2.5 text-sm font-bold text-primaria hover:bg-primaria/[0.07]"
                  >
                    {item.submenu.rodape.texto} →
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
