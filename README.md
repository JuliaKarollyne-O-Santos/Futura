# Futura

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/img/logo/futura-logo-fundo-escuro.png">
  <img src="public/img/logo/futura-logo.png" alt="Futura, ensino a distância" width="320">
</picture>

Futura é uma plataforma de ensino a distância (EaD) em que o aluno se matricula em cursos, assiste às aulas no próprio ritmo, faz atividades corrigidas automaticamente e recebe um certificado em PDF ao concluir.
A proposta é que os professores criem os cursos e a plataforma funcione sozinha, 24 horas por dia. O painel do professor ainda está no [planejamento](#próximos-passos).

O mascote da plataforma é o **Otto**, um polvo que acompanha o aluno em toda a jornada: dá as boas-vindas, comemora cada aula concluída e entrega o certificado no final.

## Objetivo

Oferecer uma forma simples e acessível de estudar a distância, com conteúdo organizado, acompanhamento do progresso e certificação automática para quem atinge os requisitos do curso.

## Objetivos de Desenvolvimento Sustentável (ODS)

A Futura está alinhada aos seguintes Objetivos de Desenvolvimento Sustentável da ONU:

* **ODS 4 – Educação de Qualidade:** amplia o acesso a cursos com conteúdo estruturado, avaliação e certificação.
* **ODS 8 – Trabalho Decente e Crescimento Econômico:** permite que as pessoas desenvolvam habilidades profissionais no próprio tempo.
* **ODS 10 – Redução das Desigualdades:** o aluno estuda de onde estiver, sem depender de deslocamento ou de horários fixos.

## Como Rodar o Projeto

É preciso ter o **Node.js 24** e um banco de dados no [Neon](https://neon.tech) com as tabelas do [modelo de dados](#modelo-de-dados) já criadas.

1. Abra o terminal na pasta raiz do repositório e instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env.local` na raiz do projeto com o endereço do banco (copie do painel do Neon e use `sslmode=verify-full`):

```env
DATABASE_URL="postgresql://usuario:senha@servidor.neon.tech/neondb?sslmode=verify-full"
```

O `.env.local` guarda a senha do banco e não deve ir para o Git.

3. Prepare o banco. O comando cria as colunas e tabelas de apoio e copia o catálogo de cursos para o Neon:

```bash
npm run banco
```

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse `http://localhost:3000` no seu navegador para visualizar.

## Funcionalidades

### Autenticação e Usuários

* Cadastro com nome, e-mail, CPF e senha
* Login com sessão guardada em cookie protegido; as senhas são gravadas com hash (scrypt)
* Recuperação de senha por código, por enquanto só no ambiente de desenvolvimento

### Catálogo de Cursos

* Página inicial com os cursos em destaque
* Busca, filtros por área e nível e trilhas de estudo
* Página de cada curso com descrição, carga horária, módulos e aulas
* Matrícula gratuita

### Aulas e Atividades

* Aulas em vídeo e em texto
* Botão para marcar a aula como concluída
* Atividades de múltipla escolha ao fim de cada módulo
* Correção automática no servidor, com a nota mostrada na hora

### Progresso e Certificação

* Barra de progresso de cada curso em **Meus cursos**
* Histórico das tentativas nas atividades
* Certificado em PDF quando o aluno conclui todas as aulas e atinge a nota mínima em todas as atividades
* Página pública para validar o certificado pelo código (para testar, use `FUT-DEMO-2026`)

### Outras Páginas

* Central de ajuda, contato e proposta para ser professor
* Opções de acessibilidade (tamanho da fonte, contraste, entre outras)

## Próximos Passos

* Painel do professor para criar cursos, módulos, aulas e atividades
* Upload e entrega dos vídeos
* Envio de e-mail na recuperação de senha
* Login com Google e Facebook
* Pagamentos com aprovação simulada
* Evolução para microsserviços orientados a eventos

## Arquitetura

Hoje a plataforma é uma única aplicação Next.js, organizada em camadas:

| Camada | Responsabilidade | Onde fica |
|---|---|---|
| Apresentação | Páginas e componentes | `src/app` e `src/components` |
| Ações do servidor | Porta de entrada das operações, com validação dos dados | `src/lib/acoes.ts` |
| Regras e acesso aos dados | Sessão, senhas, progresso e certificados | `src/lib/servidor` |
| Persistência | Banco PostgreSQL | Neon |

### Estrutura de Pastas

```
futura-ead/
├── db/                   # Script que prepara o banco (npm run banco)
├── public/               # Imagens e ícones
└── src/
    ├── app/              # Páginas do site
    ├── components/       # Componentes reutilizáveis
    ├── lib/              # Catálogo, ações e funções auxiliares
    │   └── servidor/     # Conexão com o Neon, sessão e consultas
    └── types/            # Tipos TypeScript
```

### Conteúdo dos Cursos

Os cursos exibidos no site vêm de `src/lib/catalogo.ts`. Depois de editar esse arquivo, rode `npm run banco` para copiar as mudanças para o Neon. Alterar os cursos direto no banco não muda o site.

## Modelo de Dados

### Entidades

* **Curso:** nome, descrição e carga horária
* **Módulo:** divide o curso em partes, com nome e ordem
* **Aula:** título, tipo de mídia, URL do vídeo e texto
* **Usuário:** nome, e-mail, CPF, hash da senha e papel (aluno, professor ou administrador)
* **Matrícula:** liga o aluno ao curso, com data de início e status (Ativo, Concluído, Cancelado)
* **Atividade:** bloco de exercícios do módulo, com título e nota mínima
* **Questão:** enunciado e tipo de questão
* **Alternativa:** texto e indicação de alternativa correta
* **Progresso_Aula:** registra as aulas concluídas pelo aluno
* **Progresso_Atividade:** registra a nota obtida e a data de cada tentativa
* **Certificação:** código de validação, data de emissão e dados do aluno e do curso
* **Pagamento:** valor e situação da compra de um curso (ainda não usado pelo site)

O banco também tem tabelas de apoio: `sessao`, `recuperacao_senha`, `mensagem_contato` e `candidatura_professor`.

### Relacionamentos

| Entidade Origem | Entidade Destino | Tipo de Relacionamento | Descrição |
|---|---|---|---|
| Curso | Módulo | 1 : N | Um curso possui vários módulos; um módulo pertence a apenas um curso. |
| Módulo | Aula | 1 : N | Um módulo possui várias aulas; uma aula pertence a apenas um módulo. |
| Módulo | Atividade | 1 : N | Um módulo possui várias atividades; uma atividade pertence a apenas um módulo. |
| Atividade | Questão | 1 : N | Uma atividade possui várias questões; uma questão pertence a apenas uma atividade. |
| Questão | Alternativa | 1 : N | Uma questão possui várias alternativas; uma alternativa pertence a apenas uma questão. |
| Usuário | Matrícula | 1 : N | Um usuário pode ter várias matrículas; uma matrícula pertence a apenas um usuário. |
| Curso | Matrícula | 1 : N | Um curso pode ter várias matrículas; uma matrícula se refere a apenas um curso. |
| Usuário | Curso | N : N | Um aluno pode se matricular em vários cursos e um curso pode ter vários alunos, por meio da Matrícula. |
| Usuário | Progresso_Aula | 1 : N | Um usuário registra o progresso de várias aulas; cada registro pertence a apenas um usuário. |
| Aula | Progresso_Aula | 1 : N | Uma aula pode ser concluída por vários usuários; cada registro se refere a apenas uma aula. |
| Usuário | Progresso_Atividade | 1 : N | Um usuário pode ter várias tentativas em atividades; cada tentativa pertence a apenas um usuário. |
| Atividade | Progresso_Atividade | 1 : N | Uma atividade pode ter tentativas de vários usuários; cada tentativa se refere a apenas uma atividade. |
| Usuário | Certificação | 1 : N | Um usuário pode receber vários certificados; cada certificado pertence a apenas um usuário. |
| Curso | Certificação | 1 : N | Um curso pode gerar vários certificados; cada certificado se refere a apenas um curso. |

## Tecnologias Utilizadas

<p>
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg" alt="Next.js" title="Next.js" width="40" height="40"/>&nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" alt="React" title="React" width="40" height="40"/>&nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" alt="TypeScript" title="TypeScript" width="40" height="40"/>&nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg" alt="Tailwind CSS" title="Tailwind CSS" width="40" height="40"/>&nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" alt="PostgreSQL" title="PostgreSQL" width="40" height="40"/>&nbsp;&nbsp;&nbsp;
  <img src="https://cdn.simpleicons.org/lucide" alt="Lucide" title="Lucide" width="40" height="40"/>
</p>

### Front-end

* **Next.js:** projeto organizado, rotas e melhor desempenho
* **React:** criação de componentes reutilizáveis
* **TypeScript:** desenvolvimento do site evitando erros
* **Tailwind CSS:** interface moderna e responsiva

### Banco de Dados e Backend

* **Neon:** banco de dados PostgreSQL na nuvem
* **Next.js Server Actions:** operações executadas no servidor

### Bibliotecas

* **pg:** conexão com o banco de dados
* **pdf-lib:** geração dos certificados em PDF
* **hls.js:** reprodução de vídeos em HLS
* **Lucide React:** ícones do site

## Público-Alvo

* Alunos que querem estudar a distância
* Professores que querem publicar cursos
* Instituições de ensino

## Principais Módulos

* Login e Cadastro
* Catálogo de Cursos
* Página do Curso
* Meus Cursos
* Player de Aulas
* Atividades
* Certificados

## Equipe

| Integrante | Função | GitHub |
|---|---|---|
| **Julia Santos** | Desenvolvedora Full Stack | [@JuliaKarollyne-O-Santos](https://github.com/JuliaKarollyne-O-Santos) |
| **Ana Clara Pereira** | Desenvolvedora Full Stack | [@AnaClara-S-Pereira](https://github.com/AnaClara-S-Pereira) |

- **Orientador: Wagner Luís dos Santos**

## Projeto Acadêmico

Projeto acadêmico desenvolvido na **Fatec Taubaté (Faculdade de Tecnologia de Taubaté)**, na disciplina de **Técnicas Avançadas de Programação Web e Mobile**, para fins de estudo e avaliação.

O projeto foi desenvolvido para aplicação de:

* Desenvolvimento Web
* Banco de Dados (MER/DER)
* Arquitetura em Camadas
* Interface Responsiva
