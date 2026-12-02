// Separado de acessibilidade.ts porque é usado no layout raiz (Server Component), que não pode importar hooks.
export const CHAVE_ACESSIBILIDADE = "futura-acessibilidade";

// Roda antes da página aparecer (no layout), para não "piscar" com o tamanho de letra errado
export const scriptPreferencias = `try{var p=JSON.parse(localStorage.getItem("${CHAVE_ACESSIBILIDADE}")||"{}");for(var k in p){if(p[k]&&p[k]!=="normal")document.documentElement.setAttribute("data-"+k,p[k])}}catch(e){}`;
