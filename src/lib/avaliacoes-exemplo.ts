// ATENÇÃO: avaliações FICTÍCIAS, só para montar o layout da tela inicial.
// Antes de publicar o site, troque por avaliações reais de alunos
// (por exemplo, vindas de uma tabela "avaliacao" no banco).
export type Avaliacao = {
  id: number;
  aluno: string;
  curso: string;
  nota: 1 | 2 | 3 | 4 | 5;
  comentario: string;
};

export const avaliacoesExemplo: Avaliacao[] = [
  {
    id: 1,
    aluno: "Aluna de exemplo 1",
    curso: "Excel do básico ao intermediário",
    nota: 5,
    comentario:
      "As aulas são curtas e dá para encaixar no intervalo do trabalho. As atividades no fim de cada módulo me ajudaram a fixar as fórmulas.",
  },
  {
    id: 2,
    aluno: "Aluno de exemplo 2",
    curso: "Python para iniciantes",
    nota: 5,
    comentario:
      "Nunca tinha programado e consegui acompanhar desde a primeira aula. Gostei de ver a nota na hora e poder refazer o que errei.",
  },
  {
    id: 3,
    aluno: "Aluna de exemplo 3",
    curso: "Comunicação e oratória",
    nota: 4,
    comentario:
      "Estudei quase tudo pelo celular, no ônibus. O certificado saiu assim que terminei e já coloquei no currículo.",
  },
];
