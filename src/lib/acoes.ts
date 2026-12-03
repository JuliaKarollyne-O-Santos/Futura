"use server";

// Funções que as telas chamam e que rodam no servidor. Qualquer pessoa consegue chamá-las
// diretamente, por isso cada uma confere os dados recebidos e quem está logado.

import { randomInt } from "node:crypto";
import { buscarCurso } from "@/lib/catalogo";
import { apenasNumeros, cpfValido } from "@/lib/cpf";
import { buscarCertificado, montarBanco, verificarConclusao } from "@/lib/servidor/dados";
import { consultar } from "@/lib/servidor/db";
import { abrirSessao, conferirSenha, fecharSessao, gerarHash, idDaSessao, sha256 } from "@/lib/servidor/seguranca";
import type {
  Banco,
  CandidaturaProfessor,
  Certificado,
  MensagemContato,
  ProgressoAtividade,
  Resultado,
} from "@/types/banco";

class ErroDoUsuario extends Error {}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function responder<T>(tarefa: () => Promise<T>): Promise<Resultado<T>> {
  try {
    return { ok: true, valor: await tarefa() };
  } catch (erro) {
    if (erro instanceof ErroDoUsuario) return { ok: false, erro: erro.message };
    console.error(erro);
    return { ok: false, erro: "Não foi possível falar com o banco de dados. Tente de novo em instantes." };
  }
}

function texto(valor: unknown, maximo: number, minimo = 1): string {
  const limpo = typeof valor === "string" ? valor.trim() : "";
  if (limpo.length < minimo || limpo.length > maximo) throw new ErroDoUsuario("Confira os campos preenchidos.");
  return limpo;
}

function email(valor: unknown): string {
  const limpo = texto(valor, 160).toLowerCase();
  if (!EMAIL_VALIDO.test(limpo)) throw new ErroDoUsuario("Digite um e-mail válido.");
  return limpo;
}

function senha(valor: unknown): string {
  if (typeof valor !== "string" || valor.length < 6 || valor.length > 200) {
    throw new ErroDoUsuario("A senha precisa ter pelo menos 6 caracteres.");
  }
  return valor;
}

async function exigirUsuario(): Promise<number> {
  const id = await idDaSessao();
  if (id === null) throw new ErroDoUsuario("Entre na sua conta para continuar.");
  return id;
}

function exigirCurso(cursoId: number) {
  const curso = buscarCurso(cursoId);
  if (!curso) throw new ErroDoUsuario("Curso não encontrado.");
  return curso;
}

async function exigirMatricula(usuarioId: number, cursoId: number) {
  const [m] = await consultar(
    "select 1 from matricula where usuario_id = $1 and curso_id = $2 and status <> 'cancelado'",
    [usuarioId, cursoId]
  );
  if (!m) throw new ErroDoUsuario("Matricule-se no curso para continuar.");
}

export async function carregarDados(): Promise<Resultado<Banco>> {
  return responder(async () => montarBanco(await idDaSessao()));
}

// ----- Autenticação -----

export async function acaoCadastrar(dados: {
  nome: string;
  email: string;
  cpf: string;
  senha: string;
}): Promise<Resultado<Banco>> {
  return responder(async () => {
    const nome = texto(dados?.nome, 120, 3);
    const endereco = email(dados?.email);
    const cpf = apenasNumeros(texto(dados?.cpf, 20));
    if (!cpfValido(cpf)) throw new ErroDoUsuario("Digite um CPF válido.");
    const hash = await gerarHash(senha(dados?.senha));
    try {
      const [novo] = await consultar<{ id: number }>(
        "insert into usuario (nome, email, cpf, senha_hash) values ($1,$2,$3,$4) returning id",
        [nome, endereco, cpf, hash]
      );
      await abrirSessao(novo.id);
      return montarBanco(novo.id);
    } catch (erro) {
      const { code, constraint } = erro as { code?: string; constraint?: string };
      if (code !== "23505") throw erro;
      throw new ErroDoUsuario(
        constraint === "usuario_cpf_unico"
          ? "Este CPF já está cadastrado em outra conta."
          : "Já existe uma conta com este e-mail. Tente entrar ou recupere a senha."
      );
    }
  });
}

