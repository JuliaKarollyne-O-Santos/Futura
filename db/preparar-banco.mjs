// Prepara o banco no Neon: cria o que falta e copia o catálogo do site para as tabelas.
// Pode ser rodado de novo sempre que o catálogo (src/lib/catalogo.ts) mudar:
//   npm run banco
import { mkdirSync, writeFileSync } from "node:fs";
import pg from "pg";
import { listarCursos } from "../src/lib/catalogo.ts";

const ESTRUTURA = `
  alter table usuario add column if not exists cpf varchar(11);
  create unique index if not exists usuario_cpf_unico on usuario (cpf);

  alter table progresso_atividade add column if not exists acertos integer;
  alter table progresso_atividade add column if not exists total integer;
  alter table progresso_atividade add column if not exists respostas jsonb;

  alter table certificacao add column if not exists nome_aluno varchar(120);
  alter table certificacao add column if not exists nome_curso varchar(160);
  alter table certificacao add column if not exists professor varchar(140);
  alter table certificacao add column if not exists carga_horaria integer;
  alter table certificacao add column if not exists data_inicio timestamptz;

  create table if not exists sessao (
    token_hash char(64) primary key,
    usuario_id integer not null references usuario(id) on delete cascade,
    expira_em timestamptz not null
  );
  create table if not exists recuperacao_senha (
    usuario_id integer primary key references usuario(id) on delete cascade,
    codigo_hash char(64) not null,
    expira_em timestamptz not null,
    tentativas integer not null default 0
  );
  create table if not exists mensagem_contato (
    id serial primary key,
    nome varchar(120) not null,
    email varchar(160) not null,
    assunto varchar(80) not null,
    mensagem varchar(2000) not null,
    enviada_em timestamptz not null default now()
  );
  create table if not exists candidatura_professor (
    id serial primary key,
    nome varchar(120) not null,
    email varchar(160) not null,
    area varchar(60) not null,
    experiencia text not null,
    proposta text not null,
    link varchar(500),
    enviada_em timestamptz not null default now()
  );
`;

const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });
await cliente.connect();
const q = (sql, valores) => cliente.query(sql, valores).then((r) => r.rows);

try {
  await cliente.query("begin");
  await cliente.query(ESTRUTURA);

  const cursos = listarCursos();
  const idsCursos = cursos.map((c) => c.id);

  // Os módulos de exemplo antigos têm id menor que 100; os do site começam em 101.
  const antigos = await q("select id from modulo where id < 100 and curso_id = any($1)", [idsCursos]);
  if (antigos.length) {
    const copia = {};
    for (const t of ["curso", "modulo", "aula", "atividade", "questao", "alternativa", "matricula", "progresso_aula", "progresso_atividade"]) {
      copia[t] = await q(`select * from ${t}`);
    }
    mkdirSync("db/backup", { recursive: true });
    writeFileSync(`db/backup/antes-${Date.now()}.json`, JSON.stringify(copia, null, 2));
    await q("delete from matricula where curso_id = any($1)", [idsCursos]);
    await q("delete from modulo where id < 100 and curso_id = any($1)", [idsCursos]); // apaga aulas e atividades junto
    console.log(`Conteúdo de exemplo antigo removido (cópia salva em db/backup).`);
  }

  for (const curso of cursos) {
    const nomeProfessor = curso.professor.replace(/^Professora? /, "");
    let [professor] = await q("select id from usuario where nome = $1 and papel = 'professor' limit 1", [nomeProfessor]);
    if (!professor) {
      const email = `${nomeProfessor.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, ".")}@futura.exemplo`;
      // "sem-login" não é um hash válido, então ninguém consegue entrar nesta conta
      [professor] = await q(
        `insert into usuario (nome, email, senha_hash, papel) values ($1, $2, 'sem-login', 'professor')
         on conflict (email) do update set nome = excluded.nome returning id`,
        [nomeProfessor, email]
      );
    }

    await q(
      `insert into curso (id, nome, descricao, carga_horaria, nivel, categoria, professor_id)
       values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (id) do update set nome = excluded.nome, descricao = excluded.descricao,
         carga_horaria = excluded.carga_horaria, nivel = excluded.nivel,
         categoria = excluded.categoria, professor_id = excluded.professor_id`,
      [curso.id, curso.nome, curso.descricao, curso.carga_horaria, curso.nivel, curso.categoria, professor.id]
    );

    for (const modulo of curso.modulos) {
      await q(
        `insert into modulo (id, curso_id, nome, ordem) values ($1,$2,$3,$4)
         on conflict (id) do update set nome = excluded.nome, ordem = excluded.ordem`,
        [modulo.id, curso.id, modulo.nome, modulo.ordem]
      );
      for (const [i, aula] of modulo.aulas.entries()) {
        await q(
          `insert into aula (id, modulo_id, titulo, tipo_midia, url_video, texto, ordem) values ($1,$2,$3,$4,$5,$6,$7)
           on conflict (id) do update set titulo = excluded.titulo, tipo_midia = excluded.tipo_midia,
             url_video = excluded.url_video, texto = excluded.texto, ordem = excluded.ordem`,
          [aula.id, modulo.id, aula.titulo, aula.tipo_midia, aula.url_video, aula.texto, i + 1]
        );
      }
      for (const atividade of modulo.atividades) {
        await q(
          `insert into atividade (id, modulo_id, titulo, nota_minima) values ($1,$2,$3,$4)
           on conflict (id) do update set titulo = excluded.titulo, nota_minima = excluded.nota_minima`,
          [atividade.id, modulo.id, atividade.titulo, atividade.nota_minima]
        );
        for (const [i, questao] of atividade.questoes.entries()) {
          await q(
            `insert into questao (id, atividade_id, enunciado, tipo, ordem) values ($1,$2,$3,$4,$5)
             on conflict (id) do update set enunciado = excluded.enunciado, ordem = excluded.ordem`,
            [questao.id, atividade.id, questao.enunciado, questao.tipo, i + 1]
          );
          for (const alt of questao.alternativas) {
            await q(
              `insert into alternativa (id, questao_id, texto, correta) values ($1,$2,$3,$4)
               on conflict (id) do update set texto = excluded.texto, correta = excluded.correta`,
              [alt.id, questao.id, alt.texto, alt.correta]
            );
          }
        }
      }
    }
  }

  // Ajusta os contadores para novos cadastros manuais não repetirem ids
  for (const t of ["curso", "modulo", "aula", "atividade", "questao", "alternativa"]) {
    await q(`select setval(pg_get_serial_sequence('${t}', 'id'), (select max(id) from ${t}))`);
  }

  await cliente.query("commit");
  const [total] = await q(
    `select (select count(*) from curso) cursos, (select count(*) from modulo) modulos,
            (select count(*) from aula) aulas, (select count(*) from questao) questoes`
  );
  console.log("Banco pronto:", total);
} catch (erro) {
  await cliente.query("rollback");
  throw erro;
} finally {
  await cliente.end();
}
