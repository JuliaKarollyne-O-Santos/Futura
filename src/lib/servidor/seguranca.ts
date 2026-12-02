import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { consultar } from "@/lib/servidor/db";

const COOKIE = "futura_sessao";
const DIAS = 30;

export function sha256(texto: string): string {
  return createHash("sha256").update(texto).digest("hex");
}

function derivar(senha: string, sal: string): Promise<Buffer> {
  return new Promise((ok, falha) => scrypt(senha, sal, 64, (erro, chave) => (erro ? falha(erro) : ok(chave))));
}

export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16).toString("hex");
  return `scrypt:${sal}:${(await derivar(senha, sal)).toString("hex")}`;
}

export async function conferirSenha(senha: string, guardado: string): Promise<boolean> {
  const [tipo, sal, hash] = guardado.split(":");
  if (tipo !== "scrypt" || !sal || !hash) return false;
  const esperado = Buffer.from(hash, "hex");
  const recebido = await derivar(senha, sal);
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido);
}

export async function abrirSessao(usuarioId: number) {
  const token = randomBytes(32).toString("hex");
  const expira = new Date(Date.now() + DIAS * 24 * 60 * 60_000);
  await consultar("delete from sessao where expira_em < now()");
  await consultar("insert into sessao (token_hash, usuario_id, expira_em) values ($1,$2,$3)", [
    sha256(token),
    usuarioId,
    expira,
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expira,
  });
}

export async function fecharSessao() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await consultar("delete from sessao where token_hash = $1", [sha256(token)]);
  jar.delete(COOKIE);
}

export async function idDaSessao(): Promise<number | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [linha] = await consultar<{ usuario_id: number }>(
    "select usuario_id from sessao where token_hash = $1 and expira_em > now()",
    [sha256(token)]
  );
  return linha?.usuario_id ?? null;
}
