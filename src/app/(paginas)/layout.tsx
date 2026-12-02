import BotaoTopo from "@/components/BotaoTopo";
import NavbarDupla from "@/components/inicio/NavbarDupla";
import Rodape from "@/components/inicio/Rodape";

// Estrutura comum das páginas internas: a mesma navbar e o mesmo rodapé da tela inicial.
// (A pasta "(paginas)" só agrupa as rotas; ela não aparece no endereço.)
export default function LayoutPaginas({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavbarDupla />
      <main id="conteudo">{children}</main>
      <Rodape />
      <BotaoTopo />
    </>
  );
}
