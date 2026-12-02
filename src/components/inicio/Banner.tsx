"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Award, ChevronLeft, ChevronRight, CirclePlay } from "lucide-react";

type Modelo = "azul" | "roxo" | "preto";

type Slide = {
  modelo: Modelo;
  etiqueta: string;
  titulo: string;
  texto: string;
  botao: { texto: string; href: string };
};

// Cada slide do carrossel. O "modelo" define a cor e o desenho do banner.
const slides: Slide[] = [
  {
    modelo: "azul",
    etiqueta: "Ensino a distância",
    titulo: "Aprenda hoje o que o futuro vai pedir",
    texto:
      "Cursos online com aulas em vídeo, atividades corrigidas na hora e certificado no final. Você estuda no seu ritmo, de onde estiver.",
    botao: { texto: "Ver cursos", href: "/cursos" },
  },
  {
    modelo: "roxo",
    etiqueta: "No seu tempo",
    titulo: "Estude no seu ritmo, de onde estiver",
    texto:
      "Aulas organizadas em módulos. Pare, volte e continue quando quiser, no computador ou no celular.",
    botao: { texto: "Ver cursos", href: "/cursos" },
  },
  {
    modelo: "preto",
    etiqueta: "Certificado",
    titulo: "Conclua e receba seu certificado",
    texto:
      "Termine as aulas, atinja a nota mínima nas atividades e baixe o certificado em PDF na mesma hora.",
    botao: { texto: "Criar conta", href: "/cadastro" },
  },
];

const TEMPO_POR_SLIDE = 7000; // milissegundos
const DURACAO_TRANSICAO = 700; // milissegundos (igual ao duration-700 do trilho)

// O trilho tem os slides e, no final, uma cópia do primeiro. Assim, do último ele
// desliza para a cópia (sempre para o mesmo lado) e depois volta para o
// primeiro de verdade sem animação, o que não dá para perceber.
const trilho = [...slides, slides[0]];
const TOTAL = slides.length;

const fundoPorModelo: Record<Modelo, string> = {
  azul: "bg-primaria",
  roxo: "bg-secundaria",
  preto: "bg-[#111014]",
};

