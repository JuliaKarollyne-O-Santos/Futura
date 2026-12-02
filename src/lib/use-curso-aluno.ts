import { useSessao } from "@/lib/banco-local";
import { calcularProgresso } from "@/lib/progresso";
import type { CursoCompleto } from "@/types/curso";

/** Situação do aluno logado em um curso: matrícula, progresso e certificado */
export function useCursoAluno(curso: CursoCompleto) {
  const { carregando, usuario, banco } = useSessao();
  if (!banco || !usuario) {
    return { carregando, usuario, matricula: null, progresso: null, certificado: null, tentativas: [] };
  }

  const matricula =
    banco.matriculas.find((m) => m.usuario_id === usuario.id && m.curso_id === curso.id && m.status !== "Cancelado") ??
    null;
  const certificado = banco.certificados.find((c) => c.usuario_id === usuario.id && c.curso_id === curso.id) ?? null;
  const progresso = calcularProgresso(banco, usuario.id, curso);
  const tentativas = banco.progresso_atividade.filter((t) => t.usuario_id === usuario.id);

  return { carregando, usuario, matricula, progresso, certificado, tentativas };
}
