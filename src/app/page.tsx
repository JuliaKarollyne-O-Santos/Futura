import BotaoTopo from "@/components/BotaoTopo";
import Avaliacoes from "@/components/inicio/Avaliacoes";
import Banner from "@/components/inicio/Banner";
import BuscaCursos from "@/components/inicio/BuscaCursos";
import ComoFunciona from "@/components/inicio/ComoFunciona";
import CursosDestaque from "@/components/inicio/CursosDestaque";
import NavbarDupla from "@/components/inicio/NavbarDupla";
import PerguntasFrequentes from "@/components/inicio/PerguntasFrequentes";
import Rodape from "@/components/inicio/Rodape";
import SecaoCertificado from "@/components/inicio/SecaoCertificado";
import SecaoSobre from "@/components/inicio/SecaoSobre";
import SecaoTrilhas from "@/components/inicio/SecaoTrilhas";
import Vantagens from "@/components/inicio/Vantagens";
import { avaliacoesExemplo } from "@/lib/avaliacoes-exemplo";
import { cursosExemplo } from "@/lib/cursos-exemplo";

export default function Home() {
  return (
    <>
      <NavbarDupla />
      <main id="conteudo">
        <Banner />
        <BuscaCursos />
        <CursosDestaque cursos={cursosExemplo} />
        <Vantagens />
        <ComoFunciona />
        <SecaoTrilhas />
        <SecaoSobre />
        <Avaliacoes avaliacoes={avaliacoesExemplo} />
        <SecaoCertificado />
        <PerguntasFrequentes />
      </main>
      <Rodape />
      <BotaoTopo />
    </>
  );
}
