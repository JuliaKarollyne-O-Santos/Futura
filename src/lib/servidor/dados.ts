import { randomInt } from "node:crypto";
import { buscarCurso } from "@/lib/catalogo";
import { calcularProgresso } from "@/lib/progresso";
import { consultar } from "@/lib/servidor/db";
import type { Banco, Certificado, Matricula, ProgressoAtividade, StatusMatricula, Usuario } from "@/types/banco";

const STATUS: Record<string, StatusMatricula> = { ativo: "Ativo", concluido: "Concluído", cancelado: "Cancelado" };

type LinhaCertificado = Omit<Certificado, "usuario_id" | "data_inicio" | "data_conclusao"> & {
  usuario_id: number;
  data_inicio: Date;
  data_conclusao: Date;
};

const COLUNAS_CERTIFICADO = `codigo, usuario_id, curso_id, nome_aluno, nome_curso, professor, carga_horaria,
  data_inicio, data_emissao as data_conclusao`;

function certificado(c: LinhaCertificado): Certificado {
  return {
    ...c,
    usuario_id: String(c.usuario_id),
    data_inicio: c.data_inicio.toISOString(),
    data_conclusao: c.data_conclusao.toISOString(),
  };
}

async function progressoDoUsuario(id: number): Promise<Pick<Banco, "progresso_aula" | "progresso_atividade">> {
  const [aulas, tentativas] = await Promise.all([
    consultar<{ aula_id: number; data_conclusao: Date }>(
      "select aula_id, data_conclusao from progresso_aula where usuario_id = $1",
      [id]
    ),
    consultar<{
      id: number;
      atividade_id: number;
      nota: number;
      acertos: number | null;
      total: number | null;
      respostas: Record<number, number> | null;
      data_tentativa: Date;
    }>(
      `select id, atividade_id, nota::float8 as nota, acertos, total, respostas, data_tentativa
         from progresso_atividade where usuario_id = $1 order by data_tentativa, id`,
      [id]
    ),
  ]);
  return {
    progresso_aula: aulas.map((a) => ({
      usuario_id: String(id),
      aula_id: a.aula_id,
      concluida_em: a.data_conclusao.toISOString(),
    })),
    progresso_atividade: tentativas.map(
      (t): ProgressoAtividade => ({
        id: String(t.id),
        usuario_id: String(id),
        atividade_id: t.atividade_id,
        nota: t.nota,
        acertos: t.acertos ?? 0,
        total: t.total ?? 0,
        respostas: t.respostas ?? {},
        data: t.data_tentativa.toISOString(),
      })
    ),
  };
}

export async function montarBanco(id: number | null): Promise<Banco> {
  const vazio: Banco = {
    usuarios: [],
    sessao: null,
    matriculas: [],
    progresso_aula: [],
    progresso_atividade: [],
    certificados: [],
  };
  if (id === null) return vazio;

  const [usuario] = await consultar<Omit<Usuario, "id" | "criado_em" | "cpf"> & { cpf: string | null; criado_em: Date }>(
    "select nome, email, cpf, papel, criado_em from usuario where id = $1",
    [id]
  );
  if (!usuario) return vazio;

  const [matriculas, progresso, certificados] = await Promise.all([
    consultar<{ id: number; curso_id: number; data_inicio: string; status: string }>(
      `select id, curso_id, to_char(data_inicio, 'YYYY-MM-DD') as data_inicio, status
         from matricula where usuario_id = $1`,
      [id]
    ),
    progressoDoUsuario(id),
    consultar<LinhaCertificado>(`select ${COLUNAS_CERTIFICADO} from certificacao where usuario_id = $1`, [id]),
  ]);

  const usuarioId = String(id);
  return {
    usuarios: [{ ...usuario, id: usuarioId, cpf: usuario.cpf ?? undefined, criado_em: usuario.criado_em.toISOString() }],
    sessao: { usuario_id: usuarioId },
    matriculas: matriculas.map(
      (m): Matricula => ({
        id: String(m.id),
        usuario_id: usuarioId,
        curso_id: m.curso_id,
        // meio-dia para a data não mudar de dia por causa do fuso
        data_inicio: `${m.data_inicio}T12:00:00.000Z`,
        status: STATUS[m.status] ?? "Ativo",
      })
    ),
    ...progresso,
    certificados: certificados.map(certificado),
  };
}

export async function buscarCertificado(codigo: string): Promise<Certificado | null> {
  const [linha] = await consultar<LinhaCertificado>(
    `select ${COLUNAS_CERTIFICADO} from certificacao where upper(codigo) = $1 and nome_aluno is not null`,
    [codigo]
  );
  return linha ? certificado(linha) : null;
}

function gerarCodigo(): string {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O e 1/I para não confundir
  const bloco = () => Array.from({ length: 4 }, () => letras[randomInt(letras.length)]).join("");
  return `FUT-${bloco()}-${bloco()}`;
}

// Regra do certificado: todas as aulas concluídas e nota mínima em todas as atividades.
export async function verificarConclusao(usuarioId: number, cursoId: number) {
  const curso = buscarCurso(cursoId);
  if (!curso) return;
  const progresso = calcularProgresso(await progressoDoUsuario(usuarioId), String(usuarioId), curso);
  if (!progresso.concluido) return;

  await consultar("update matricula set status = 'concluido' where usuario_id = $1 and curso_id = $2", [
    usuarioId,
    cursoId,
  ]);
  await consultar(
    `insert into certificacao (usuario_id, curso_id, codigo, nome_aluno, nome_curso, professor, carga_horaria, data_inicio)
     select u.id, $2, $3, u.nome, $4, $5, $6,
            coalesce((select (m.data_inicio + time '12:00') at time zone 'UTC'
                        from matricula m where m.usuario_id = u.id and m.curso_id = $2), now())
       from usuario u where u.id = $1
     on conflict (usuario_id, curso_id) do nothing`,
    [usuarioId, cursoId, gerarCodigo(), curso.nome, curso.professor, curso.carga_horaria]
  );
}
