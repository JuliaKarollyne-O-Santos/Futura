"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, MailCheck } from "lucide-react";
import CampoSenha from "@/components/conta/CampoSenha";
import { Aviso, Campo, botaoPrimario } from "@/components/ui/formulario";
import { redefinirSenha, solicitarRecuperacao } from "@/lib/banco";
import { comVoltar, destinoSeguro } from "@/lib/destino";

// Passo 1: a pessoa informa o e-mail. Passo 2: digita o código recebido e a senha nova.
export default function FormRecuperarSenha() {
  const router = useRouter();
  const voltar = useSearchParams().get("voltar");

  const [passo, setPasso] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [codigoTeste, setCodigoTeste] = useState("");
  const [codigo, setCodigo] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const pedirCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErro("Digite o e-mail da sua conta.");
      return;
    }
    try {
      setEnviando(true);
      setCodigoTeste(await solicitarRecuperacao(email));
      setPasso(2);
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível enviar o código.");
    } finally {
      setEnviando(false);
    }
  };

  const salvarSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    if (codigo.trim().length !== 6) {
      setErro("Digite o código de 6 números.");
      return;
    }
    if (senha.length < 6) {
      setErro("A nova senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    setEnviando(true);
    try {
      await redefinirSenha(email, codigo, senha);
      router.push(destinoSeguro(voltar));
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível trocar a senha.");
      setEnviando(false);
    }
  };

  return (
    <div>
      <div className="grid h-10 w-10 place-items-center rounded-md bg-secundaria/10">
        {passo === 1 ? (
          <KeyRound className="h-6 w-6 text-secundaria" aria-hidden="true" />
        ) : (
          <MailCheck className="h-6 w-6 text-secundaria" aria-hidden="true" />
        )}
      </div>
      <h1 className="mt-4 text-[19px] font-extrabold uppercase leading-[1.1] tracking-wider">
        {passo === 1 ? "Esqueci minha senha" : "Crie uma senha nova"}
      </h1>
      <p className="mt-1 text-sm text-tinta-suave">
        {passo === 1
          ? "Informe o e-mail da sua conta e enviaremos um código para você criar uma senha nova."
          : `Digite o código enviado para ${email.trim().toLowerCase()} e escolha a nova senha.`}
      </p>

      {passo === 1 ? (
        <form onSubmit={pedirCodigo} noValidate className="mt-4 grid gap-3">
          <Campo
            id="email"
            rotulo="E-mail"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErro("");
            }}
            placeholder="voce@exemplo.com"
          />
          {erro && <Aviso tipo="erro">{erro}</Aviso>}
          <button type="submit" disabled={enviando} className={botaoPrimario}>
            Enviar código
          </button>
        </form>
      ) : (
        <form onSubmit={salvarSenha} noValidate className="mt-4 grid gap-3">
          {/* Ainda não há envio de e-mail: rodando no computador, o código aparece aqui */}
          <div className="rounded-md border-2 border-dashed border-detalhes bg-detalhes/10 px-4 py-3 text-sm">
            <p className="font-semibold">Modo de teste (sem envio de e-mail)</p>
            <p className="mt-0.5 text-tinta-suave">
              Seu código é <strong className="font-mono text-base tracking-widest text-tinta">{codigoTeste}</strong>. Ele
              vale por 15 minutos.
            </p>
          </div>
          <Campo
            id="codigo"
            rotulo="Código"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={codigo}
            onChange={(e) => {
              setCodigo(e.target.value.replace(/\D/g, ""));
              setErro("");
            }}
            placeholder="000000"
            className="font-mono tracking-[0.3em]"
          />
          <CampoSenha
            id="senha"
            rotulo="Nova senha"
            autoComplete="new-password"
            value={senha}
            onChange={(e) => {
              setSenha(e.target.value);
              setErro("");
            }}
            dica="Mínimo de 6 caracteres."
          />
          {erro && <Aviso tipo="erro">{erro}</Aviso>}
          <button type="submit" disabled={enviando} className={botaoPrimario}>
            {enviando ? "Salvando…" : "Salvar nova senha"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPasso(1);
              setCodigo("");
              setSenha("");
              setErro("");
            }}
            className="text-sm font-bold text-primaria hover:underline"
          >
            Usar outro e-mail
          </button>
        </form>
      )}

      <p className="mt-4 border-t border-borda pt-3.5 text-center text-sm text-tinta-suave">
        Lembrou a senha?{" "}
        <Link href={comVoltar("/login", voltar)} className="font-bold text-primaria hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