export async function acaoEntrar(endereco: string, segredo: string): Promise<Resultado<Banco>> {
  return responder(async () => {
    const [u] = await consultar<{ id: number; senha_hash: string }>(
      "select id, senha_hash from usuario where lower(email) = $1",
      [email(endereco)]
    );
    if (!u || typeof segredo !== "string" || !(await conferirSenha(segredo, u.senha_hash))) {
      throw new ErroDoUsuario("E-mail ou senha incorretos.");
    }
    await abrirSessao(u.id);
    return montarBanco(u.id);
  });
}

/**
 * Login com Google. O navegador recebe do Google um token de acesso e o manda para cá;
 * o servidor pergunta ao próprio Google de quem é o token antes de abrir a sessão.
 * Depois entra na conta do e-mail ou cria uma (ver entrarPorEmailConfirmado).
 */
export async function acaoEntrarComGoogle(token: string): Promise<Resultado<Banco>> {
  return responder(async () => {
    const idCliente = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!idCliente) throw new ErroDoUsuario("O login com Google ainda não foi configurado.");
    const acesso = texto(token, 4096);
    const invalido = new ErroDoUsuario("Não foi possível confirmar sua conta Google. Tente de novo.");

    // O token precisa ter sido emitido para o Futura, e não para outro site
    const respostaToken = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(acesso)}`,
      { cache: "no-store" }
    );
    if (!respostaToken.ok) throw invalido;
    const infoToken = (await respostaToken.json()) as { aud?: string };
    if (infoToken.aud !== idCliente) throw invalido;

    const respostaPerfil = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${acesso}` },
      cache: "no-store",
    });
    if (!respostaPerfil.ok) throw invalido;
    const perfil = (await respostaPerfil.json()) as { email?: string; email_verified?: boolean; name?: string };
    if (!perfil.email || perfil.email_verified !== true) {
      throw new ErroDoUsuario("Sua conta Google não tem um e-mail confirmado.");
    }

    return entrarPorEmailConfirmado(perfil.email, perfil.name);
  });
}

/**
 * Para logins em que o Google já confirmou o e-mail: entra na conta com esse e-mail ou,
 * se não existir, cria uma conta sem senha (a pessoa pode criar uma depois em
 * "Esqueci minha senha").
 */
async function entrarPorEmailConfirmado(enderecoBruto: string, nomeBruto?: string): Promise<Banco> {
  const endereco = email(enderecoBruto);
  const nome = (nomeBruto?.trim() || endereco.split("@")[0]).slice(0, 120);
  let [u] = await consultar<{ id: number }>("select id from usuario where lower(email) = $1", [endereco]);
  if (!u) {
    // "sem-login" não é um hash válido, então ninguém entra nesta conta com senha até criar uma
    [u] = await consultar<{ id: number }>(
      `insert into usuario (nome, email, senha_hash) values ($1, $2, 'sem-login')
       on conflict (email) do update set email = excluded.email returning id`,
      [nome, endereco]
    );
  }
  await abrirSessao(u.id);
  return montarBanco(u.id);
}

export async function acaoSair(): Promise<Resultado<Banco>> {
  return responder(async () => {
    await fecharSessao();
    return montarBanco(null);
  });
}

// ----- Recuperação de senha -----
// Ainda não há envio de e-mail. O código só aparece na tela rodando no seu computador
// (npm run dev); no site publicado isso permitiria que qualquer um trocasse a senha dos outros.

