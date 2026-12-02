import { useSyncExternalStore } from "react";
import { buscarCurso } from "@/lib/catalogo";
import { apenasNumeros } from "@/lib/cpf";
import { calcularProgresso } from "@/lib/progresso";

// =====================================================================================
// BANCO LOCAL (TEMPORÁRIO)
// Guarda usuários, sessão, matrículas, progresso e certificados no localStorage do navegador,
// para o site funcionar de ponta a ponta antes do Supabase estar conectado.
//
// Para trocar pelo banco de verdade, reescreva as funções exportadas abaixo (cadastrar, entrar,
// matricular, concluirAula, registrarTentativa…) usando o Supabase. As telas só chamam essas
// funções e o hook useBanco(), então não precisam mudar.
//
// Atenção: por ficar no navegador, os dados não são compartilhados entre computadores e
// as senhas não estão protegidas como estariam num servidor. Use só para testes.
// =====================================================================================

export type Papel = "aluno" | "professor";

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  /** Só os 11 números. Opcional porque contas criadas antes não tinham CPF. */
  cpf?: string;
  senha_hash: string;
  papel: Papel;
  criado_em: string;
};

export type StatusMatricula = "Ativo" | "Concluído" | "Cancelado";

export type Matricula = {
  id: string;
  usuario_id: string;
  curso_id: number;
  data_inicio: string;
  status: StatusMatricula;
};

export type ProgressoAula = { usuario_id: string; aula_id: number; concluida_em: string };

export type ProgressoAtividade = {
  id: string;
  usuario_id: string;
  atividade_id: number;
  nota: number;
  acertos: number;
  total: number;
  /** id da questão -> id da alternativa escolhida */
  respostas: Record<number, number>;
  data: string;
};

export type Certificado = {
  codigo: string;
  usuario_id: string;
  curso_id: number;
  nome_aluno: string;
  nome_curso: string;
  professor: string;
  carga_horaria: number;
  data_inicio: string;
  data_conclusao: string;
};

export type MensagemContato = {
  id: string;
  nome: string;
  email: string;
  assunto: string;
  mensagem: string;
  enviada_em: string;
};

export type CandidaturaProfessor = {
  id: string;
  nome: string;
  email: string;
  area: string;
  experiencia: string;
  proposta: string;
  link: string;
  enviada_em: string;
};

export type Provedor = "google" | "facebook";

export type RecuperacaoSenha = { email: string; codigo: string; expira_em: string };

export type BancoLocal = {
  usuarios: Usuario[];
  sessao: { usuario_id: string } | null;
  matriculas: Matricula[];
  progresso_aula: ProgressoAula[];
  progresso_atividade: ProgressoAtividade[];
  certificados: Certificado[];
  mensagens: MensagemContato[];
  candidaturas: CandidaturaProfessor[];
  recuperacoes: RecuperacaoSenha[];
};

const CHAVE = "futura-banco-v1";
const EVENTO = "futura-banco-mudou";

function bancoVazio(): BancoLocal {
  return {
    usuarios: [],
    sessao: null,
    matriculas: [],
    progresso_aula: [],
    progresso_atividade: [],
    certificados: [],
    mensagens: [],
    candidaturas: [],
    recuperacoes: [],
  };
}

// Guarda o último valor lido para o useSyncExternalStore receber sempre o mesmo objeto
// enquanto nada mudar (senão a tela renderizaria sem parar).
let ultimoTexto: string | null | undefined;
let ultimoBanco: BancoLocal = bancoVazio();

function lerBanco(): BancoLocal {
  const texto = window.localStorage.getItem(CHAVE);
  if (texto !== ultimoTexto) {
    ultimoTexto = texto;
    try {
      ultimoBanco = texto ? { ...bancoVazio(), ...JSON.parse(texto) } : bancoVazio();
    } catch {
      ultimoBanco = bancoVazio();
    }
  }
  return ultimoBanco;
}

function gravar(alterar: (banco: BancoLocal) => void) {
  const copia: BancoLocal = structuredClone(lerBanco());
  alterar(copia);
  window.localStorage.setItem(CHAVE, JSON.stringify(copia));
  window.dispatchEvent(new Event(EVENTO));
}

