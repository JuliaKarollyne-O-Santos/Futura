import Aparecer from "@/components/Aparecer";

const passos = [
  {
    titulo: "Escolha um curso",
    texto: "Veja o que cada curso ensina, a carga horária e os módulos antes de se matricular.",
  },
  {
    titulo: "Assista às aulas",
    texto: "Vídeos e textos curtos, organizados em módulos. Pare e continue quando quiser.",
  },
  {
    titulo: "Faça as atividades",
    texto: "Questões de múltipla escolha no fim de cada módulo, com a nota na mesma hora.",
  },
  {
    titulo: "Receba o certificado",
    texto: "Concluiu as aulas e atingiu a nota mínima? O certificado em PDF fica pronto para baixar.",
  },
];

// Tempo (ms) que a linha leva para ir do passo 1 ao último; igual ao da classe .linha-tempo-traco
const DURACAO_LINHA = 1800;

export default function ComoFunciona() {
  return (
    <section id="como-funciona" className="pt-14">
      <div className="mx-auto max-w-298 px-5">
        <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Passo a passo</p>
        <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">Como funciona</h2>

        {/* Linha do tempo: ao aparecer na tela, a linha vai se desenhando da esquerda para a direita
            e cada passo surge quando a linha chega nele (animação em tema-futura.css) */}
        <Aparecer de="nada">
          <ol className="relative mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
            {/* Linha tracejada que liga os passos (só no computador) */}
            <span
              aria-hidden="true"
              className="linha-tempo-traco absolute left-5.5 right-[calc((100%-72px)/4-22px)] top-5.5 hidden border-t-[3px] border-dashed border-secundaria/45 md:block"
            />
            {passos.map((passo, i) => {
              const atraso = { transitionDelay: `${(i * DURACAO_LINHA) / (passos.length - 1)}ms` };
              return (
                <li key={passo.titulo} className="linha-tempo-passo relative" style={atraso}>
                  <span
                    className="linha-tempo-numero grid h-11 w-11 place-items-center rounded-md bg-primaria text-lg font-extrabold text-white shadow-[0_0_0_5px_var(--color-fundo)]"
                    style={atraso}
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-3 text-base font-bold">{passo.titulo}</h3>
                  <p className="mt-1 text-sm text-tinta-suave">{passo.texto}</p>
                </li>
              );
            })}
          </ol>
        </Aparecer>
      </div>
    </section>
  );
}
