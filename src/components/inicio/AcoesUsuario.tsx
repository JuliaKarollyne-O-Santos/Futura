"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, BookOpen, ChevronDown, LogOut, Menu, Search, X } from "lucide-react";
import { linksApoio, menu } from "@/components/inicio/menu-dados";
import { sair, useSessao } from "@/lib/banco-local";

// Lado direito da navbar: busca, entrar/criar conta (ou o menu do aluno logado) e o menu do celular
export default function AcoesUsuario() {
  const { carregando, usuario } = useSessao();

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/cursos"
        aria-label="Buscar cursos"
        className="hidden h-10 w-10 place-items-center rounded-md border-[1.5px] border-[#e2e0ea] text-tinta hover:border-secundaria sm:grid"
      >
        <Search className="h-5 w-5" aria-hidden="true" />
      </Link>

      {usuario ? (
        <MenuAluno nome={usuario.nome} />
      ) : (
        // Enquanto lê o navegador, os botões ocupam o espaço mas ficam invisíveis (evita "piscar")
        <div className={`flex items-center gap-3 ${carregando ? "invisible" : ""}`}>
          <Link
            href="/login"
            className="rounded-md border-2 border-secundaria px-5 py-2 font-bold text-secundaria hover:bg-secundaria hover:text-white"
          >
            Entrar
          </Link>
          <Link
            href="/cadastro"
            className="hidden rounded-md bg-detalhes px-5 py-2.5 font-bold text-tinta hover:bg-detalhes-claro sm:inline-block"
          >
            Criar conta
          </Link>
        </div>
      )}

      <MenuCelular logado={!!usuario} />
    </div>
  );
}

/** Fecha o painel ao clicar fora dele ou apertar Esc */
function useFecharAoSair(aberto: boolean, fechar: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const aoClicar = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) fechar();
    };
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
    };
    document.addEventListener("mousedown", aoClicar);
    document.addEventListener("keydown", aoTeclar);
    return () => {
      document.removeEventListener("mousedown", aoClicar);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto, fechar]);
  return ref;
}

function MenuAluno({ nome }: { nome: string }) {
  const [aberto, setAberto] = useState(false);
  const ref = useFecharAoSair(aberto, () => setAberto(false));
  const router = useRouter();
  const primeiroNome = nome.split(" ")[0];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-haspopup="true"
        className="flex items-center gap-2 rounded-md border-[1.5px] border-[#e2e0ea] py-1 pl-1 pr-3 font-semibold hover:border-secundaria"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-secundaria text-sm font-bold text-white" aria-hidden="true">
          {primeiroNome.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-28 truncate sm:inline">{primeiroNome}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {aberto && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-md border border-borda bg-white p-2 shadow-[0_18px_40px_rgba(30,27,46,0.14)]">
          <p className="truncate px-3.5 pb-2 pt-1.5 text-[13px] text-tinta-suave">
            Olá, <strong className="text-tinta">{nome}</strong>
          </p>
          <Link
            href="/aluno"
            onClick={() => setAberto(false)}
            className="flex items-center gap-2.5 rounded-md px-3.5 py-2.5 font-semibold hover:bg-secundaria/[0.07]"
          >
            <BookOpen className="h-4.5 w-4.5 text-secundaria" aria-hidden="true" />
            Meus cursos
          </Link>
          <Link
            href="/aluno/certificados"
            onClick={() => setAberto(false)}
            className="flex items-center gap-2.5 rounded-md px-3.5 py-2.5 font-semibold hover:bg-secundaria/[0.07]"
          >
            <Award className="h-4.5 w-4.5 text-secundaria" aria-hidden="true" />
            Meus certificados
          </Link>
          <button
            type="button"
            onClick={() => {
              sair();
              setAberto(false);
              router.push("/");
            }}
            className="mt-1 flex w-full items-center gap-2.5 rounded-md border-t border-borda px-3.5 py-2.5 text-left font-semibold text-tinta-suave hover:bg-secundaria/[0.07] hover:text-tinta"
          >
            <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
            Sair
          </button>
        </div>
      )}
    </div>
  );
}

// Menu do celular e tablet (a lista principal some abaixo de 1024px)
function MenuCelular({ logado }: { logado: boolean }) {
  const [aberto, setAberto] = useState(false);
  const ref = useFecharAoSair(aberto, () => setAberto(false));

  return (
    <div ref={ref} className="lg:hidden">
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        aria-controls="menu-celular"
        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
        className="grid h-10 w-10 place-items-center rounded-md border-[1.5px] border-[#e2e0ea] text-tinta hover:border-secundaria"
      >
        {aberto ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
      </button>

      {aberto && (
        <div
          id="menu-celular"
          // Fecha ao escolher um link
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setAberto(false);
          }}
          className="absolute inset-x-0 top-full max-h-[calc(100svh-70px)] overflow-y-auto border-b border-borda bg-white shadow-[0_18px_40px_rgba(30,27,46,0.14)]"
        >
          <nav aria-label="Menu do celular" className="mx-auto grid max-w-298 gap-1 px-5 py-4">
            {menu.map((item) => (
              <div key={item.href}>
                <Link href={item.href} className="block rounded-md px-3 py-2.5 text-[17px] font-bold hover:bg-secundaria/[0.07]">
                  {item.texto}
                </Link>
                {item.submenu && (
                  <div className="mb-1 flex flex-wrap gap-2 px-3 pb-2">
                    {item.submenu.itens.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className="rounded-md border-[1.5px] border-borda px-3 py-1 text-sm font-medium text-tinta-suave hover:border-secundaria hover:text-secundaria"
                      >
                        {sub.texto}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div className="mt-2 grid gap-1 border-t border-borda pt-3 text-[15px]">
              {logado && (
                <Link href="/aluno" className="rounded-md px-3 py-2 font-semibold hover:bg-secundaria/[0.07]">
                  Meus cursos
                </Link>
              )}
              {linksApoio.map((link) => (
                <Link key={link.href} href={link.href} className="rounded-md px-3 py-2 text-tinta-suave hover:bg-secundaria/[0.07]">
                  {link.texto}
                </Link>
              ))}
              <Link href="/ajuda" className="rounded-md px-3 py-2 text-tinta-suave hover:bg-secundaria/[0.07]">
                Central de ajuda
              </Link>
              <Link href="/contato" className="rounded-md px-3 py-2 text-tinta-suave hover:bg-secundaria/[0.07]">
                Fale conosco
              </Link>
              <Link href="/acessibilidade" className="rounded-md px-3 py-2 font-bold text-secundaria hover:bg-secundaria/[0.07]">
                Acessibilidade
              </Link>
            </div>

            {!logado && (
              <Link
                href="/cadastro"
                className="mt-3 rounded-md bg-detalhes px-5 py-3 text-center font-bold text-tinta hover:bg-detalhes-claro"
              >
                Criar conta
              </Link>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
