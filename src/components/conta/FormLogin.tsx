"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import BotoesSociais from "@/components/conta/BotoesSociais";
import CampoSenha from "@/components/conta/CampoSenha";
import { Aviso, Campo, botaoPrimario } from "@/components/ui/formulario";
import { entrar, sair, useSessao } from "@/lib/banco-local";
import { comVoltar, destinoSeguro } from "@/lib/destino";

export default function FormLogin() {
  const router = useRouter();
  const voltar = useSearchParams().get("voltar");
  const destino = destinoSeguro(voltar);
  const { carregando, usuario } = useSessao();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    if (!email.trim() || !senha) {
      setErro("Preencha o e-mail e a senha.");
      return;
    }
    setEnviando(true);
    try {
      await entrar(email, senha);
      router.push(destino);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível entrar.");
      setEnviando(false);
    }
  };

  if (!carregando && usuario && !enviando) {
    return (
      <div>
        <h1 className="text-[19px] font-extrabold uppercase leading-[1.1] tracking-wider">Você já entrou</h1>
        <p className="mt-2 text-tinta-suave">
          Você está conectado como <strong className="text-tinta">{usuario.nome}</strong>.
        </p>
        <div className="mt-6 grid gap-3">
          <Link href={destino} className={botaoPrimario}>
            Continuar
          </Link>
          <button type="button" onClick={() => sair()} className="py-2 text-sm font-bold text-primaria hover:underline">
            Entrar com outra conta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[19px] font-extrabold uppercase leading-[1.1] tracking-wider">Entrar</h1>
      <p className="mt-1 text-sm text-tinta-suave">Que bom ver você de novo.</p>

      {voltar && (
        <div className="mt-5">
          <Aviso>Entre na sua conta para continuar.</Aviso>
        </div>
      )}

      <div className="mt-4">
        <BotoesSociais textoDivisor="ou entre com seu e-mail" />
      </div>

      <form onSubmit={enviar} noValidate className="grid gap-3">
        <Campo
          id="email"
          rotulo="E-mail"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@exemplo.com"
        />
        <CampoSenha
          id="senha"
          rotulo="Senha"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />

        <div className="-mt-1 text-right">
          <Link href={comVoltar("/esqueci-senha", voltar)} className="text-sm font-bold text-primaria hover:underline">
            Esqueci minha senha
          </Link>
        </div>

        {erro && <Aviso tipo="erro">{erro}</Aviso>}

        <button type="submit" disabled={enviando} className={botaoPrimario}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <p className="mt-4 border-t border-borda pt-3.5 text-center text-sm text-tinta-suave">
        Ainda não tem conta?{" "}
        <Link href={comVoltar("/cadastro", voltar)} className="font-bold text-primaria hover:underline">
          Criar conta grátis
        </Link>
      </p>
    </div>
  );
}
