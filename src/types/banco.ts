// Dados que o servidor entrega para as telas. A senha nunca sai do servidor.

export type Papel = "aluno" | "professor" | "admin";

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  /** Só os 11 números */
  cpf?: string;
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

export type MensagemContato = { nome: string; email: string; assunto: string; mensagem: string };

export type CandidaturaProfessor = {
  nome: string;
  email: string;
  area: string;
  experiencia: string;
  proposta: string;
  link: string;
};

/** Tudo o que o usuário logado pode ver. Sem login, as listas vêm vazias. */
export type Banco = {
  usuarios: Usuario[];
  sessao: { usuario_id: string } | null;
  matriculas: Matricula[];
  progresso_aula: ProgressoAula[];
  progresso_atividade: ProgressoAtividade[];
  certificados: Certificado[];
};

export type Resultado<T> = { ok: true; valor: T } | { ok: false; erro: string };
