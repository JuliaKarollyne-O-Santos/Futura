import { useSyncExternalStore } from "react";
import * as acoes from "@/lib/acoes";
import type {
  Banco,
  CandidaturaProfessor,
  Certificado,
  MensagemContato,
  ProgressoAtividade,
  Resultado,
  Usuario,
} from "@/types/banco";

export type * from "@/types/banco";

// Lado do navegador do banco de dados. Os dados ficam no Neon; aqui fica só uma cópia
// na memória do que pertence ao usuário logado, atualizada a cada ação.

export type Provedor = "google" | "facebook";

const VAZIO: Banco = {
  usuarios: [],
  sessao: null,
  matriculas: [],
  progresso_aula: [],
  progresso_atividade: [],
  certificados: [],
};

let atual: Banco | null = null;
let iniciado = false;
const ouvintes = new Set<() => void>();

function definir(banco: Banco) {
  atual = banco;
  ouvintes.forEach((avisar) => avisar());
}

async function recarregar() {
  try {
    const r = await acoes.carregarDados();
    if (r.ok) return definir(r.valor);
  } catch {
    // sem conexão: tratado abaixo
  }
  if (!atual) definir(VAZIO);
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  if (!iniciado) {
    iniciado = true;
    void recarregar();
    window.addEventListener("focus", () => void recarregar()); // login ou saída feitos em outra aba
  }
  return () => {
    ouvintes.delete(avisar);
  };
}

/**
 * Dados do usuário logado; atualiza a tela quando mudam.
 * Devolve null enquanto o servidor não respondeu: mostre um "carregando".
 */
export function useBanco(): Banco | null {
  return useSyncExternalStore<Banco | null>(
    assinar,
    () => atual,
    () => null
  );
}

/** Usuário logado (ou null). `carregando` é true enquanto o servidor não respondeu. */
export function useSessao(): { carregando: boolean; usuario: Usuario | null; banco: Banco | null } {
  const banco = useBanco();
  if (!banco) return { carregando: true, usuario: null, banco: null };
  return { carregando: false, usuario: banco.usuarios[0] ?? null, banco };
}

function abrir<T>(r: Resultado<T>): T {
  if (!r.ok) throw new Error(r.erro);
  return r.valor;
}

async function aplicar(pedido: Promise<Resultado<Banco>>) {
  definir(abrir(await pedido));
}

/** Para botões sem espaço próprio de erro: mostra o aviso na tela */
export function avisarErro(erro: unknown) {
  alert(erro instanceof Error ? erro.message : "Algo deu errado. Tente de novo.");
}

export const cadastrar = (dados: { nome: string; email: string; cpf: string; senha: string }) =>
  aplicar(acoes.acaoCadastrar(dados));

export const entrar = (email: string, senha: string) => aplicar(acoes.acaoEntrar(email, senha));

export const sair = () => aplicar(acoes.acaoSair()).catch(avisarErro);

export async function entrarComProvedor(provedor: Provedor): Promise<never> {
  const nome = provedor === "google" ? "Google" : "Facebook";
  throw new Error(`O login com ${nome} ainda não está disponível. Por enquanto, use e-mail e senha.`);
}

export const solicitarRecuperacao = async (email: string) => abrir(await acoes.acaoSolicitarRecuperacao(email));

export const redefinirSenha = (email: string, codigo: string, novaSenha: string) =>
  aplicar(acoes.acaoRedefinirSenha(email, codigo, novaSenha));

export const matricular = (cursoId: number) => aplicar(acoes.acaoMatricular(cursoId));

export const cancelarMatricula = (cursoId: number) => aplicar(acoes.acaoCancelarMatricula(cursoId));

export const concluirAula = (cursoId: number, aulaId: number) => aplicar(acoes.acaoConcluirAula(cursoId, aulaId));

export const desmarcarAula = (aulaId: number) => aplicar(acoes.acaoDesmarcarAula(aulaId));

export async function registrarTentativa(
  cursoId: number,
  atividadeId: number,
  respostas: Record<number, number>
): Promise<ProgressoAtividade> {
  const { banco, tentativa } = abrir(await acoes.acaoRegistrarTentativa(cursoId, atividadeId, respostas));
  definir(banco);
  return tentativa;
}

// Certificado fictício para testar a página de validação sem precisar concluir um curso
const certificadoDeExemplo: Certificado = {
  codigo: "FUT-DEMO-2026",
  usuario_id: "exemplo",
  curso_id: 1,
  nome_aluno: "Aluno de exemplo",
  nome_curso: "Excel do básico ao intermediário",
  professor: "Professora Ana Lima",
  carga_horaria: 20,
  data_inicio: "2026-03-02T12:00:00.000Z",
  data_conclusao: "2026-04-10T12:00:00.000Z",
};

export async function validarCertificado(codigo: string): Promise<Certificado | null> {
  const limpo = codigo.trim().toUpperCase();
  if (limpo === certificadoDeExemplo.codigo) return certificadoDeExemplo;
  if (limpo.length > 20) return null;
  return abrir(await acoes.acaoValidarCertificado(limpo));
}

export const enviarMensagem = async (dados: MensagemContato) => {
  abrir(await acoes.acaoEnviarMensagem(dados));
};

export const enviarCandidatura = async (dados: CandidaturaProfessor) => {
  abrir(await acoes.acaoEnviarCandidatura(dados));
};
