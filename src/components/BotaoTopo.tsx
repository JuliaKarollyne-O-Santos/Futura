"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

// Botão redondo no canto da tela que leva de volta ao topo.
// Só aparece depois que a pessoa rola um pouco a página.
export default function BotaoTopo() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const aoRolar = () => setVisivel(window.scrollY > 600);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  const subir = () => {
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduzirMovimento ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={subir}
      aria-label="Voltar ao topo da página"
      title="Voltar ao topo"
      tabIndex={visivel ? 0 : -1}
      aria-hidden={!visivel}
      className={`fixed bottom-6 right-6 z-40 grid h-12 w-12 place-items-center rounded-md bg-secundaria text-white transition-all duration-300 hover:-translate-y-1 hover:bg-primaria motion-reduce:transition-none ${
        visivel ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ArrowUp className="h-5.5 w-5.5" aria-hidden="true" />
    </button>
  );
}
