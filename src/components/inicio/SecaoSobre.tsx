import Image from "next/image";
import Link from "next/link";
import { CircleCheck, House, ImageIcon } from "lucide-react";
import Aparecer from "@/components/Aparecer";

// Foto da seção (fica em public/img/sobre/). Use null para mostrar o espaço reservado.
const FOTO: { src: string; largura: number; altura: number } | null = {
  src: "/img/sobre/estudando-em-casa.png",
  largura: 724,
  altura: 375,
};

const destaques = [
  "Aulas curtas, organizadas em módulos",
  "Atividades com a nota na mesma hora",
  "Certificado com código de validação",
  "Funciona no computador e no celular",
];

export default function SecaoSobre() {
  return (
    <section id="sobre" className="pt-20">
      <div className="mx-auto grid max-w-298 items-center gap-12 px-5 md:grid-cols-2 md:gap-16">
        {/* Foto */}
        <Aparecer de="esquerda" className="relative">
          <div
            aria-hidden="true"
            className="absolute -bottom-2 -left-2 h-full w-full rounded-lg bg-detalhes"
          />
          <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-[#f1e8fb] md:aspect-auto md:h-110">
            {FOTO ? (
              // object-[30%_center]: quando a foto é cortada nas laterais, mantém o estudante à vista
              <Image
                src={FOTO.src}
                alt="Jovem com fones de ouvido estudando em casa, anotando no caderno ao lado do notebook"
                width={FOTO.largura}
                height={FOTO.altura}
                sizes="(min-width: 768px) 560px, 100vw"
                className="h-full w-full object-cover object-[30%_center]"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-center text-secundaria">
                <div>
                  <ImageIcon className="mx-auto h-12 w-12" strokeWidth={1.5} aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold">Foto de alguém estudando em casa</p>
                </div>
              </div>
            )}
          </div>
          <div className="absolute -right-3 bottom-8 flex items-center gap-3 rounded-md bg-white py-3 pl-3 pr-4.5 shadow-[0_14px_34px_rgba(30,27,46,0.16)] md:-right-6">
            <div className="grid h-10 w-10 place-items-center rounded-md bg-primaria/10">
              <House className="h-5.5 w-5.5 text-primaria" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[15px] font-bold leading-tight">Estude de casa</p>
              <p className="text-[13px] text-tinta-suave">no horário que der</p>
            </div>
          </div>
        </Aparecer>

        {/* Texto */}
        <Aparecer de="direita" atraso={150}>
          <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Sobre a Futura</p>
          <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider md:text-[30px]">
            Aprender pode caber na sua rotina
          </h2>
          <p className="mt-4 text-[17px] text-tinta-suave">
            A Futura é uma plataforma de ensino a distância feita para quem quer aprender algo novo
            sem precisar sair de casa. Os cursos são divididos em módulos curtos, com aulas em vídeo e
            texto, para você estudar um pouco por dia.
          </p>
          <p className="mt-3 text-[17px] text-tinta-suave">
            No fim de cada módulo tem uma atividade para fixar o conteúdo. Quando você conclui o curso,
            o certificado fica pronto para baixar.
          </p>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {destaques.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[15px] font-medium">
                <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-secundaria" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

          <Link
            href="/cursos"
            className="mt-8 inline-block rounded-md bg-secundaria px-7.5 py-3.5 font-bold text-white hover:bg-secundaria/90"
          >
            Conhecer os cursos
          </Link>
        </Aparecer>
      </div>
    </section>
  );
}
