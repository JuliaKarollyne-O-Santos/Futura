import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { scriptPreferencias } from "@/lib/acessibilidade-script";
import "./tema-futura.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Futura",
  description:
    "Cursos online com aulas em vídeo, atividades corrigidas na hora e certificado de conclusão.",
  // Ícone que aparece na aba do navegador e nos favoritos
  icons: {
    icon: "/img/logo/favicon.ico",
    shortcut: "/img/logo/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: o script abaixo coloca as preferências de acessibilidade
    // (data-fonte, data-contraste…) no <html> antes de o React assumir a página
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptPreferencias }} />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#conteudo"
          className="sr-only z-[100] rounded-md bg-detalhes px-5 py-3 font-bold text-tinta focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Pular para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
