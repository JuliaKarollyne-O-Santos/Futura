// Perguntas da Central de ajuda, separadas por assunto.
// Revise as respostas quando as regras da plataforma estiverem definidas.
export type TopicoAjuda = {
  id: string;
  titulo: string;
  descricao: string;
  perguntas: { pergunta: string; resposta: string }[];
};

export const topicosAjuda: TopicoAjuda[] = [
  {
    id: "conta",
    titulo: "Conta e acesso",
    descricao: "Cadastro, login e dados pessoais",
    perguntas: [
      {
        pergunta: "Como crio minha conta?",
        resposta:
          "Clique em \"Criar conta\" no topo do site, preencha nome completo, e-mail, CPF e senha e aceite os termos. A conta é gratuita e você já entra logado.",
      },
      {
        pergunta: "Esqueci minha senha. E agora?",
        resposta:
          "Na tela de login, clique em \"Esqueci minha senha\", informe o e-mail da conta e digite o código recebido para criar uma senha nova.",
      },
      {
        pergunta: "Posso mudar o nome que aparece no certificado?",
        resposta:
          "O certificado usa o nome informado no cadastro. Se ele estiver errado, envie uma mensagem pelo Fale conosco antes de concluir o curso.",
      },
      {
        pergunta: "Como saio da minha conta?",
        resposta: "Clique no seu nome, no canto superior direito, e escolha \"Sair\".",
      },
    ],
  },
  {
    id: "cursos",
    titulo: "Cursos e aulas",
    descricao: "Matrícula, aulas e progresso",
    perguntas: [
      {
        pergunta: "Os cursos são pagos?",
        resposta: "Não. Todos os cursos do catálogo atual são gratuitos: basta criar a conta e se matricular.",
      },
      {
        pergunta: "Como me matriculo em um curso?",
        resposta:
          "Abra a página do curso e clique em \"Matricular-se agora\". As aulas e atividades são liberadas na hora.",
      },
      {
        pergunta: "Como marco uma aula como concluída?",
        resposta:
          "No fim de cada aula há o botão \"Marcar como concluída\". Ao avançar para a próxima aula pelo botão do rodapé, a aula atual também é marcada.",
      },
      {
        pergunta: "Onde vejo meu progresso?",
        resposta:
          "Em \"Meus cursos\" aparece a porcentagem de cada curso, quantas aulas e atividades faltam e um botão para continuar de onde parou.",
      },
      {
        pergunta: "Posso sair de um curso?",
        resposta:
          "Sim. Em \"Meus cursos\", clique em \"Sair do curso\". Se você se matricular de novo depois, o progresso volta como estava.",
      },
    ],
  },
  {
    id: "atividades",
    titulo: "Atividades e notas",
    descricao: "Questões, correção e tentativas",
    perguntas: [
      {
        pergunta: "Como funcionam as atividades?",
        resposta:
          "Cada módulo termina com uma atividade de múltipla escolha. Ao enviar, a correção é automática e você vê a nota, os acertos e a resposta certa de cada questão.",
      },
      {
        pergunta: "Qual é a nota mínima?",
        resposta: "A nota vai de 0 a 10 e a mínima para aprovação aparece no topo de cada atividade (normalmente 6).",
      },
      {
        pergunta: "Posso refazer uma atividade?",
        resposta: "Pode, quantas vezes quiser. Para o certificado vale a sua melhor nota.",
      },
    ],
  },
  {
    id: "certificados",
    titulo: "Certificados",
    descricao: "Emissão, download e validação",
    perguntas: [
      {
        pergunta: "Quando recebo o certificado?",
        resposta:
          "Assim que você conclui todas as aulas e atinge a nota mínima em todas as atividades do curso. Ele aparece na hora em \"Meus certificados\".",
      },
      {
        pergunta: "Como baixo o certificado em PDF?",
        resposta: "Em \"Meus certificados\", clique em \"Baixar PDF\" no cartão do curso.",
      },
      {
        pergunta: "Como alguém confere se o certificado é verdadeiro?",
        resposta:
          "Cada certificado tem um código de validação (FUT-XXXX-XXXX). Basta digitar o código na página Validar certificado.",
      },
    ],
  },
  {
    id: "tecnico",
    titulo: "Problemas técnicos",
    descricao: "Vídeo, navegador e celular",
    perguntas: [
      {
        pergunta: "O vídeo não carrega. O que faço?",
        resposta:
          "Confira sua conexão, atualize a página e tente outro navegador. Algumas aulas ainda estão sem vídeo publicado; nesse caso, o resumo em texto fica logo abaixo do player.",
      },
      {
        pergunta: "Quais navegadores são compatíveis?",
        resposta: "As versões recentes do Chrome, Edge, Firefox e Safari, no computador ou no celular.",
      },
      {
        pergunta: "Posso aumentar a letra ou mudar o contraste?",
        resposta:
          "Sim. Na página Acessibilidade você aumenta o tamanho do texto, ativa o alto contraste, sublinha os links e desliga as animações.",
      },
    ],
  },
];
