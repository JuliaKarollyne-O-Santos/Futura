import type {
  AreaCurso,
  Atividade,
  CategoriaCurso,
  CursoCompleto,
  CursoResumo,
  Modulo,
  NivelCurso,
} from "@/types/curso";

// =====================================================================================
// CATÁLOGO DE EXEMPLO
// Enquanto o banco não está conectado, os cursos, módulos, aulas e atividades vêm daqui.
// Quando o Supabase estiver pronto, troque as funções do fim do arquivo (listarCursos,
// buscarCurso etc.) por consultas às tabelas; as telas só usam essas funções.
// =====================================================================================

// Formato curto para escrever o conteúdo. Os ids são gerados em montarCurso().
// Aula: [título, duração em minutos, texto]
type AulaBruta = [titulo: string, minutos: number, texto: string];
// Questão: [enunciado, alternativas]. A PRIMEIRA alternativa é a correta (a ordem é embaralhada depois).
type QuestaoBruta = [enunciado: string, alternativas: string[]];
type ModuloBruto = { nome: string; aulas: AulaBruta[]; questoes: QuestaoBruta[] };

type CursoBruto = {
  id: number;
  nome: string;
  descricao: string;
  carga_horaria: number;
  nivel: NivelCurso;
  professor: string;
  categoria: CategoriaCurso;
  area: AreaCurso;
  publico: string;
  objetivos: string[];
  modulos: ModuloBruto[];
};

const NOTA_MINIMA_PADRAO = 6;

function montarCurso(bruto: CursoBruto): CursoCompleto {
  const modulos: Modulo[] = bruto.modulos.map((m, i) => {
    const moduloId = bruto.id * 100 + i + 1;
    const atividade: Atividade = {
      id: moduloId,
      titulo: `Atividade do módulo ${i + 1}`,
      nota_minima: NOTA_MINIMA_PADRAO,
      questoes: m.questoes.map(([enunciado, alternativas], k) => {
        const questaoId = moduloId * 10 + k + 1;
        // Gira as alternativas para a correta não ficar sempre na primeira posição
        const giro = (k + i + bruto.id) % alternativas.length;
        const ordenadas = alternativas.map((_, n) => {
          const original = (n + giro) % alternativas.length;
          return { texto: alternativas[original], correta: original === 0 };
        });
        return {
          id: questaoId,
          enunciado,
          tipo: "multipla_escolha" as const,
          alternativas: ordenadas.map((a, n) => ({ id: questaoId * 10 + n + 1, ...a })),
        };
      }),
    };

    return {
      id: moduloId,
      nome: m.nome,
      ordem: i + 1,
      aulas: m.aulas.map(([titulo, minutos, texto], j) => ({
        id: moduloId * 10 + j + 1,
        titulo,
        // A primeira aula de cada módulo é em vídeo; as outras são em texto
        tipo_midia: j === 0 ? ("video" as const) : ("texto" as const),
        url_video: null,
        duracao_min: minutos,
        texto,
      })),
      atividades: [atividade],
    };
  });

  return {
    id: bruto.id,
    nome: bruto.nome,
    descricao: bruto.descricao,
    carga_horaria: bruto.carga_horaria,
    nivel: bruto.nivel,
    professor: bruto.professor,
    categoria: bruto.categoria,
    area: bruto.area,
    publico: bruto.publico,
    objetivos: bruto.objetivos,
    total_modulos: modulos.length,
    modulos,
  };
}

