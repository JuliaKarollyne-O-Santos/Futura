"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Campo } from "@/components/ui/formulario";

// Campo de senha com botão para mostrar/esconder o que foi digitado
export default function CampoSenha(
  props: { id: string; rotulo: string; erro?: string; dica?: string } & InputHTMLAttributes<HTMLInputElement>
) {
  const [visivel, setVisivel] = useState(false);
  return (
    <Campo
      {...props}
      type={visivel ? "text" : "password"}
      className="pr-12"
      sufixo={
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
          aria-pressed={visivel}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-tinta-suave hover:text-secundaria"
        >
          {visivel ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      }
    />
  );
}
