"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Aviso } from "@/components/ui/formulario";
import { entrarComGoogle } from "@/lib/banco";
import { destinoSeguro } from "@/lib/destino";

const ID_GOOGLE = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const SCRIPT_GOOGLE = "https://accounts.google.com/gsi/client";

// Partes da biblioteca do Google (Google Identity Services) usadas aqui
type ClienteToken = { requestAccessToken: () => void };
type RespostaToken = { access_token?: string; error?: string };
type Google = {
  accounts: {
    oauth2: {
      initTokenClient: (config: {
        client_id: string;
        scope: string;
        callback: (resposta: RespostaToken) => void;
        error_callback?: (erro: { type?: string }) => void;
      }) => ClienteToken;
    };
  };
};

/** Carrega o script do Google uma vez só, mesmo que o componente apareça várias vezes */
let carregandoScript: Promise<Google> | null = null;
function carregarGoogle(): Promise<Google> {
  carregandoScript ??= new Promise<Google>((ok, falha) => {
    const script = document.createElement("script");
    script.src = SCRIPT_GOOGLE;
    script.async = true;
    script.onload = () => ok((window as unknown as { google: Google }).google);
    script.onerror = () => {
      carregandoScript = null;
      falha(new Error("Não foi possível carregar o login do Google. Confira a internet."));
    };
    document.head.appendChild(script);
  });
  return carregandoScript;
}

// Botão "Continuar com o Google" + a linha "ou" que separa do formulário de e-mail
export default function BotoesSociais({ textoDivisor }: { textoDivisor: string }) {
  const router = useRouter();
  const destino = destinoSeguro(useSearchParams().get("voltar"));
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(false);
  const clienteGoogle = useRef<ClienteToken | null>(null);

  // Quando o Google devolve o token, o servidor confere e abre a sessão
  const aoResponderGoogle = useRef<(resposta: RespostaToken) => void>(() => {});
  useEffect(() => {
    aoResponderGoogle.current = async (resposta) => {
      if (!resposta.access_token) {
        setAviso("O login com Google foi cancelado.");
        setCarregando(false);
        return;
      }
      try {
        await entrarComGoogle(resposta.access_token);
        router.push(destino);
      } catch (e) {
        setAviso(e instanceof Error ? e.message : "Não foi possível entrar com o Google.");
        setCarregando(false);
      }
    };
  });

  // Prepara o Google assim que a tela abre: a janela de login precisa abrir já no clique,
  // senão o navegador a trata como pop-up indesejado e bloqueia
  useEffect(() => {
    if (!ID_GOOGLE) return;
    carregarGoogle()
      .then((google) => {
        clienteGoogle.current = google.accounts.oauth2.initTokenClient({
          client_id: ID_GOOGLE,
          scope: "openid email profile",
          callback: (resposta) => aoResponderGoogle.current(resposta),
          error_callback: () => {
            setAviso("A janela do Google foi fechada antes de terminar.");
            setCarregando(false);
          },
        });
      })
      .catch(() => {});
  }, []);

  const entrarGoogle = () => {
    setAviso("");
    if (!ID_GOOGLE) {
      setAviso("O login com Google ainda não foi configurado.");
      return;
    }
    if (!clienteGoogle.current) {
      setAviso("O login do Google ainda está carregando. Tente de novo em alguns segundos.");
      carregarGoogle().catch((e: Error) => setAviso(e.message));
      return;
    }
    setCarregando(true);
    clienteGoogle.current.requestAccessToken();
  };

  return (
    <div>
      <button
        type="button"
        onClick={entrarGoogle}
        disabled={carregando}
        className="flex w-full items-center justify-center gap-2 rounded-md border-[1.5px] border-borda bg-white px-3 py-2 text-sm font-semibold text-tinta transition-colors hover:border-tinta-suave hover:bg-[#f7f6fa] disabled:opacity-60"
      >
        <IconeGoogle />
        {carregando ? "Entrando…" : "Continuar com o Google"}
      </button>

      {aviso && (
        <div className="mt-3">
          <Aviso>{aviso}</Aviso>
        </div>
      )}

      <div className="my-4 flex items-center gap-3 text-xs text-tinta-suave">
        <span className="h-px flex-1 bg-borda" aria-hidden="true" />
        {textoDivisor}
        <span className="h-px flex-1 bg-borda" aria-hidden="true" />
      </div>
    </div>
  );
}

function IconeGoogle() {
  return (
    <svg viewBox="0 0 48 48" className="h-4.5 w-4.5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
