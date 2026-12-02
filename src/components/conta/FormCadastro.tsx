"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import BotoesSociais from "@/components/conta/BotoesSociais";
import CampoSenha from "@/components/conta/CampoSenha";
import { Aviso, Campo, botaoPrimario } from "@/components/ui/formulario";
import { cadastrar } from "@/lib/banco-local";
import { cpfValido, formatarCpf } from "@/lib/cpf";
import { comVoltar, destinoSeguro } from "@/lib/destino";

type Dados = { nome: string; email: string; cpf: string; senha: string };
type Erros = Partial<Record<keyof Dados | "termos" | "geral", string>>;

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function FormCadastro() {
  const router = useRouter();
  const voltar = useSearchParams().get("voltar");
  const destino = destinoSeguro(voltar);

  const [dados, setDados] = useState<Dados>({ nome: "", email: "", cpf: "", senha: "" });
  const [termos, setTermos] = useState(false);
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);

  const mudar = (campo: keyof Dados) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = campo === "cpf" ? formatarCpf(e.target.value) : e.target.value;
    setDados((d) => ({ ...d, [campo]: valor }));
    setErros((er) => ({ ...er, [campo]: undefined, geral: undefined }));
  };

  const validar = (): Erros => {
    const e: Erros = {};
    if (dados.nome.trim().split(/\s+/).length < 2) e.nome = "Digite seu nome completo (como vai sair no certificado).";
    if (!EMAIL_VALIDO.test(dados.email.trim())) e.email = "Digite um e-mail válido.";
    if (!cpfValido(dados.cpf)) e.cpf = "Digite um CPF válido.";
    if (dados.senha.length < 6) e.senha = "A senha precisa ter pelo menos 6 caracteres.";
    if (!termos) e.termos = "Você precisa aceitar os termos para continuar.";
    return e;
  };

  const enviar = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const encontrados = validar();
    setErros(encontrados);
    const primeiro = Object.keys(encontrados)[0];
    if (primeiro) {
      ev.currentTarget.querySelector<HTMLElement>(`#${primeiro}`)?.focus();
      return;
    }
    setEnviando(true);
    try {
      await cadastrar(dados);
      router.push(destino);
    } catch (err) {
      setErros({ geral: err instanceof Error ? err.message : "Não foi possível criar a conta." });
      setEnviando(false);
    }
  };

  return (
    <div>
      <h1 className="text-[19px] font-extrabold uppercase leading-[1.1] tracking-wider">Criar conta</h1>

      <div className="mt-3.5">
        <BotoesSociais textoDivisor="ou cadastre-se com seu e-mail" />
      </div>

      <form onSubmit={enviar} noValidate className="grid gap-2.5">
        <Campo
          id="nome"
          rotulo="Nome completo"
          autoComplete="name"
          value={dados.nome}
          onChange={mudar("nome")}
          erro={erros.nome}
          placeholder="Como vai sair no certificado"
        />
        <Campo
          id="email"
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          value={dados.email}
          onChange={mudar("email")}
          erro={erros.email}
          placeholder="voce@exemplo.com"
        />
        <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-2">
          <Campo
            id="cpf"
            rotulo="CPF"
            inputMode="numeric"
            autoComplete="off"
            value={dados.cpf}
            onChange={mudar("cpf")}
            erro={erros.cpf}
            placeholder="000.000.000-00"
            maxLength={14}
          />
          <CampoSenha
            id="senha"
            rotulo="Senha"
            autoComplete="new-password"
            value={dados.senha}
            onChange={mudar("senha")}
            erro={erros.senha}
            placeholder="Mín. 6"
          />
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-tinta-suave">
            <input
              id="termos"
              type="checkbox"
              checked={termos}
              onChange={(e) => {
                setTermos(e.target.checked);
                setErros((er) => ({ ...er, termos: undefined }));
              }}
              aria-invalid={erros.termos ? true : undefined}
              className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-secundaria"
            />
            <span>
              Aceito os termos de uso e a política de privacidade.
            </span>
          </label>
          {erros.termos && <p className="mt-1.5 text-sm font-medium text-red-600">{erros.termos}</p>}
        </div>

        {erros.geral && <Aviso tipo="erro">{erros.geral}</Aviso>}

        <button type="submit" disabled={enviando} className={botaoPrimario}>
          {enviando ? "Criando conta…" : "Criar minha conta"}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-borda pt-3.5 text-[13px] text-tinta-suave">
        <p>
          Já tem conta?{" "}
          <Link href={comVoltar("/login", voltar)} className="font-bold text-primaria hover:underline">
            Entrar
          </Link>
        </p>
        <Link href={comVoltar("/esqueci-senha", voltar)} className="font-bold text-primaria hover:underline">
          Esqueci minha senha
        </Link>
      </div>
    </div>
  );
}
