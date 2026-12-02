import type { Metadata } from "next";
import Link from "next/link";
import { Captions, Keyboard, MonitorSmartphone, ScanEye } from "lucide-react";
import PainelAcessibilidade from "@/components/acessibilidade/PainelAcessibilidade";
import CabecalhoPagina from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = {
  title: "Acessibilidade | Futura",
  description: "Ajuste o tamanho do texto, o contraste e as animações da Futura e conheça nossos recursos de acessibilidade.",
};

const recursos = [
  {
    icone: Keyboard,
    titulo: "Navegação pelo teclado",
    texto: "Todo o site funciona com Tab, Enter e as setas. O item em foco ganha um contorno laranja bem visível.",
  },
  {
    icone: ScanEye,
    titulo: "Leitores de tela",
    texto: "Imagens têm descrição, botões têm nomes claros e os avisos importantes são anunciados automaticamente.",
  },
  {
    icone: Captions,
    titulo: "Aulas em texto",
    texto: "Toda aula em vídeo tem um resumo em texto logo abaixo do player.",
  },
  {
    icone: MonitorSmartphone,
    titulo: "Qualquer tela",
    texto: "O site se adapta ao computador, tablet e celular, e aceita zoom de até 200% sem perder conteúdo.",
  },
];

const atalhos = [
  { tecla: "Tab", acao: "vai para o próximo link, botão ou campo" },
  { tecla: "Shift + Tab", acao: "volta para o item anterior" },
  { tecla: "Enter", acao: "abre o link ou aciona o botão" },
  { tecla: "Espaço", acao: "marca caixas e alternativas das atividades" },
  { tecla: "Esc", acao: "fecha os menus abertos" },
];

export default function PaginaAcessibilidade() {
  return (
    <>
      <CabecalhoPagina
        etiqueta="Acessibilidade"
        titulo="Um site para todo mundo"
        texto="Ajuste a Futura do jeito que fica melhor para você. As escolhas ficam salvas neste navegador e valem para o site inteiro."
      />

      <div className="mx-auto mt-10 max-w-298 px-5">
        <PainelAcessibilidade />
      </div>

      <section className="pt-16">
        <div className="mx-auto max-w-298 px-5">
          <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Recursos</p>
          <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">O que já fazemos</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recursos.map(({ icone: Icone, titulo, texto }) => (
              <li key={titulo} className="rounded-lg border-2 border-borda bg-white p-5">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-secundaria/10 text-secundaria">
                  <Icone className="h-5.5 w-5.5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-[17px] font-bold">{titulo}</h3>
                <p className="mt-1.5 text-sm text-tinta-suave">{texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pt-16">
        <div className="mx-auto grid max-w-298 gap-10 px-5 md:grid-cols-2">
          <div>
            <h2 className="text-[22px] font-extrabold uppercase tracking-wider">Atalhos do teclado</h2>
            <dl className="mt-5 grid gap-2.5">
              {atalhos.map((a) => (
                <div key={a.tecla} className="flex items-center gap-3">
                  <dt>
                    <kbd className="inline-block min-w-24 rounded-lg border-2 border-b-4 border-borda bg-white px-2.5 py-1 text-center font-mono text-sm font-bold">
                      {a.tecla}
                    </kbd>
                  </dt>
                  <dd className="text-[15px] text-tinta-suave">{a.acao}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-lg bg-secundaria/6 p-6">
            <h2 className="text-[22px] font-extrabold uppercase tracking-wider">Encontrou uma barreira?</h2>
            <p className="mt-3 text-tinta-suave">
              Se alguma parte do site estiver difícil de usar com a sua tecnologia assistiva, conte para a gente. Cada
              relato ajuda a melhorar a plataforma.
            </p>
            <Link
              href="/contato"
              className="mt-5 inline-block rounded-md bg-secundaria px-6 py-3 font-bold text-white hover:bg-secundaria/90"
            >
              Relatar um problema
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