function assinar(avisar: () => void) {
  window.addEventListener("storage", avisar); // outras abas
  window.addEventListener(EVENTO, avisar); // esta aba
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

/**
 * Lê o banco local e atualiza a tela quando ele muda.
 * Devolve null no servidor e no primeiro render (antes de ler o navegador): mostre um "carregando".
 */
export function useBanco(): BancoLocal | null {
  return useSyncExternalStore<BancoLocal | null>(assinar, lerBanco, () => null);
}

/** Usuário logado (ou null). `carregando` é true enquanto o navegador ainda não foi lido. */
export function useSessao(): { carregando: boolean; usuario: Usuario | null; banco: BancoLocal | null } {
  const banco = useBanco();
  if (!banco) return { carregando: true, usuario: null, banco: null };
  const usuario = banco.sessao ? banco.usuarios.find((u) => u.id === banco.sessao!.usuario_id) ?? null : null;
  return { carregando: false, usuario, banco };
}

function novoId(): string {
  return crypto.randomUUID();
}

function agora(): string {
  return new Date().toISOString();
}

async function gerarHash(senha: string): Promise<string> {
  const dados = new TextEncoder().encode(`futura:${senha}`);
  const hash = await crypto.subtle.digest("SHA-256", dados);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ----- Autenticação -----

export async function cadastrar(dados: { nome: string; email: string; cpf: string; senha: string }): Promise<Usuario> {
  const email = dados.email.trim().toLowerCase();
  const cpf = apenasNumeros(dados.cpf);
  const usuarios = lerBanco().usuarios;
  if (usuarios.some((u) => u.email === email)) {
    throw new Error("Já existe uma conta com este e-mail. Tente entrar ou recupere a senha.");
  }
  if (usuarios.some((u) => u.cpf === cpf)) {
    throw new Error("Este CPF já está cadastrado em outra conta.");
  }
  const usuario: Usuario = {
    id: novoId(),
    nome: dados.nome.trim(),
    email,
    cpf,
    senha_hash: await gerarHash(dados.senha),
    papel: "aluno",
    criado_em: agora(),
  };
  gravar((b) => {
    b.usuarios.push(usuario);
    b.sessao = { usuario_id: usuario.id };
  });
  return usuario;
}

export async function entrar(email: string, senha: string): Promise<Usuario> {
  const usuario = lerBanco().usuarios.find((u) => u.email === email.trim().toLowerCase());
  if (!usuario || usuario.senha_hash !== (await gerarHash(senha))) {
    throw new Error("E-mail ou senha incorretos.");
  }
  gravar((b) => {
    b.sessao = { usuario_id: usuario.id };
  });
  return usuario;
}

/**
 * Login com Google ou Facebook. Depende do Supabase Auth, então ainda não funciona sem o banco.
 * Quando o Supabase estiver conectado, troque o corpo por:
 *   await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: `${location.origin}/aluno` } })
 * (e ative o provedor em Authentication > Providers no painel do Supabase).
 */
export async function entrarComProvedor(provedor: Provedor): Promise<never> {
  const nome = provedor === "google" ? "Google" : "Facebook";
  throw new Error(`O login com ${nome} será liberado quando o banco de dados for conectado. Por enquanto, use e-mail e senha.`);
}

// ----- Recuperação de senha -----
// Sem o banco não há envio de e-mail: o código aparece na tela (modo de teste).
// Com o Supabase, use supabase.auth.resetPasswordForEmail(email) e supabase.auth.updateUser({ password }).

export function solicitarRecuperacao(email: string): string {
  const limpo = email.trim().toLowerCase();
  if (!lerBanco().usuarios.some((u) => u.email === limpo)) {
    throw new Error("Não encontramos uma conta com este e-mail.");
  }
  const codigo = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  gravar((b) => {
    b.recuperacoes = b.recuperacoes.filter((r) => r.email !== limpo);
    b.recuperacoes.push({ email: limpo, codigo, expira_em: new Date(Date.now() + 15 * 60_000).toISOString() });
  });
  return codigo;
}

export async function redefinirSenha(email: string, codigo: string, novaSenha: string): Promise<void> {
  const limpo = email.trim().toLowerCase();
  const pedido = lerBanco().recuperacoes.find((r) => r.email === limpo);
  if (!pedido || pedido.codigo !== codigo.trim()) throw new Error("Código incorreto. Confira e tente de novo.");
  if (new Date(pedido.expira_em) < new Date()) throw new Error("Este código expirou. Peça um novo.");
  const hash = await gerarHash(novaSenha);
  gravar((b) => {
    const usuario = b.usuarios.find((u) => u.email === limpo);
    if (!usuario) return;
    usuario.senha_hash = hash;
    b.recuperacoes = b.recuperacoes.filter((r) => r.email !== limpo);
    b.sessao = { usuario_id: usuario.id };
  });
}

export function sair() {
  gravar((b) => {
    b.sessao = null;
  });
}

function usuarioLogado(b: BancoLocal): Usuario {
  const usuario = b.sessao && b.usuarios.find((u) => u.id === b.sessao!.usuario_id);
  if (!usuario) throw new Error("Entre na sua conta para continuar.");
  return usuario;
}

// ----- Matrícula e progresso -----

export function matricular(cursoId: number) {
  gravar((b) => {
    const usuario = usuarioLogado(b);
    const existente = b.matriculas.find((m) => m.usuario_id === usuario.id && m.curso_id === cursoId);
    if (existente) {
      if (existente.status === "Cancelado") existente.status = "Ativo";
      return;
    }
    b.matriculas.push({
      id: novoId(),
      usuario_id: usuario.id,
      curso_id: cursoId,
      data_inicio: agora(),
      status: "Ativo",
    });
  });
}

export function cancelarMatricula(cursoId: number) {
  gravar((b) => {
    const usuario = usuarioLogado(b);
    const m = b.matriculas.find((x) => x.usuario_id === usuario.id && x.curso_id === cursoId);
    if (m && m.status === "Ativo") m.status = "Cancelado";
  });
}

export function concluirAula(cursoId: number, aulaId: number) {
  gravar((b) => {
    const usuario = usuarioLogado(b);
    const jaConcluida = b.progresso_aula.some((p) => p.usuario_id === usuario.id && p.aula_id === aulaId);
    if (!jaConcluida) b.progresso_aula.push({ usuario_id: usuario.id, aula_id: aulaId, concluida_em: agora() });
    verificarConclusao(b, usuario, cursoId);
  });
}

export function desmarcarAula(aulaId: number) {
  gravar((b) => {
    const usuario = usuarioLogado(b);
    b.progresso_aula = b.progresso_aula.filter((p) => !(p.usuario_id === usuario.id && p.aula_id === aulaId));
  });
}

/** Corrige a atividade, guarda a tentativa e devolve o resultado */
export function registrarTentativa(
  cursoId: number,
  atividadeId: number,
  respostas: Record<number, number>
): ProgressoAtividade {
  const curso = buscarCurso(cursoId);
  const atividade = curso?.modulos.flatMap((m) => m.atividades).find((a) => a.id === atividadeId);
  if (!curso || !atividade) throw new Error("Atividade não encontrada.");

  const acertos = atividade.questoes.filter((q) =>
    q.alternativas.some((a) => a.correta && a.id === respostas[q.id])
  ).length;
  const total = atividade.questoes.length;
  const nota = Math.round((acertos / total) * 100) / 10; // nota de 0 a 10 com uma casa

  let tentativa!: ProgressoAtividade;
  gravar((b) => {
    const usuario = usuarioLogado(b);
    tentativa = {
      id: novoId(),
      usuario_id: usuario.id,
      atividade_id: atividadeId,
      nota,
      acertos,
      total,
      respostas,
      data: agora(),
    };
    b.progresso_atividade.push(tentativa);
    verificarConclusao(b, usuario, cursoId);
  });
  return tentativa;
}

// ----- Certificados -----

function gerarCodigo(): string {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O e 1/I para não confundir
  const bloco = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => letras[n % letras.length]).join("");
  return `FUT-${bloco()}-${bloco()}`;
}

// Regra do certificado: todas as aulas concluídas e nota mínima em todas as atividades.
function verificarConclusao(b: BancoLocal, usuario: Usuario, cursoId: number) {
  const curso = buscarCurso(cursoId);
  if (!curso) return;
  const progresso = calcularProgresso(b, usuario.id, curso);
  if (!progresso.concluido) return;

  const matricula = b.matriculas.find((m) => m.usuario_id === usuario.id && m.curso_id === cursoId);
  if (matricula) matricula.status = "Concluído";

  if (b.certificados.some((c) => c.usuario_id === usuario.id && c.curso_id === cursoId)) return;
  b.certificados.push({
    codigo: gerarCodigo(),
    usuario_id: usuario.id,
    curso_id: cursoId,
    nome_aluno: usuario.nome,
    nome_curso: curso.nome,
    professor: curso.professor,
    carga_horaria: curso.carga_horaria,
    data_inicio: matricula?.data_inicio ?? agora(),
    data_conclusao: agora(),
  });
}

// Certificado fictício para testar a página de validação sem precisar concluir um curso
const certificadosDeExemplo: Certificado[] = [
  {
    codigo: "FUT-DEMO-2026",
    usuario_id: "exemplo",
    curso_id: 1,
    nome_aluno: "Aluno de exemplo",
    nome_curso: "Excel do básico ao intermediário",
    professor: "Professora Ana Lima",
    carga_horaria: 20,
    data_inicio: "2026-03-02T12:00:00.000Z",
    data_conclusao: "2026-04-10T12:00:00.000Z",
  },
];

export function validarCertificado(codigo: string): Certificado | null {
  const limpo = codigo.trim().toUpperCase();
  return (
    [...lerBanco().certificados, ...certificadosDeExemplo].find((c) => c.codigo.toUpperCase() === limpo) ?? null
  );
}

// ----- Comunicação -----

export function enviarMensagem(dados: Omit<MensagemContato, "id" | "enviada_em">) {
  gravar((b) => {
    b.mensagens.push({ ...dados, id: novoId(), enviada_em: agora() });
  });
}

export function enviarCandidatura(dados: Omit<CandidaturaProfessor, "id" | "enviada_em">) {
  gravar((b) => {
    b.candidaturas.push({ ...dados, id: novoId(), enviada_em: agora() });
  });
}
