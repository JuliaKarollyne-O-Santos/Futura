import type { BancoLocal } from "@/lib/banco-local";
import type { CursoCompleto } from "@/types/curso";

export type ProximoPasso = { tipo: "aula" | "atividade"; id: number; titulo: string; href: string };

export type ProgressoCurso = {
  aulasConcluidas: Set<number>;
  totalAulas: number;
  /** Quantas aulas deste curso já foram concluídas */
  aulasFeitas: number;
  /** atividade id -> melhor nota (só as que já tiveram tentativa) */
  melhoresNotas: Map<number, number>;
  atividadesAprovadas: number;
  totalAtividades: number;
  percentual: number;
  concluido: boolean;
  proximo: ProximoPasso | null;
};

export function hrefAula(cursoId: number, aulaId: number) {
  return `/cursos/${cursoId}/aula/${aulaId}`;
}

export function hrefAtividade(cursoId: number, atividadeId: number) {
  return `/cursos/${cursoId}/atividade/${atividadeId}`;
}

// Calcula o andamento do aluno no curso. Também diz qual é o próximo passo
// (a primeira aula não concluída ou atividade não aprovada, na ordem dos módulos).
export function calcularProgresso(
  banco: Pick<BancoLocal, "progresso_aula" | "progresso_atividade">,
  usuarioId: string,
  curso: CursoCompleto
): ProgressoCurso {
  const aulasConcluidas = new Set(
    banco.progresso_aula.filter((p) => p.usuario_id === usuarioId).map((p) => p.aula_id)
  );

  const melhoresNotas = new Map<number, number>();
  for (const t of banco.progresso_atividade) {
    if (t.usuario_id !== usuarioId) continue;
    melhoresNotas.set(t.atividade_id, Math.max(melhoresNotas.get(t.atividade_id) ?? 0, t.nota));
  }

  let totalAulas = 0;
  let concluidasNoCurso = 0;
  let totalAtividades = 0;
  let atividadesAprovadas = 0;
  let proximo: ProximoPasso | null = null;

  for (const modulo of curso.modulos) {
    for (const aula of modulo.aulas) {
      totalAulas++;
      if (aulasConcluidas.has(aula.id)) concluidasNoCurso++;
      else proximo ??= { tipo: "aula", id: aula.id, titulo: aula.titulo, href: hrefAula(curso.id, aula.id) };
    }
    for (const atividade of modulo.atividades) {
      totalAtividades++;
      const nota = melhoresNotas.get(atividade.id);
      if (nota !== undefined && nota >= atividade.nota_minima) atividadesAprovadas++;
      else
        proximo ??= {
          tipo: "atividade",
          id: atividade.id,
          titulo: `${atividade.titulo}: ${modulo.nome}`,
          href: hrefAtividade(curso.id, atividade.id),
        };
    }
  }

  const totalItens = totalAulas + totalAtividades;
  const feitos = concluidasNoCurso + atividadesAprovadas;

  return {
    aulasConcluidas,
    totalAulas,
    aulasFeitas: concluidasNoCurso,
    melhoresNotas,
    atividadesAprovadas,
    totalAtividades,
    percentual: totalItens ? Math.round((feitos / totalItens) * 100) : 0,
    concluido: totalItens > 0 && feitos === totalItens,
    proximo,
  };
}

export function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatarNota(nota: number): string {
  return nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
