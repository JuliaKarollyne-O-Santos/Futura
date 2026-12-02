import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type Foto = "login" | "cadastro" | "senha";

// Fotos de estudantes de verdade, do banco gratuito Pexels (licença livre, sem precisar de crédito):
// login:    https://www.pexels.com/photo/6348134/
// cadastro: https://www.pexels.com/photo/12911684/
// senha:    https://www.pexels.com/photo/6001377/
const fotos: Record<
  Foto,
  {
    imagem: { src: string; alt: string; posicao: string };
    /** Degradê na cor da Futura por cima da foto, para o texto ficar legível */
    degrade: string;
    etiqueta: string;
    titulo: string;
    texto: string;
  }
> = {
  login: {
    imagem: {
      src: "/img/conta/estudante-login.jpg",
      alt: "Estudante sorrindo enquanto faz anotações no caderno, com o notebook aberto",
      posicao: "object-[35%_center]",
    },
    degrade: "from-primaria via-primaria/45",
    etiqueta: "Área do aluno",
    titulo: "Continue de onde parou",
    texto: "Suas aulas, notas e certificados estão esperando por você.",
  },
  cadastro: {
    imagem: {
      src: "/img/conta/estudante-cadastro.jpg",
      alt: "Estudante sentada no sofá estudando com notebook e caderno",
      posicao: "object-[50%_30%]",
    },
    degrade: "from-secundaria via-secundaria/45",
    etiqueta: "Conta gratuita",
    titulo: "Aprenda hoje o que o futuro vai pedir",
    texto: "Cursos com aulas em vídeo, atividades corrigidas na hora e certificado no final.",
  },
  senha: {
    imagem: {
      src: "/img/conta/estudante-senha.jpg",
      alt: "Estudante escrevendo no caderno em frente ao notebook",
      posicao: "object-[45%_center]",
    },
    degrade: "from-[#111014] via-[#111014]/45",
    etiqueta: "Recuperar acesso",
    titulo: "Acontece com todo mundo",
    texto: "Em poucos passos você cria uma senha nova e volta a estudar.",
  },
};

// Tela de conta: foto de um lado e o cartão com o formulário no espaço que sobra
// Classes do cartão. O compacto (cadastro, que tem mais campos) é mais estreito e tem campos mais baixos.
const classeNormal =
  "w-full max-w-90 rounded-lg border border-borda bg-white p-5 shadow-[0_18px_40px_rgba(30,27,46,0.08)] sm:px-6 sm:py-6 [&_input:not([type=checkbox])]:px-3.5 [&_input:not([type=checkbox])]:py-2 [&_input:not([type=checkbox])]:text-[15px] [&_label]:mb-1 [&_label]:text-[13px] [&_button[type=submit]]:py-2.75 [&_button[type=submit]]:text-[15px]";
const classeCompacta =
  "w-full max-w-95 rounded-lg border border-borda bg-white p-5 shadow-[0_18px_40px_rgba(30,27,46,0.08)] sm:px-6 sm:py-5 [&_input:not([type=checkbox])]:px-3.5 [&_input:not([type=checkbox])]:py-1.75 [&_input:not([type=checkbox])]:text-[15px] [&_label]:mb-0.5 [&_label]:text-[13px] [&_button[type=submit]]:py-2.5 [&_button[type=submit]]:text-[15px]";

export default function TelaConta({
  foto,
  compacto = false,
  children,
}: {
  foto: Foto;
  compacto?: boolean;
  children: ReactNode;
}) {
  const f = fotos[foto];

  return (
    <main id="conteudo" className="grid min-h-svh lg:grid-cols-[1.25fr_1fr]">
      {/* Painel da foto (só no computador) */}
      <aside
        aria-label="Apresentação da Futura"
        className="relative hidden overflow-hidden bg-tinta text-white lg:sticky lg:top-0 lg:block lg:h-svh"
      >
        <Image
          src={f.imagem.src}
          alt={f.imagem.alt}
          fill
          priority
          sizes="(min-width: 1024px) 56vw, 0px"
          className={`object-cover ${f.imagem.posicao}`}
        />
        <div aria-hidden="true" className={`absolute inset-0 bg-linear-to-t ${f.degrade} via-30% to-transparent to-60%`} />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/40 to-transparent" />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-1.5 w-full bg-linear-to-r from-primaria via-secundaria to-detalhes"
        />

        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <Link href="/" aria-label="Futura, página inicial" className="self-start">
            <Image src="/img/logo/futura-logo-branca.png" alt="Futura" width={1046} height={344} className="h-10 w-auto" />
          </Link>

          <div className="max-w-[34rem]">
            <span className="inline-flex items-center gap-2 rounded-md bg-white/15 px-3.5 py-1.5 text-[13px] font-semibold uppercase tracking-[0.12em] backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-detalhes" aria-hidden="true" />
              {f.etiqueta}
            </span>
            <h2 className="mt-4 text-[34px] font-extrabold uppercase leading-[1.05] tracking-wider xl:text-[42px]">
              {f.titulo}
            </h2>
            <p className="mt-3 text-lg text-white/90">{f.texto}</p>
          </div>
        </div>
      </aside>

      {/* Espaço do formulário */}
      <div className="relative flex min-h-svh flex-col bg-fundo px-5 py-5 sm:px-8">
        {/* No computador, o topo e o rodapé flutuam nos cantos para o cartão ter a altura toda */}
        <div className="flex items-center justify-between gap-4 lg:absolute lg:inset-x-8 lg:top-5">
          <Link href="/" aria-label="Futura, página inicial" className="lg:invisible">
            <Image src="/img/logo/futura-logo.png" alt="Futura" width={1046} height={344} priority className="h-8 w-auto" />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-primaria hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar ao site
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-5 lg:py-12">
          {/* Cartão compacto: campos e espaços um pouco menores para caber na tela sem rolar */}
          <div className={compacto ? classeCompacta : classeNormal}>
            {children}
          </div>
        </div>

        <p className="text-center text-[13px] text-tinta-suave lg:absolute lg:inset-x-8 lg:bottom-4">
          © 2026 Futura ·{" "}
          <Link href="/ajuda" className="hover:text-secundaria hover:underline">
            Central de ajuda
          </Link>{" "}
          ·{" "}
          <Link href="/acessibilidade" className="hover:text-secundaria hover:underline">
            Acessibilidade
          </Link>
        </p>
      </div>
    </main>
  );
}
