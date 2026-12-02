import { Award, ChartNoAxesColumnIncreasing, CircleCheckBig, MonitorPlay, Smartphone, Timer, type LucideIcon } from "lucide-react";
import Aparecer from "@/components/Aparecer";

const vantagens: { icone: LucideIcon; titulo: string; texto: string; cor: string }[] = [
  {
    icone: MonitorPlay,
    titulo: "Aulas em vídeo e texto",
    texto: "Conteúdo direto ao ponto, para assistir ou ler como preferir.",
    cor: "bg-primaria/10 text-primaria",
  },
  {
    icone: Timer,
    titulo: "No seu ritmo",
    texto: "Sem horário fixo. Pare quando precisar e continue de onde parou.",
    cor: "bg-secundaria/10 text-secundaria",
  },
  {
    icone: CircleCheckBig,
    titulo: "Atividades corrigidas na hora",
    texto: "Responda as questões do módulo e veja a sua nota na mesma hora.",
    cor: "bg-detalhes/15 text-[#c77700]",
  },
  {
    icone: ChartNoAxesColumnIncreasing,
    titulo: "Acompanhe seu progresso",
    texto: "Veja quantas aulas faltam e como foi nas atividades de cada curso.",
    cor: "bg-primaria/10 text-primaria",
  },
  {
    icone: Smartphone,
    titulo: "Computador ou celular",
    texto: "A plataforma se adapta à tela, então dá para estudar de qualquer lugar.",
    cor: "bg-secundaria/10 text-secundaria",
  },
  {
    icone: Award,
    titulo: "Certificado validável",
    texto: "Cada certificado tem um código que qualquer pessoa pode conferir no site.",
    cor: "bg-detalhes/15 text-[#c77700]",
  },
];

export default function Vantagens() {
  return (
    <section className="pt-20">
      <div className="mx-auto max-w-298 px-5">
        <Aparecer className="max-w-xl">
          <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Por que a Futura</p>
          <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">
            Tudo o que você precisa para aprender
          </h2>
        </Aparecer>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {vantagens.map(({ icone: Icone, titulo, texto, cor }, i) => (
            <li key={titulo} className="grid">
              <Aparecer atraso={(i % 3) * 120} className="grid">
                <div className="rounded-lg border-2 border-borda bg-white p-5 transition-transform hover:-translate-y-1">
                  <div className={`grid h-11 w-11 place-items-center rounded-md ${cor}`}>
                    <Icone className="h-5.5 w-5.5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-[17px] font-bold">{titulo}</h3>
                  <p className="mt-1.5 text-sm text-tinta-suave">{texto}</p>
                </div>
              </Aparecer>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
