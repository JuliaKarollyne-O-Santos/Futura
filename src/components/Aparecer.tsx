"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** De onde o bloco entra: de baixo (padrão), da esquerda ou da direita.
      "nada" não anima o bloco em si, só avisa quando ele entrou na tela (para animar o que tem dentro). */
  de?: "baixo" | "esquerda" | "direita" | "nada";
  /** Atraso em milissegundos, para itens em sequência entrarem um depois do outro */
  atraso?: number;
  className?: string;
};

// Mostra o conteúdo com uma animação simples quando ele entra na tela ao rolar a página.
// Quem ativou "reduzir movimento" no sistema vê o conteúdo direto, sem animação (ver tema-futura.css).
export default function Aparecer({ children, de = "baixo", atraso = 0, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisivel(true);
          observador.disconnect(); // anima só uma vez
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-aparecer={de}
      data-visivel={visivel || undefined}
      style={atraso ? { transitionDelay: `${atraso}ms` } : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
