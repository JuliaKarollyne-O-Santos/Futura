// Espelha a tabela CURSO do DER
export interface Curso {
  id: number;
  nome: string;
  descricao: string;
  carga_horaria: number;
}

export type NivelCurso = "Iniciante" | "Intermediário" | "Todos os níveis";

// Categoria define o ícone e a cor do cartão do curso
export type CategoriaCurso =
  | "planilhas"
  | "programacao"
  | "comunicacao"
  | "design"
  | "negocios"
  | "idiomas";

// Área é o filtro do catálogo (menu "Cursos" da navbar e atalhos da busca)
export type AreaCurso = "tecnologia" | "negocios" | "comunicacao" | "design" | "idiomas";

// Curso com os dados extras que o catálogo mostra
export interface CursoResumo extends Curso {
  total_modulos: number;
  nivel: NivelCurso;
  professor: string;
  categoria: CategoriaCurso;
}

// ----- Conteúdo do curso (tabelas MÓDULO, AULA, ATIVIDADE, QUESTÃO e ALTERNATIVA) -----

export interface Alternativa {
  id: number;
  texto: string;
  correta: boolean;
}

export interface Questao {
  id: number;
  enunciado: string;
  tipo: "multipla_escolha";
  alternativas: Alternativa[];
}

export interface Atividade {
  id: number;
  titulo: string;
  /** Nota mínima (de 0 a 10) para a atividade contar como aprovada */
  nota_minima: number;
  questoes: Questao[];
}

export interface Aula {
  id: number;
  titulo: string;
  tipo_midia: "video" | "texto";
  /** Endereço do vídeo (HLS ou MP4). Fica vazio até os vídeos irem para o Supabase Storage. */
  url_video: string | null;
  duracao_min: number;
  texto: string;
}

export interface Modulo {
  id: number;
  nome: string;
  ordem: number;
  aulas: Aula[];
  atividades: Atividade[];
}

// Curso com tudo o que a página do curso, a sala de aula e as atividades precisam
export interface CursoCompleto extends CursoResumo {
  area: AreaCurso;
  publico: string;
  objetivos: string[];
  modulos: Modulo[];
}
