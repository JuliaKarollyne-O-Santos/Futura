import Image from "next/image";
import Link from "next/link";

const colunas = [
  {
    titulo: "Plataforma",
    links: [
      { texto: "Cursos", href: "/cursos" },
      { texto: "Como funciona", href: "/#como-funciona" },
      { texto: "Certificados", href: "/validar-certificado" },
    ],
  },
  {
    titulo: "Sua conta",
    links: [
      { texto: "Entrar", href: "/login" },
      { texto: "Criar conta", href: "/cadastro" },
      { texto: "Meus cursos", href: "/aluno" },
    ],
  },
  {
    titulo: "Projeto",
    links: [
      { texto: "Sobre a Futura", href: "/#sobre" },
      { texto: "Repositório no GitHub", href: "https://github.com/" },
      { texto: "Contato", href: "/contato" },
    ],
  },
];

export default function Rodape() {
  return (
    <footer className="mt-22 bg-cinza text-white">
      <div className="mx-auto grid max-w-298 gap-10 px-5 pb-10 pt-13 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label="Futura, página inicial">
            <Image
              src="/img/logo/futura-logo-fundo-escuro.png"
              alt="Futura"
              width={1046}
              height={344}
              className="h-13.5 w-auto"
            />
          </Link>
          <p className="mt-3.5 max-w-xs text-[15px] text-[#dedede]">
            Plataforma de ensino a distância com cursos em vídeo, atividades e certificado. Projeto
            acadêmico.
          </p>
        </div>

        {colunas.map((coluna) => (
          <div key={coluna.titulo}>
            <h4 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-detalhes">
              {coluna.titulo}
            </h4>
            <ul className="mt-3.5 grid gap-2.5">
              {coluna.links.map((link) => (
                <li key={link.texto}>
                  <Link href={link.href} className="text-[15px] text-[#e6e6e6] hover:text-white">
                    {link.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="border-t border-white/15 py-4.5 text-center text-sm text-[#cfcfcf]">
        © 2026 Futura
      </p>
    </footer>
  );
}