export default function Banner() {
  // posicao: onde o trilho está (0 até TOTAL, sendo TOTAL a cópia do primeiro)
  const [posicao, setPosicao] = useState(0);
  const [animar, setAnimar] = useState(true);
  const atual = posicao % TOTAL;

  const irPara = (i: number) => {
    setAnimar(true);
    setPosicao(i);
  };

  const proximo = () => {
    setAnimar(true);
    setPosicao((p) => Math.min(p + 1, TOTAL));
  };

  const anterior = () => {
    if (posicao > 0) {
      irPara(posicao - 1);
      return;
    }
    // Está no primeiro: pula sem animação para a cópia do final e desliza para o último
    setAnimar(false);
    setPosicao(TOTAL);
    requestAnimationFrame(() => requestAnimationFrame(() => irPara(TOTAL - 1)));
  };

  // Chegou na cópia do primeiro: quando a animação termina, volta para o primeiro de verdade
  useEffect(() => {
    if (posicao !== TOTAL || !animar) return;
    const timer = setTimeout(() => {
      setAnimar(false);
      setPosicao(0);
    }, DURACAO_TRANSICAO);
    return () => clearTimeout(timer);
  }, [posicao, animar]);

  // Passa sozinho a cada TEMPO_POR_SLIDE. Para enquanto alguém navega nele pelo teclado.
  // Como depende de "posicao", o tempo recomeça sempre que o slide muda (inclusive pelas setas).
  const [pausado, setPausado] = useState(false);
  useEffect(() => {
    // Quem desligou as animações (página Acessibilidade) passa os slides só pelas setas
    if (pausado || document.documentElement.dataset.movimento === "reduzido") return;
    const timer = setTimeout(proximo, TEMPO_POR_SLIDE);
    return () => clearTimeout(timer);
  }, [posicao, pausado]);

  return (
    <section
      className="pt-6"
      aria-roledescription="carrossel"
      aria-label="Destaques"
      // Pausa só quando alguém navega pelo banner com o teclado (Tab).
      // Clique com o mouse não pausa, então ele continua passando sozinho.
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setPausado(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPausado(false);
      }}
    >
      <div className="mx-auto max-w-340 px-5">
        <div className="relative overflow-hidden rounded-lg text-white md:h-[clamp(520px,calc(100svh-152px),720px)]">
          {/* Trilho com os slides lado a lado; ele desliza para mostrar o slide atual */}
          <div
            className={`flex h-full ${animar ? "transition-transform duration-700 ease-in-out" : ""} motion-reduce:transition-none`}
            style={{ transform: `translateX(-${posicao * 100}%)` }}
          >
            {trilho.map((slide, i) => {
              const ehCopia = i === TOTAL;
              // Só o primeiro é o título principal da página
              const Titulo = i === 0 ? "h1" : "h2";
              const escondido = ehCopia || i !== posicao;
              return (
                <div
                  key={ehCopia ? "copia-do-primeiro" : slide.titulo}
                  role={ehCopia ? undefined : "group"}
                  aria-roledescription={ehCopia ? undefined : "slide"}
                  aria-label={ehCopia ? undefined : `${i + 1} de ${TOTAL}`}
                  aria-hidden={escondido}
                  inert={escondido}
                  className={`relative flex w-full shrink-0 items-center px-6 py-14 md:px-26 md:py-0 ${
                    fundoPorModelo[slide.modelo]
                  } ${slide.modelo === "roxo" ? "md:justify-end md:pr-18" : ""}`}
                >
                  {slide.modelo === "azul" && <DecoracaoAzul />}
                  {slide.modelo === "roxo" && <DecoracaoRoxo />}
                  {slide.modelo === "preto" && <DecoracaoPreto />}

                  {/* Texto do slide */}
                  <div className={`relative w-full ${slide.modelo === "azul" ? "md:w-130" : slide.modelo === "roxo" ? "md:w-110" : "md:w-120"}`}>
                    <span className="inline-flex items-center gap-2 rounded-md bg-white/15 px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.12em]">
                      <span className="h-2 w-2 rounded-full bg-detalhes" aria-hidden="true" />
                      {slide.etiqueta}
                    </span>
                    <Titulo className="mt-5 text-4xl font-extrabold uppercase leading-[1.1] tracking-wider md:text-[46px]">
                      {slide.titulo}
                    </Titulo>
                    <p className="mt-4.5 max-w-110 text-lg text-white/90">{slide.texto}</p>
                    <div className="mt-8 flex flex-wrap gap-3.5">
                      <Link
                        href={slide.botao.href}
                        className="rounded-md bg-detalhes px-7.5 py-3.5 text-[17px] font-bold text-tinta hover:bg-detalhes-claro"
                      >
                        {slide.botao.texto}
                      </Link>
                      <Link
                        href="/#como-funciona"
                        className="rounded-md border-2 border-white/60 px-7 py-3 text-[17px] font-bold text-white hover:border-white"
                      >
                        Como funciona
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Setas */}
          <button
            type="button"
            onClick={anterior}
            aria-label="Destaque anterior"
            className="absolute left-7 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-md border-[1.5px] border-white/40 bg-white/10 hover:bg-white/20 md:grid"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={proximo}
            aria-label="Próximo destaque"
            className="absolute right-7 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-md border-[1.5px] border-white/40 bg-white/10 hover:bg-white/20 md:grid"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Bolinhas (sempre do lado esquerdo) */}
          <div className="absolute bottom-6 left-6 z-10 flex gap-2 md:left-26">
            {slides.map((s, i) => (
              <button
                key={s.titulo}
                type="button"
                onClick={() => irPara(i)}
                aria-label={`Ir para o destaque ${i + 1}`}
                aria-current={i === atual}
                className={`h-2 rounded-full transition-all ${i === atual ? "w-6.5 bg-white" : "w-2 bg-white/45"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const sombraCartao = "shadow-[0_14px_34px_rgba(0,20,60,0.28)]";

/* Slide 1 – azul: estudante à direita com círculo laranja */
function DecoracaoAzul() {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute right-12 top-10 hidden h-28 w-40 md:block"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.28) 2px, transparent 2.5px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-50 right-25 hidden h-142.5 w-142.5 rounded-full border-2 border-white/20 md:block"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-37.5 right-37.5 hidden h-117.5 w-117.5 rounded-full bg-detalhes md:block"
      />
      <Image
        src="/img/banner/estudante.png"
        alt="Estudante com notebook e fones de ouvido"
        width={1014}
        height={1253}
        priority
        className="absolute bottom-0 right-41.25 hidden h-[93%] w-auto md:block"
      />
      <div className={`absolute bottom-7.5 left-125 hidden items-center gap-3 rounded-md bg-white py-3 pl-3 pr-4.5 text-tinta lg:flex ${sombraCartao}`}>
        <div className="grid h-10 w-10 place-items-center rounded-md bg-secundaria/10">
          <Award className="h-5.5 w-5.5 text-secundaria" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[15px] font-bold leading-tight">Certificado em PDF</p>
          <p className="text-[13px] text-tinta-suave">ao concluir o curso</p>
        </div>
      </div>
      <div className={`absolute right-24 top-75 hidden items-center gap-3 rounded-md bg-white py-3 pl-3 pr-4.5 text-tinta lg:flex ${sombraCartao}`}>
        <div className="grid h-10 w-10 place-items-center rounded-md bg-primaria/10">
          <CirclePlay className="h-5.5 w-5.5 text-primaria" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[15px] font-bold leading-tight">Aulas no seu ritmo</p>
          <p className="text-[13px] text-tinta-suave">assista quando quiser</p>
        </div>
      </div>
    </>
  );
}

/* Slide 2 – roxo: estudante à esquerda, sobre um quadrado arredondado laranja */
function DecoracaoRoxo() {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute left-10 top-10 hidden h-28 w-40 md:block"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.28) 2px, transparent 2.5px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-30 left-20 hidden h-110 w-110 rotate-12 rounded-2xl bg-detalhes md:block"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 left-10 hidden h-130 w-130 rotate-12 rounded-2xl border-2 border-white/20 md:block"
      />
      {/* Ela aponta para a direita, para o texto do slide */}
      <Image
        src="/img/banner/estudante2.png"
        alt="Estudante sorrindo com notebook, apontando para o lado"
        width={1199}
        height={1312}
        className="absolute bottom-0 left-20 hidden h-[90%] w-auto md:block"
      />
    </>
  );
}

/* Slide 3 – preto: certificado inclinado à direita com faixas coloridas */
function DecoracaoPreto() {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute -right-24 -top-24 hidden h-85 w-85 rounded-full bg-secundaria/35 blur-3xl md:block"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 right-65 hidden h-70 w-70 rounded-full bg-primaria/40 blur-3xl md:block"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 right-0 hidden h-2 w-full bg-linear-to-r from-primaria via-secundaria to-detalhes md:block"
      />
      <div className="absolute right-24 top-1/2 hidden w-105 -translate-y-1/2 md:block">
        <div aria-hidden="true" className="absolute inset-0 -rotate-6 rounded-md bg-detalhes" />
        <Image
          src="/img/certificado/certificado-modelo-sem-ass.png"
          alt="Modelo do certificado de conclusão da Futura"
          width={2000}
          height={1414}
          className="relative w-full rotate-3 rounded-md shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
        />
      </div>
    </>
  );
}
