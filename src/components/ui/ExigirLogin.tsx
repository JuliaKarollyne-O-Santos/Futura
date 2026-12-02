"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import Carregando from "@/components/ui/Carregando";
import { useSessao, type Usuario } from "@/lib/banco-local";

// Mostra o conteúdo só para quem está logado. Quem não está é levado ao login
// e, depois de entrar, volta para a página em que estava.
export default function ExigirLogin({ children }: { children: (usuario: Usuario) => ReactNode }) {
  const { carregando, usuario } = useSessao();
  const router = useRouter();

  useEffect(() => {
    if (!carregando && !usuario) {
      const voltar = window.location.pathname + window.location.search;
      router.replace(`/login?voltar=${encodeURIComponent(voltar)}`);
    }
  }, [carregando, usuario, router]);

  if (carregando) return <Carregando />;

  if (!usuario) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-md bg-secundaria/10">
          <Lock className="h-7 w-7 text-secundaria" aria-hidden="true" />
        </div>
        <p className="mt-4 text-lg font-bold">Entre na sua conta para ver esta página</p>
        <p className="mt-1 text-tinta-suave">Estamos levando você para o login…</p>
        <Link href="/login" className="mt-4 inline-block font-bold text-primaria hover:underline">
          Ir para o login
        </Link>
      </div>
    );
  }

  return <>{children(usuario)}</>;
}
