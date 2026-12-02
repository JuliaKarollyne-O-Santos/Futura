/** Só aceita endereços internos do site para o ?voltar= (evita mandar a pessoa para outro site) */
export function destinoSeguro(voltar: string | null, padrao = "/aluno"): string {
  if (!voltar || !voltar.startsWith("/") || voltar.startsWith("//")) return padrao;
  return voltar;
}

/** Repassa o ?voltar= para os links entre login, cadastro e recuperação de senha */
export function comVoltar(caminho: string, voltar: string | null): string {
  return voltar ? `${caminho}?voltar=${encodeURIComponent(destinoSeguro(voltar))}` : caminho;
}
