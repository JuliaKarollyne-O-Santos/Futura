import { areas } from "@/lib/catalogo";
import { trilhas } from "@/lib/trilhas";

// Links e itens de menu usados pela navbar (computador e celular)

export const linksApoio = [
  { texto: "Validar certificado", href: "/validar-certificado" },
  { texto: "Meus certificados", href: "/aluno/certificados" },
  { texto: "Perguntas frequentes", href: "/#perguntas-frequentes" },
  { texto: "Seja professor", href: "/seja-professor" },
];

export type ItemSubmenu = { texto: string; descricao: string; href: string };

export type ItemMenu = {
  texto: string;
  href: string;
  /** Diz se o item corresponde à página aberta */
  ativoEm: (caminho: string) => boolean;
  submenu?: { itens: ItemSubmenu[]; rodape: { texto: string; href: string } };
};

export const menu: ItemMenu[] = [
  { texto: "Início", href: "/", ativoEm: (c) => c === "/" },
  {
    texto: "Cursos",
    href: "/cursos",
    ativoEm: (c) => c.startsWith("/cursos"),
    submenu: {
      itens: areas.map((a) => ({ texto: a.nome, descricao: a.descricao, href: `/cursos?categoria=${a.valor}` })),
      rodape: { texto: "Ver todos os cursos", href: "/cursos" },
    },
  },
  {
    texto: "Trilhas",
    href: "/trilhas",
    ativoEm: (c) => c.startsWith("/trilhas"),
    submenu: {
      itens: trilhas.map((t) => ({ texto: t.nome, descricao: t.resumo, href: `/trilhas/${t.slug}` })),
      rodape: { texto: "Ver todas as trilhas", href: "/trilhas" },
    },
  },
  { texto: "Como funciona", href: "/#como-funciona", ativoEm: () => false },
  { texto: "Sobre", href: "/#sobre", ativoEm: () => false },
];