export async function acaoSolicitarRecuperacao(endereco: string): Promise<Resultado<string>> {
  return responder(async () => {
    if (process.env.NODE_ENV !== "development") {
      throw new ErroDoUsuario("A recuperação de senha ainda não está disponível. Fale com a gente pela página de contato.");
    }
    const [u] = await consultar<{ id: number }>("select id from usuario where lower(email) = $1", [email(endereco)]);
    if (!u) throw new ErroDoUsuario("Não encontramos uma conta com este e-mail.");
    const codigo = String(randomInt(100000, 1000000));
    await consultar(
      `insert into recuperacao_senha (usuario_id, codigo_hash, expira_em) values ($1, $2, now() + interval '15 minutes')
       on conflict (usuario_id) do update set codigo_hash = excluded.codigo_hash, expira_em = excluded.expira_em, tentativas = 0`,
      [u.id, sha256(codigo)]
    );
    return codigo;
  });
}

export async function acaoRedefinirSenha(endereco: string, codigo: string, nova: string): Promise<Resultado<Banco>> {
  return responder(async () => {
    const segredo = senha(nova);
    // Conta a tentativa antes de conferir, para o código não poder ser adivinhado
    const [pedido] = await consultar<{ usuario_id: number; codigo_hash: string; expirado: boolean; tentativas: number }>(
      `update recuperacao_senha r set tentativas = r.tentativas + 1
         from usuario u where u.id = r.usuario_id and lower(u.email) = $1
       returning r.usuario_id, r.codigo_hash, r.expira_em < now() as expirado, r.tentativas`,
      [email(endereco)]
    );
    if (!pedido) throw new ErroDoUsuario("Código incorreto. Confira e tente de novo.");
    if (pedido.expirado || pedido.tentativas > 5) throw new ErroDoUsuario("Este código expirou. Peça um novo.");
    if (pedido.codigo_hash !== sha256(texto(codigo, 6))) {
      throw new ErroDoUsuario("Código incorreto. Confira e tente de novo.");
    }
    await consultar("update usuario set senha_hash = $2 where id = $1", [pedido.usuario_id, await gerarHash(segredo)]);
    await consultar("delete from recuperacao_senha where usuario_id = $1", [pedido.usuario_id]);
    await consultar("delete from sessao where usuario_id = $1", [pedido.usuario_id]);
    await abrirSessao(pedido.usuario_id);
    return montarBanco(pedido.usuario_id);
  });
}

// ----- Matrícula e progresso -----

export async function acaoMatricular(cursoId: number): Promise<Resultado<Banco>> {
  return responder(async () => {
    const usuario = await exigirUsuario();
    const curso = exigirCurso(cursoId);
    await consultar(
      `insert into matricula (usuario_id, curso_id, data_inicio)
       values ($1, $2, (now() at time zone 'America/Sao_Paulo')::date)
       on conflict (usuario_id, curso_id) do update set status = 'ativo' where matricula.status = 'cancelado'`,
      [usuario, curso.id]
    );
    return montarBanco(usuario);
  });
}

export async function acaoCancelarMatricula(cursoId: number): Promise<Resultado<Banco>> {
  return responder(async () => {
    const usuario = await exigirUsuario();
    await consultar(
      "update matricula set status = 'cancelado' where usuario_id = $1 and curso_id = $2 and status = 'ativo'",
      [usuario, exigirCurso(cursoId).id]
    );
    return montarBanco(usuario);
  });
}

export async function acaoConcluirAula(cursoId: number, aulaId: number): Promise<Resultado<Banco>> {
  return responder(async () => {
    const usuario = await exigirUsuario();
    const curso = exigirCurso(cursoId);
    if (!curso.modulos.some((m) => m.aulas.some((a) => a.id === aulaId))) {
      throw new ErroDoUsuario("Aula não encontrada.");
    }
    await exigirMatricula(usuario, curso.id);
    await consultar(
      "insert into progresso_aula (usuario_id, aula_id) values ($1,$2) on conflict (usuario_id, aula_id) do nothing",
      [usuario, aulaId]
    );
    await verificarConclusao(usuario, curso.id);
    return montarBanco(usuario);
  });
}

