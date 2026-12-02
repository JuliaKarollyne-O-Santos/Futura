import { useSyncExternalStore } from "react";

// Preferências de acessibilidade escolhidas na página /acessibilidade.
// Ficam no localStorage e viram atributos no <html> (data-fonte, data-contraste…),
// que o tema-futura.css usa para mudar o site inteiro.

export type Preferencias = {
  fonte: "normal" | "grande" | "maior";
  contraste: "normal" | "alto";
  movimento: "normal" | "reduzido";
  links: "normal" | "sublinhado";
};

export const preferenciasPadrao: Preferencias = {
  fonte: "normal",
  contraste: "normal",
  movimento: "normal",
  links: "normal",
};

import { CHAVE_ACESSIBILIDADE } from "@/lib/acessibilidade-script";

export { CHAVE_ACESSIBILIDADE };
const EVENTO = "futura-acessibilidade-mudou";

let ultimoTexto: string | null | undefined;
let ultimo: Preferencias = preferenciasPadrao;

function ler(): Preferencias {
  const texto = window.localStorage.getItem(CHAVE_ACESSIBILIDADE);
  if (texto !== ultimoTexto) {
    ultimoTexto = texto;
    try {
      ultimo = texto ? { ...preferenciasPadrao, ...JSON.parse(texto) } : preferenciasPadrao;
    } catch {
      ultimo = preferenciasPadrao;
    }
  }
  return ultimo;
}

function assinar(avisar: () => void) {
  window.addEventListener("storage", avisar);
  window.addEventListener(EVENTO, avisar);
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener(EVENTO, avisar);
  };
}

export function aplicarPreferencias(p: Preferencias) {
  const html = document.documentElement;
  for (const [chave, valor] of Object.entries(p)) {
    if (valor === "normal") html.removeAttribute(`data-${chave}`);
    else html.setAttribute(`data-${chave}`, valor);
  }
}

export function salvarPreferencias(p: Preferencias) {
  window.localStorage.setItem(CHAVE_ACESSIBILIDADE, JSON.stringify(p));
  aplicarPreferencias(p);
  window.dispatchEvent(new Event(EVENTO));
}

/** null enquanto o navegador ainda não foi lido */
export function usePreferencias(): Preferencias | null {
  return useSyncExternalStore<Preferencias | null>(assinar, ler, () => null);
}
