import type { CursoResumo } from "@/types/curso";
import { buscarCurso, resumoDoCurso } from "@/lib/catalogo";

// Cursos em destaque na tela inicial (ids do catálogo em src/lib/catalogo.ts).
// Quando o banco estiver conectado, troque por uma consulta à tabela "curso".
const idsEmDestaque = [1, 2, 3, 4];

export const cursosExemplo: CursoResumo[] = idsEmDestaque
  .map((id) => buscarCurso(id))
  .filter((c) => c !== undefined)
  .map(resumoDoCurso);