const cursosBrutos: CursoBruto[] = [
  {
    id: 1,
    nome: "Excel do básico ao intermediário",
    descricao:
      "Fórmulas, gráficos e tabelas dinâmicas para organizar dados no trabalho e nos estudos.",
    carga_horaria: 20,
    nivel: "Iniciante",
    professor: "Professora Ana Lima",
    categoria: "planilhas",
    area: "tecnologia",
    publico: "Quem nunca usou planilhas ou usa só para digitar listas e quer ganhar tempo no trabalho.",
    objetivos: [
      "Montar planilhas organizadas e fáceis de ler",
      "Usar as fórmulas mais pedidas no mercado",
      "Criar gráficos e tabelas dinâmicas a partir de dados reais",
    ],
    modulos: [
      {
        nome: "Primeiros passos na planilha",
        aulas: [
          ["Conhecendo a tela do Excel", 12, "A planilha é dividida em linhas (números) e colunas (letras). O encontro de uma linha com uma coluna é a célula, e cada célula tem um endereço, como A1 ou C5.\n\nNesta aula você conhece a faixa de opções, a barra de fórmulas e as guias de planilha, que ficam na parte de baixo da tela."],
          ["Digitando e formatando dados", 15, "Digite cada informação em uma célula e use a primeira linha para os títulos das colunas. Para formatar, selecione as células e use a guia Página Inicial: negrito, bordas, cor de preenchimento e formato de número (moeda, porcentagem, data).\n\nDica: congele a primeira linha em Exibir > Congelar painéis para os títulos ficarem sempre visíveis."],
        ],
        questoes: [
          ["Qual é o endereço da célula na coluna B e linha 3?", ["B3", "3B", "C2", "B-3"]],
          ["Para que serve congelar painéis?", ["Manter linhas ou colunas visíveis ao rolar", "Proteger a planilha com senha", "Impedir que fórmulas sejam calculadas", "Deixar a planilha somente leitura"]],
          ["Onde ficam os números que identificam as linhas?", ["Na lateral esquerda da planilha", "No topo, acima das colunas", "Na barra de fórmulas", "Nas guias de planilha"]],
        ],
      },
      {
        nome: "Fórmulas essenciais",
        aulas: [
          ["Soma, média, mínimo e máximo", 18, "Toda fórmula começa com o sinal de igual (=). As funções mais usadas são =SOMA(A1:A10), =MÉDIA(A1:A10), =MÍNIMO(A1:A10) e =MÁXIMO(A1:A10).\n\nO sinal de dois-pontos indica um intervalo: A1:A10 quer dizer da célula A1 até a A10."],
          ["SE e PROCV", 20, "A função SE testa uma condição: =SE(B2>=6;\"Aprovado\";\"Reprovado\"). O PROCV procura um valor na primeira coluna de uma tabela e devolve o valor de outra coluna da mesma linha: =PROCV(código;tabela;coluna;FALSO).\n\nUse FALSO no último argumento para buscar o valor exato."],
        ],
        questoes: [
          ["Com qual sinal toda fórmula do Excel começa?", ["=", "+", "#", "@"]],
          ["O que a fórmula =MÉDIA(A1:A4) calcula?", ["A média dos valores de A1 até A4", "A soma de A1 e A4", "O maior valor entre A1 e A4", "Quantas células estão preenchidas"]],
          ["Para que serve a função SE?", ["Mostrar um resultado diferente conforme uma condição", "Somar apenas números positivos", "Ordenar a tabela", "Procurar um valor em outra planilha"]],
        ],
      },
      {
        nome: "Gráficos e tabelas dinâmicas",
        aulas: [
          ["Criando gráficos", 14, "Selecione os dados com os títulos e vá em Inserir > Gráficos. Use colunas para comparar valores, linhas para mostrar evolução no tempo e pizza só quando houver poucas partes de um todo.\n\nSempre dê um título que explique o que o gráfico mostra."],
          ["Tabela dinâmica na prática", 22, "A tabela dinâmica resume milhares de linhas em poucos cliques. Clique em qualquer célula dos dados e vá em Inserir > Tabela Dinâmica. Arraste os campos para Linhas, Colunas e Valores.\n\nCom ela você responde perguntas como: quanto cada vendedor vendeu por mês?"],
        ],
        questoes: [
          ["Qual gráfico é mais indicado para mostrar a evolução ao longo dos meses?", ["Linhas", "Pizza", "Rosca", "Dispersão sem eixo"]],
          ["O que a tabela dinâmica faz?", ["Resume e agrupa grandes volumes de dados", "Corrige erros de digitação", "Cria fórmulas automaticamente em todas as células", "Converte a planilha em PDF"]],
          ["O que todo gráfico deve ter para ser fácil de entender?", ["Um título que explique o que ele mostra", "Muitas cores diferentes", "Efeito 3D", "Todas as linhas da planilha"]],
        ],
      },
    ],
  },
  {
    id: 2,
    nome: "Python para iniciantes",
    descricao:
      "Lógica de programação, variáveis, repetições e funções, com exercícios no fim de cada módulo.",
    carga_horaria: 40,
    nivel: "Iniciante",
    professor: "Professor Carlos Souza",
    categoria: "programacao",
    area: "tecnologia",
    publico: "Quem nunca programou ou já viu um pouco de lógica e quer aprender uma linguagem de verdade.",
    objetivos: [
      "Escrever e executar programas em Python",
      "Usar variáveis, condições e repetições",
      "Organizar o código em funções reaproveitáveis",
    ],
    modulos: [
      {
        nome: "Primeiros programas",
        aulas: [
          ["Instalando o Python e o primeiro programa", 15, "Baixe o Python em python.org e marque a opção \"Add Python to PATH\" na instalação. Depois, abra o terminal e digite python para entrar no modo interativo.\n\nO primeiro programa de todo mundo: print(\"Olá, mundo!\")."],
          ["Variáveis e tipos de dados", 20, "Uma variável guarda um valor com um nome: idade = 18. Os tipos básicos são int (inteiro), float (decimal), str (texto) e bool (verdadeiro ou falso).\n\nUse input() para ler o que a pessoa digita. Lembre que input() sempre devolve texto: para fazer contas, converta com int() ou float()."],
        ],
        questoes: [
          ["Qual comando mostra um texto na tela em Python?", ["print()", "input()", "echo()", "show()"]],
          ["Qual é o tipo do valor 3.14?", ["float", "int", "str", "bool"]],
          ["O que input() devolve?", ["Sempre um texto (str)", "Sempre um número inteiro", "Um valor booleano", "Nada, só pausa o programa"]],
        ],
      },
      {
        nome: "Condições e repetições",
        aulas: [
          ["if, elif e else", 18, "As condições decidem qual trecho do código roda:\n\nif nota >= 6:\n    print(\"Aprovado\")\nelse:\n    print(\"Reprovado\")\n\nEm Python, a indentação (o recuo com espaços) faz parte da sintaxe."],
          ["Laços for e while", 22, "O for percorre uma sequência: for i in range(5) repete 5 vezes, com i indo de 0 a 4. O while repete enquanto a condição for verdadeira.\n\nCuidado com laços infinitos: no while, garanta que algo muda a cada volta."],
        ],
        questoes: [
          ["Quantas vezes o laço for i in range(5) repete?", ["5", "4", "6", "Infinitas"]],
          ["Em Python, o que define o bloco de código de um if?", ["A indentação", "As chaves { }", "A palavra end", "O ponto e vírgula"]],
          ["Quando o while para de repetir?", ["Quando a condição fica falsa", "Depois de 10 voltas", "Quando encontra um print", "Nunca"]],
        ],
      },
      {
        nome: "Funções e listas",
        aulas: [
          ["Criando funções", 20, "Funções agrupam código com um nome: def saudacao(nome):\n    return \"Olá, \" + nome\n\nO return devolve um valor para quem chamou a função. Funções evitam repetir código."],
          ["Trabalhando com listas", 20, "Listas guardam vários valores: frutas = [\"maçã\", \"banana\"]. O primeiro item está na posição 0. Use append() para adicionar e len() para saber o tamanho.\n\nCom for fruta in frutas você percorre todos os itens."],
        ],
        questoes: [
          ["Qual palavra cria uma função em Python?", ["def", "function", "func", "lambda()"]],
          ["Em qual posição fica o primeiro item de uma lista?", ["0", "1", "-1", "Depende da lista"]],
          ["Qual método adiciona um item no fim de uma lista?", ["append()", "add()", "push()", "insert_end()"]],
        ],
      },
    ],
  },
  {
    id: 3,
    nome: "Comunicação e oratória",
    descricao:
      "Técnicas para apresentar trabalhos, falar em reuniões e organizar suas ideias em público.",
    carga_horaria: 12,
    nivel: "Todos os níveis",
    professor: "Professora Beatriz Rocha",
    categoria: "comunicacao",
    area: "comunicacao",
    publico: "Estudantes e profissionais que ficam nervosos ao falar em público ou querem se expressar melhor.",
    objetivos: [
      "Planejar uma apresentação com começo, meio e fim",
      "Controlar o nervosismo antes e durante a fala",
      "Usar voz, postura e gestos a seu favor",
    ],
    modulos: [
      {
        nome: "Organizando a mensagem",
        aulas: [
          ["Começo, meio e fim", 12, "Toda boa apresentação tem uma abertura que prende a atenção, um desenvolvimento com no máximo três ideias principais e um fechamento que retoma a mensagem.\n\nAntes de montar os slides, escreva em uma frase o que o público precisa lembrar no final."],
          ["Conhecendo o público", 10, "Pergunte-se: quem vai me ouvir, o que já sabe sobre o assunto e o que espera de mim? A mesma mensagem muda de vocabulário para colegas de sala, para a banca ou para um cliente."],
        ],
        questoes: [
          ["Quantas ideias principais são recomendadas no desenvolvimento?", ["No máximo três", "Pelo menos dez", "Apenas uma", "Quantas couberem nos slides"]],
          ["O que fazer antes de montar os slides?", ["Definir em uma frase a mensagem principal", "Escolher as animações", "Decorar o texto inteiro", "Escolher a fonte"]],
          ["Por que conhecer o público é importante?", ["Para adaptar a linguagem e o conteúdo", "Para falar mais rápido", "Para usar mais slides", "Não faz diferença"]],
        ],
      },
      {
        nome: "Voz, corpo e nervosismo",
        aulas: [
          ["Controlando o nervosismo", 12, "Sentir frio na barriga é normal. Respire devagar, contando até quatro para puxar o ar e até seis para soltar. Ensaiar em voz alta, e não só na cabeça, é o que mais reduz a ansiedade."],
          ["Postura, gestos e olhar", 14, "Fique com os pés firmes e o peso distribuído. Use as mãos para reforçar o que fala e evite cruzá-las. Olhe para diferentes partes da plateia, como se conversasse com uma pessoa de cada vez."],
        ],
        questoes: [
          ["Qual prática mais ajuda a reduzir a ansiedade antes de apresentar?", ["Ensaiar em voz alta", "Ler os slides na hora", "Evitar pensar na apresentação", "Falar o mais rápido possível"]],
          ["Como deve ser o olhar durante a apresentação?", ["Distribuído pela plateia", "Fixo nos slides", "Fixo no chão", "Sempre na mesma pessoa"]],
          ["O que fazer com as mãos?", ["Usar para reforçar o que se fala", "Mantê-las cruzadas", "Escondê-las nos bolsos o tempo todo", "Segurar o celular"]],
        ],
      },
    ],
  },
  {
    id: 4,
    nome: "Design gráfico para iniciantes",
    descricao:
      "Cores, tipografia e composição para criar posts, cartazes e apresentações com cara profissional.",
    carga_horaria: 16,
    nivel: "Iniciante",
    professor: "Professor Diego Martins",
    categoria: "design",
    area: "design",
    publico: "Quem precisa criar peças visuais para trabalho, escola ou redes sociais, sem formação em design.",
    objetivos: [
      "Escolher combinações de cores que funcionam",
      "Combinar fontes com hierarquia clara",
      "Organizar elementos com alinhamento e espaço",
    ],
    modulos: [
      {
        nome: "Cores e tipografia",
        aulas: [
          ["Teoria das cores na prática", 14, "Cores complementares ficam em lados opostos do círculo cromático e criam contraste forte. Cores análogas ficam lado a lado e dão harmonia.\n\nUma regra prática: 60% de uma cor principal, 30% de uma secundária e 10% de uma cor de destaque."],
          ["Escolhendo e combinando fontes", 12, "Use no máximo duas famílias de fonte por peça. Diferencie títulos e textos pelo tamanho e pelo peso (negrito). Para textos longos, prefira fontes simples e bem legíveis."],
        ],
        questoes: [
          ["O que diz a regra 60-30-10?", ["Proporção entre cor principal, secundária e de destaque", "Tamanhos de fonte para título, subtítulo e texto", "Margens da página", "Quantidade de imagens por peça"]],
          ["Quantas famílias de fonte é recomendado usar por peça?", ["No máximo duas", "Pelo menos cinco", "Uma por parágrafo", "Não há recomendação"]],
          ["Cores complementares são as que ficam...", ["Em lados opostos do círculo cromático", "Lado a lado no círculo cromático", "Sempre em tons de cinza", "Na mesma família de tons"]],
        ],
      },
      {
        nome: "Composição",
        aulas: [
          ["Alinhamento e proximidade", 14, "Elementos relacionados ficam próximos; elementos diferentes ficam afastados. Alinhe tudo a uma grade invisível: isso faz a peça parecer organizada mesmo quando é simples."],
          ["Hierarquia e espaço em branco", 12, "Hierarquia é a ordem em que os olhos leem a peça. O mais importante deve ser maior, mais forte ou de cor diferente. Espaço vazio não é desperdício: ele dá respiro e destaca o que importa."],
        ],
        questoes: [
          ["Segundo o princípio da proximidade, elementos relacionados devem ficar...", ["Próximos uns dos outros", "Em cantos opostos", "Em páginas separadas", "Sempre na mesma cor"]],
          ["Para que serve o espaço em branco?", ["Dar respiro e destacar o conteúdo importante", "Ocupar lugar quando falta conteúdo", "Nada, deve ser evitado", "Esconder erros"]],
          ["O que define a hierarquia visual?", ["A ordem em que a peça é lida", "A quantidade de cores", "O formato do arquivo", "O tamanho da página"]],
        ],
      },
    ],
  },
  {
    id: 5,
    nome: "Banco de dados com SQL",
    descricao:
      "Tabelas, relacionamentos e consultas SQL para guardar e encontrar informações com rapidez.",
    carga_horaria: 24,
    nivel: "Intermediário",
    professor: "Professora Helena Prado",
    categoria: "programacao",
    area: "tecnologia",
    publico: "Quem já tem noções de lógica de programação e quer aprender a trabalhar com dados.",
    objetivos: [
      "Modelar tabelas e relacionamentos",
      "Escrever consultas com SELECT, WHERE e JOIN",
      "Inserir, alterar e apagar registros com segurança",
    ],
    modulos: [
      {
        nome: "Modelagem de dados",
        aulas: [
          ["Tabelas, linhas e colunas", 15, "Um banco relacional guarda os dados em tabelas. Cada coluna é um campo (nome, e-mail) e cada linha é um registro. A chave primária identifica cada registro de forma única."],
          ["Relacionamentos", 18, "A chave estrangeira liga uma tabela a outra. Ex.: a tabela matrícula tem aluno_id e curso_id. Relacionamentos podem ser 1:1, 1:N ou N:N; o N:N precisa de uma tabela intermediária."],
        ],
        questoes: [
          ["O que identifica cada registro de forma única?", ["Chave primária", "Chave estrangeira", "Índice de texto", "Nome da tabela"]],
          ["Como se resolve um relacionamento N:N?", ["Com uma tabela intermediária", "Com uma coluna a mais", "Juntando as duas tabelas em uma", "Não é possível"]],
          ["O que é uma chave estrangeira?", ["Uma coluna que referencia a chave de outra tabela", "Uma senha do banco", "Um tipo de dado de texto", "Um backup"]],
        ],
      },
      {
        nome: "Consultas SQL",
        aulas: [
          ["SELECT e WHERE", 18, "SELECT nome, email FROM aluno WHERE cidade = 'Recife' ORDER BY nome;\n\nSELECT escolhe as colunas, FROM indica a tabela, WHERE filtra as linhas e ORDER BY ordena o resultado."],
          ["JOIN e funções de agregação", 22, "O JOIN junta tabelas relacionadas: SELECT a.nome, c.nome FROM matricula m JOIN aluno a ON a.id = m.aluno_id JOIN curso c ON c.id = m.curso_id;\n\nCOUNT, SUM e AVG resumem dados, normalmente junto com GROUP BY."],
        ],
        questoes: [
          ["Qual cláusula filtra as linhas de uma consulta?", ["WHERE", "ORDER BY", "FROM", "SELECT"]],
          ["Para que serve o JOIN?", ["Juntar dados de tabelas relacionadas", "Apagar tabelas", "Criar um backup", "Ordenar o resultado"]],
          ["Qual função conta registros?", ["COUNT", "SUM", "AVG", "MAX"]],
        ],
      },
    ],
  },
  {
    id: 6,
    nome: "Currículo e entrevista de emprego",
    descricao:
      "Monte um currículo objetivo, crie um perfil profissional e se prepare para as entrevistas.",
    carga_horaria: 8,
    nivel: "Iniciante",
    professor: "Professora Juliana Freitas",
    categoria: "negocios",
    area: "negocios",
    publico: "Quem está procurando o primeiro emprego, estágio ou quer se recolocar no mercado.",
    objetivos: [
      "Escrever um currículo de uma página",
      "Destacar habilidades mesmo sem experiência",
      "Responder às perguntas mais comuns das entrevistas",
    ],
    modulos: [
      {
        nome: "O currículo",
        aulas: [
          ["O que não pode faltar", 10, "Dados de contato, objetivo, formação, experiências (inclusive trabalhos voluntários e projetos da escola), cursos e habilidades. Uma página é suficiente para quem está começando."],
          ["Sem experiência? Mostre o que sabe fazer", 10, "Cursos livres, projetos, trabalhos em grupo e atividades voluntárias contam. Descreva o que você fez e o resultado: \"organizei a planilha de doações da escola, usada por 3 turmas\"."],
        ],
        questoes: [
          ["Qual o tamanho ideal do currículo para quem está começando?", ["Uma página", "Cinco páginas", "Meia linha", "Quanto maior melhor"]],
          ["Quem não tem experiência formal pode citar...", ["Cursos, projetos e trabalho voluntário", "Nada, deve deixar em branco", "Experiências inventadas", "Apenas o nome da escola"]],
          ["Qual informação é indispensável no currículo?", ["Dados de contato", "Número de documentos pessoais", "Foto de corpo inteiro", "Religião"]],
        ],
      },
      {
        nome: "A entrevista",
        aulas: [
          ["Antes da entrevista", 10, "Pesquise a empresa, releia a vaga e prepare exemplos de situações em que você resolveu um problema. Teste a câmera e a internet se a entrevista for online."],
          ["Perguntas comuns", 12, "\"Fale sobre você\": resuma formação, interesses e por que quer a vaga, em até dois minutos. \"Qual seu ponto fraco?\": cite algo real e o que você faz para melhorar."],
        ],
        questoes: [
          ["O que fazer antes da entrevista?", ["Pesquisar sobre a empresa e a vaga", "Chegar sem saber nada da vaga", "Decorar respostas prontas da internet", "Nada"]],
          ["Como responder \"qual seu ponto fraco\"?", ["Citar algo real e como você trabalha para melhorar", "Dizer que não tem nenhum", "Falar mal do emprego anterior", "Mudar de assunto"]],
          ["Quanto tempo usar para \"fale sobre você\"?", ["Cerca de dois minutos", "Vinte minutos", "Cinco segundos", "Não responder"]],
        ],
      },
    ],
  },
  {
    id: 7,
    nome: "Finanças pessoais e empreendedorismo",
    descricao:
      "Organize o seu dinheiro, saia das dívidas e dê os primeiros passos para tirar uma ideia do papel.",
    carga_horaria: 14,
    nivel: "Todos os níveis",
    professor: "Professor Rafael Nunes",
    categoria: "negocios",
    area: "negocios",
    publico: "Quem quer controlar melhor os gastos ou pensa em abrir o próprio negócio.",
    objetivos: [
      "Montar um orçamento mensal",
      "Criar uma reserva de emergência",
      "Validar uma ideia de negócio com pouco dinheiro",
    ],
    modulos: [
      {
        nome: "Organizando o dinheiro",
        aulas: [
          ["Orçamento mensal", 12, "Anote tudo o que entra e tudo o que sai durante um mês. Separe os gastos em fixos (aluguel, internet) e variáveis (lazer, delivery). Só assim dá para saber onde cortar."],
          ["Reserva de emergência e dívidas", 14, "A reserva de emergência cobre de 3 a 6 meses de gastos e fica em uma aplicação de resgate rápido. Nas dívidas, priorize as de juros mais altos, como cartão de crédito e cheque especial."],
        ],
        questoes: [
          ["Qual dívida deve ser priorizada?", ["A de juros mais altos", "A de menor valor sempre", "A mais recente", "Nenhuma, todas são iguais"]],
          ["Quantos meses de gastos a reserva de emergência deve cobrir?", ["De 3 a 6 meses", "1 semana", "10 anos", "Não é preciso reserva"]],
          ["Qual é um exemplo de gasto fixo?", ["Aluguel", "Cinema", "Lanche no fim de semana", "Presente de aniversário"]],
        ],
      },
      {
        nome: "Primeiros passos para empreender",
        aulas: [
          ["Da ideia ao cliente", 14, "Antes de investir, converse com possíveis clientes: qual problema eles têm e quanto pagariam para resolver? Uma ideia só vira negócio quando alguém está disposto a pagar por ela."],
          ["Preço e custos", 12, "O preço precisa cobrir os custos (material, transporte, taxas, seu tempo) e deixar uma margem de lucro. Compare com a concorrência, mas não venda abaixo do custo."],
        ],
        questoes: [
          ["Qual o primeiro passo antes de investir em uma ideia?", ["Conversar com possíveis clientes", "Alugar uma loja", "Fazer um logotipo caro", "Contratar funcionários"]],
          ["O preço de venda deve...", ["Cobrir os custos e deixar uma margem de lucro", "Ser sempre o menor do mercado", "Ignorar os custos", "Ser igual ao custo"]],
          ["Quando uma ideia vira negócio?", ["Quando alguém está disposto a pagar por ela", "Quando tem um nome bonito", "Quando é registrada", "Quando tem site"]],
        ],
      },
    ],
  },
  {
    id: 8,
    nome: "Inglês para o dia a dia",
    descricao:
      "Vocabulário e frases para se apresentar, pedir informações e se virar em situações do cotidiano.",
    carga_horaria: 30,
    nivel: "Iniciante",
    professor: "Professora Mariana Costa",
    categoria: "idiomas",
    area: "idiomas",
    publico: "Quem tem pouco ou nenhum contato com o inglês e quer começar pelas situações práticas.",
    objetivos: [
      "Se apresentar e falar sobre a sua rotina",
      "Pedir e entender informações simples",
      "Usar o verbo to be e o presente simples",
    ],
    modulos: [
      {
        nome: "Apresentações",
        aulas: [
          ["Hello! Cumprimentos e apresentação", 15, "Hi / Hello (olá), Good morning (bom dia), Nice to meet you (prazer em conhecer). Para se apresentar: My name is Ana. I'm from Brazil. I'm 20 years old."],
          ["O verbo to be", 18, "I am, you are, he/she/it is, we are, they are. Na forma curta: I'm, you're, she's. Negativa: I'm not. Pergunta: Are you a student?"],
        ],
        questoes: [
          ["Como se diz \"prazer em conhecer\"?", ["Nice to meet you", "Good night", "See you later", "Excuse me"]],
          ["Complete: She ___ a teacher.", ["is", "am", "are", "be"]],
          ["Qual é a forma curta de I am?", ["I'm", "Im'", "I'am", "Iam"]],
        ],
      },
      {
        nome: "No dia a dia",
        aulas: [
          ["Rotina no presente simples", 18, "Para falar de hábitos: I wake up at 7. I work from Monday to Friday. Com he/she/it, o verbo ganha -s: She works at a bank."],
          ["Pedindo informações", 15, "Excuse me, where is the bus station? How much is this? Can you help me, please? Respostas comuns: It's on the left / right. Go straight ahead."],
        ],
        questoes: [
          ["Complete: He ___ at a hospital.", ["works", "work", "working", "is work"]],
          ["Como perguntar o preço de algo?", ["How much is this?", "How old is this?", "Where is this?", "What time is this?"]],
          ["\"Go straight ahead\" significa...", ["Siga em frente", "Vire à esquerda", "Volte", "Pare aqui"]],
        ],
      },
    ],
  },
  {
    id: 9,
    nome: "Edição de vídeo para redes sociais",
    descricao:
      "Grave com o celular, corte, legende e exporte vídeos curtos no formato certo de cada rede.",
    carga_horaria: 12,
    nivel: "Iniciante",
    professor: "Professor Diego Martins",
    categoria: "design",
    area: "design",
    publico: "Quem quer produzir vídeos curtos para redes sociais usando só o celular ou o computador.",
    objetivos: [
      "Gravar com boa luz e áudio usando o celular",
      "Cortar, legendar e colocar trilha",
      "Exportar no formato de cada rede social",
    ],
    modulos: [
      {
        nome: "Gravação",
        aulas: [
          ["Luz, enquadramento e áudio", 12, "Grave de frente para uma janela, com a luz batendo no rosto. Limpe a lente do celular. Para o áudio, um microfone de lapela simples já faz muita diferença."],
          ["Formatos e proporções", 10, "Vídeos verticais (9:16) para Reels, TikTok e Shorts; horizontais (16:9) para YouTube; quadrados (1:1) funcionam bem no feed."],
        ],
        questoes: [
          ["Qual proporção é usada em vídeos verticais para Reels e TikTok?", ["9:16", "16:9", "4:3", "21:9"]],
          ["Onde posicionar a fonte de luz principal?", ["De frente para quem grava", "Atrás da pessoa", "Embaixo do queixo", "Não importa"]],
          ["Qual equipamento simples mais melhora o áudio?", ["Microfone de lapela", "Tripé", "Lente grande-angular", "Ring light"]],
        ],
      },
      {
        nome: "Edição e publicação",
        aulas: [
          ["Cortes e ritmo", 14, "Corte pausas longas e repetições. Os primeiros 3 segundos decidem se a pessoa continua assistindo: comece pelo ponto mais interessante."],
          ["Legendas e exportação", 12, "Muita gente assiste sem som, por isso as legendas são essenciais. Exporte em 1080p, 30 quadros por segundo, no formato MP4."],
        ],
        questoes: [
          ["Por que colocar legendas?", ["Muita gente assiste sem som", "Para o vídeo ficar mais pesado", "É obrigatório por lei em todos os vídeos", "Para esconder o rosto"]],
          ["Qual formato de arquivo é o mais indicado para exportar?", ["MP4", "DOCX", "PNG", "TXT"]],
          ["Quantos segundos iniciais decidem se a pessoa continua assistindo?", ["Cerca de 3", "Cerca de 60", "Cerca de 30", "Nenhum"]],
        ],
      },
    ],
  },
  {
    id: 10,
    nome: "Lógica de programação",
    descricao:
      "Aprenda a pensar como um programador: algoritmos, fluxogramas e pseudocódigo, sem precisar instalar nada.",
    carga_horaria: 16,
    nivel: "Iniciante",
    professor: "Professor Carlos Souza",
    categoria: "programacao",
    area: "tecnologia",
    publico: "Quem nunca programou e quer entender a base antes de escolher uma linguagem.",
    objetivos: [
      "Descrever soluções em passos (algoritmos)",
      "Representar decisões e repetições",
      "Ler e escrever pseudocódigo",
    ],
    modulos: [
      {
        nome: "Algoritmos",
        aulas: [
          ["O que é um algoritmo", 10, "Algoritmo é uma sequência finita de passos para resolver um problema, como uma receita de bolo. Os passos precisam ser claros e estar na ordem certa."],
          ["Entrada, processamento e saída", 12, "Quase todo programa recebe dados (entrada), faz algo com eles (processamento) e mostra um resultado (saída). Ex.: ler duas notas, calcular a média e mostrar se o aluno passou."],
        ],
        questoes: [
          ["O que é um algoritmo?", ["Uma sequência de passos para resolver um problema", "Um tipo de computador", "Uma linguagem de programação específica", "Um erro no programa"]],
          ["Em \"calcular a média de duas notas\", o cálculo é a etapa de...", ["Processamento", "Entrada", "Saída", "Instalação"]],
          ["Os passos de um algoritmo precisam ser...", ["Claros e na ordem certa", "Aleatórios", "Infinitos", "Escritos em inglês"]],
        ],
      },
      {
        nome: "Decisões e repetições",
        aulas: [
          ["Estruturas de decisão", 12, "SE a nota for maior ou igual a 6 ENTÃO escreva \"aprovado\" SENÃO escreva \"reprovado\". As decisões permitem que o programa siga caminhos diferentes."],
          ["Estruturas de repetição", 14, "ENQUANTO houver produtos na lista, FAÇA somar o preço. Repetições evitam escrever o mesmo passo várias vezes."],
        ],
        questoes: [
          ["Qual estrutura permite seguir caminhos diferentes?", ["Decisão (SE/SENÃO)", "Repetição", "Entrada", "Comentário"]],
          ["Para que servem as estruturas de repetição?", ["Executar passos várias vezes sem reescrevê-los", "Encerrar o programa", "Guardar senhas", "Desenhar fluxogramas"]],
          ["O que é pseudocódigo?", ["Algoritmo escrito em linguagem próxima do português", "Código com vírus", "Código que não funciona", "Uma linguagem só para celulares"]],
        ],
      },
    ],
  },
  {
    id: 11,
    nome: "Marketing digital e redes sociais",
    descricao:
      "Planeje conteúdo, entenda as métricas e use as redes sociais para divulgar um projeto ou negócio.",
    carga_horaria: 18,
    nivel: "Iniciante",
    professor: "Professora Juliana Freitas",
    categoria: "negocios",
    area: "negocios",
    publico: "Quem quer divulgar o próprio trabalho, um pequeno negócio ou um projeto nas redes.",
    objetivos: [
      "Definir público e objetivo de cada rede",
      "Montar um calendário de conteúdo",
      "Ler as métricas básicas e ajustar a estratégia",
    ],
    modulos: [
      {
        nome: "Planejamento",
        aulas: [
          ["Público e objetivo", 12, "Quem você quer alcançar? O que quer que essa pessoa faça: conhecer, comprar, se inscrever? Cada rede tem um público e um formato que funciona melhor."],
          ["Calendário de conteúdo", 12, "Defina temas fixos por dia da semana e produza com antecedência. Constância importa mais do que volume: é melhor postar 3 vezes por semana sempre do que 10 vezes em uma semana e parar."],
        ],
        questoes: [
          ["O que é mais importante na frequência de postagens?", ["Constância", "Postar o máximo possível em um dia", "Postar só quando der vontade", "Apagar posts antigos"]],
          ["Qual a primeira pergunta do planejamento?", ["Quem é o público que quero alcançar", "Qual filtro usar", "Qual a cor do logotipo", "Quantos seguidores comprar"]],
          ["Para que serve o calendário de conteúdo?", ["Organizar e produzir os posts com antecedência", "Marcar feriados", "Agendar reuniões", "Calcular impostos"]],
        ],
      },
      {
        nome: "Métricas",
        aulas: [
          ["Alcance, engajamento e conversão", 14, "Alcance: quantas pessoas viram. Engajamento: quantas interagiram (curtidas, comentários, salvamentos). Conversão: quantas fizeram o que você queria, como comprar ou se inscrever."],
          ["Ajustando a estratégia", 12, "Veja quais posts tiveram mais salvamentos e compartilhamentos e produza mais conteúdos parecidos. Teste horários e formatos diferentes por algumas semanas antes de tirar conclusões."],
        ],
        questoes: [
          ["O que mede o alcance?", ["Quantas pessoas viram o conteúdo", "Quantas pessoas compraram", "Quantos posts foram publicados", "Quanto foi gasto"]],
          ["Conversão é quando a pessoa...", ["Faz a ação que você queria, como comprar", "Apenas vê o post", "Deixa de seguir", "Bloqueia o perfil"]],
          ["Como ajustar a estratégia?", ["Produzir mais do que teve bom resultado e testar mudanças", "Mudar tudo todo dia", "Parar de postar", "Copiar outro perfil"]],
        ],
      },
    ],
  },
  {
    id: 12,
    nome: "Espanhol básico",
    descricao:
      "Primeiras conversas em espanhol, com atenção às palavras parecidas com o português que mudam de sentido.",
    carga_horaria: 24,
    nivel: "Iniciante",
    professor: "Professor Tomás Ribeiro",
    categoria: "idiomas",
    area: "idiomas",
    publico: "Quem quer viajar, trabalhar ou estudar com falantes de espanhol e está começando do zero.",
    objetivos: [
      "Cumprimentar e se apresentar",
      "Evitar os falsos amigos mais comuns",
      "Falar sobre a rotina no presente",
    ],
    modulos: [
      {
        nome: "Primeiras palavras",
        aulas: [
          ["¡Hola! Saludos", 14, "Hola (olá), Buenos días (bom dia), ¿Cómo estás? (como você está?), Me llamo Pedro (eu me chamo Pedro). Em espanhol, perguntas e exclamações começam com o sinal invertido: ¿ e ¡."],
          ["Falsos amigos", 14, "Algumas palavras parecem português mas significam outra coisa: exquisito (delicioso), embarazada (grávida), oficina (escritório), largo (comprido)."],
        ],
        questoes: [
          ["Em espanhol, \"oficina\" significa...", ["Escritório", "Oficina mecânica", "Cozinha", "Escola"]],
          ["Como se diz \"eu me chamo\"?", ["Me llamo", "Yo llamo", "Mi nombre llamo", "Me nombre"]],
          ["Como começa uma pergunta escrita em espanhol?", ["Com o sinal ¿", "Com o sinal !", "Com aspas", "Com dois-pontos"]],
        ],
      },
      {
        nome: "Rotina",
        aulas: [
          ["Verbos no presente", 16, "Hablar: yo hablo, tú hablas, él/ella habla, nosotros hablamos, ellos hablan. Comer: yo como, tú comes, él come."],
          ["Horas e dias da semana", 12, "¿Qué hora es? Son las tres. Es la una. Dias: lunes, martes, miércoles, jueves, viernes, sábado, domingo."],
        ],
        questoes: [
          ["Complete: Yo ___ español.", ["hablo", "hablas", "habla", "hablan"]],
          ["Qual dia vem depois de \"lunes\"?", ["martes", "jueves", "domingo", "viernes"]],
          ["Como perguntar as horas?", ["¿Qué hora es?", "¿Cuánto cuesta?", "¿Dónde estás?", "¿Cómo te llamas?"]],
        ],
      },
    ],
  },
];

