"use client";

import { useState } from "react";
import { Aviso } from "@/components/ui/formulario";
import { entrarComProvedor, type Provedor } from "@/lib/banco-local";

// Botões "Google" e "Facebook" + a linha "ou" que separa do formulário de e-mail
export default function BotoesSociais({ textoDivisor }: { textoDivisor: string }) {
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState<Provedor | null>(null);

  const entrar = async (provedor: Provedor) => {
    setCarregando(provedor);
    setAviso("");
    try {
      await entrarComProvedor(provedor);
    } catch (e) {
      setAviso(e instanceof Error ? e.message : "Não foi possível entrar.");
    } finally {
      setCarregando(null);
    }
  };

  const classe =
    "flex items-center justify-center gap-2 rounded-md border-[1.5px] border-borda bg-white px-3 py-2 text-sm font-semibold text-tinta transition-colors hover:border-tinta-suave hover:bg-[#f7f6fa] disabled:opacity-60";

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => entrar("google")} disabled={carregando !== null} className={classe}>
          <IconeGoogle />
          Google
        </button>
        <button type="button" onClick={() => entrar("facebook")} disabled={carregando !== null} className={classe}>
          <IconeFacebook />
          Facebook
        </button>
      </div>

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

function IconeFacebook() {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07"
      />
    </svg>
  );
}