export async function acaoDesmarcarAula(aulaId: number): Promise<Resultado<Banco>> {
  return responder(async () => {
    const usuario = await exigirUsuario();
    if (!Number.isInteger(aulaId)) throw new ErroDoUsuario("Aula não encontrada.");
    await consultar("delete from progresso_aula where usuario_id = $1 and aula_id = $2", [usuario, aulaId]);
    return montarBanco(usuario);
  });
}

/** Corrige a atividade no servidor, guarda a tentativa e devolve o resultado */
export async function acaoRegistrarTentativa(
  cursoId: number,
  atividadeId: number,
  respostas: Record<number, number>
): Promise<Resultado<{ banco: Banco; tentativa: ProgressoAtividade }>> {
  return responder(async () => {
    const usuario = await exigirUsuario();
    const curso = exigirCurso(cursoId);
    const atividade = curso.modulos.flatMap((m) => m.atividades).find((a) => a.id === atividadeId);
    if (!atividade) throw new ErroDoUsuario("Atividade não encontrada.");
    await exigirMatricula(usuario, curso.id);

    const escolhas: Record<number, number> = {};
    for (const q of atividade.questoes) {
      const id = respostas?.[q.id];
      if (q.alternativas.some((a) => a.id === id)) escolhas[q.id] = id;
    }
    const acertos = atividade.questoes.filter((q) =>
      q.alternativas.some((a) => a.correta && a.id === escolhas[q.id])
    ).length;
    const total = atividade.questoes.length;
    const nota = Math.round((acertos / total) * 100) / 10; // nota de 0 a 10 com uma casa

    const [nova] = await consultar<{ id: number; data_tentativa: Date }>(
      `insert into progresso_atividade (usuario_id, atividade_id, nota, acertos, total, respostas)
       values ($1,$2,$3,$4,$5,$6) returning id, data_tentativa`,
      [usuario, atividade.id, nota, acertos, total, JSON.stringify(escolhas)]
    );
    await verificarConclusao(usuario, curso.id);

    return {
      banco: await montarBanco(usuario),
      tentativa: {
        id: String(nova.id),
        usuario_id: String(usuario),
        atividade_id: atividade.id,
        nota,
        acertos,
        total,
        respostas: escolhas,
        data: nova.data_tentativa.toISOString(),
      },
    };
  });
}

// ----- Certificados -----

export async function acaoValidarCertificado(codigo: string): Promise<Resultado<Certificado | null>> {
  return responder(async () => buscarCertificado(texto(codigo, 20).toUpperCase()));
}

// ----- Comunicação -----

export async function acaoEnviarMensagem(dados: MensagemContato): Promise<Resultado<null>> {
  return responder(async () => {
    await consultar("insert into mensagem_contato (nome, email, assunto, mensagem) values ($1,$2,$3,$4)", [
      texto(dados?.nome, 120, 2),
      email(dados?.email),
      texto(dados?.assunto, 80),
      texto(dados?.mensagem, 2000, 10),
    ]);
    return null;
  });
}

export async function acaoEnviarCandidatura(dados: CandidaturaProfessor): Promise<Resultado<null>> {
  return responder(async () => {
    const link = typeof dados?.link === "string" && dados.link.trim() ? texto(dados.link, 500) : null;
    if (link && !/^https?:\/\/\S+\.\S+/.test(link)) {
      throw new ErroDoUsuario("O link precisa começar com http:// ou https://");
    }
    await consultar(
      "insert into candidatura_professor (nome, email, area, experiencia, proposta, link) values ($1,$2,$3,$4,$5,$6)",
      [
        texto(dados?.nome, 120, 3),
        email(dados?.email),
        texto(dados?.area, 60),
        texto(dados?.experiencia, 5000, 20),
        texto(dados?.proposta, 5000, 20),
        link,
      ]
    );
    return null;
  });
}