const cursos: CursoCompleto[] = cursosBrutos.map(montarCurso);

// ----- Funções usadas pelas telas (troque por consultas ao banco depois) -----

export function listarCursos(): CursoCompleto[] {
  return cursos;
}

export function buscarCurso(id: number | string): CursoCompleto | undefined {
  return cursos.find((c) => c.id === Number(id));
}

export function resumoDoCurso(curso: CursoCompleto): CursoResumo {
  const { id, nome, descricao, carga_horaria, total_modulos, nivel, professor, categoria } = curso;
  return { id, nome, descricao, carga_horaria, total_modulos, nivel, professor, categoria };
}

export const areas: { valor: AreaCurso; nome: string; descricao: string }[] = [
  { valor: "tecnologia", nome: "Tecnologia", descricao: "Programação, planilhas e informática" },
  { valor: "negocios", nome: "Negócios", descricao: "Gestão, finanças e empreendedorismo" },
  { valor: "comunicacao", nome: "Comunicação", descricao: "Oratória, escrita e apresentações" },
  { valor: "design", nome: "Design", descricao: "Design gráfico, cores e tipografia" },
  { valor: "idiomas", nome: "Idiomas", descricao: "Inglês e espanhol para o dia a dia" },
];

/** Tira acentos e deixa minúsculo: "Negócios" vira "negocios" */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Aceita "Tecnologia", "tecnologia", "Negócios" etc. e devolve a área, se existir */
export function areaPeloNome(texto: string | null | undefined): AreaCurso | null {
  if (!texto) return null;
  const valor = normalizar(texto);
  return areas.find((a) => a.valor === valor)?.valor ?? null;
}

export function filtrarCursos(filtros: {
  busca?: string | null;
  area?: AreaCurso | null;
  nivel?: NivelCurso | null;
}): CursoCompleto[] {
  const termo = filtros.busca ? normalizar(filtros.busca) : "";
  return cursos.filter((c) => {
    if (filtros.area && c.area !== filtros.area) return false;
    if (filtros.nivel && c.nivel !== filtros.nivel) return false;
    if (termo) {
      const texto = normalizar(`${c.nome} ${c.descricao} ${c.professor}`);
      return termo.split(/\s+/).every((parte) => texto.includes(parte));
    }
    return true;
  });
}

export function todasAsAulas(curso: CursoCompleto) {
  return curso.modulos.flatMap((m) => m.aulas.map((aula) => ({ aula, modulo: m })));
}

export function todasAsAtividades(curso: CursoCompleto) {
  return curso.modulos.flatMap((m) => m.atividades.map((atividade) => ({ atividade, modulo: m })));
}

export function duracaoTotal(curso: CursoCompleto): number {
  return todasAsAulas(curso).reduce((soma, { aula }) => soma + aula.duracao_min, 0);
}
