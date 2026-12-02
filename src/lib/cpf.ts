/** Deixa só os números do CPF */
export function apenasNumeros(cpf: string): string {
  return cpf.replace(/\D/g, "").slice(0, 11);
}

/** Formata enquanto a pessoa digita: 000.000.000-00 */
export function formatarCpf(valor: string): string {
  const n = apenasNumeros(valor);
  return n
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}

/** Confere os dois dígitos verificadores do CPF */
export function cpfValido(cpf: string): boolean {
  const n = apenasNumeros(cpf);
  if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) return false;
  const digito = (tamanho: number) => {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(n[i]) * (tamanho + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(9) === Number(n[9]) && digito(10) === Number(n[10]);
}
