// Trilhas de aprendizagem: sequências de cursos sobre um mesmo objetivo.
// Usadas no menu "Trilhas" da navbar, na seção de trilhas da tela inicial e nas páginas /trilhas.
export type Trilha = {
  slug: string;
  nome: string;
  resumo: string;
  descricao: string;
  temas: string[];
  /** Ids dos cursos (src/lib/catalogo.ts), na ordem em que devem ser feitos */
  cursos: number[];
};

export const trilhas: Trilha[] = [
  {
    slug: "primeiro-emprego",
    nome: "Primeiro emprego",
    resumo: "Excel, comunicação e postura profissional",
    descricao: "Para quem está se preparando para entrar no mercado de trabalho.",
    temas: ["Excel", "Comunicação", "Currículo e entrevista"],
    cursos: [1, 3, 6],
  },
  {
    slug: "programacao",
    nome: "Começando na programação",
    resumo: "Lógica, Python e banco de dados",
    descricao: "Os primeiros passos para quem nunca programou e quer começar do zero.",
    temas: ["Lógica", "Python", "Banco de dados"],
    cursos: [10, 2, 5],
  },
  {
    slug: "criacao-de-conteudo",
    nome: "Criação de conteúdo",
    resumo: "Design, edição e redes sociais",
    descricao: "Para criar posts, vídeos e apresentações com cara profissional.",
    temas: ["Design gráfico", "Edição de vídeo", "Redes sociais"],
    cursos: [4, 9, 11],
  },
];

export function buscarTrilha(slug: string): Trilha | undefined {
  return trilhas.find((t) => t.slug === slug);
}
