import { Pool, type QueryResultRow } from "pg";

// Conexão com o Neon. Só pode ser importado por código de servidor.
const global_ = globalThis as unknown as { poolFutura?: Pool };

function pool(): Pool {
  if (!global_.poolFutura) {
    if (!process.env.DATABASE_URL) throw new Error("Defina DATABASE_URL no arquivo .env.local.");
    global_.poolFutura = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    // Sem este aviso tratado, uma conexão ociosa encerrada pelo Neon derrubaria o servidor
    global_.poolFutura.on("error", (erro) => console.error("Conexão com o banco encerrada:", erro.message));
  }
  return global_.poolFutura;
}

export async function consultar<T extends QueryResultRow>(sql: string, valores: unknown[] = []): Promise<T[]> {
  return (await pool().query<T>(sql, valores)).rows;
}
