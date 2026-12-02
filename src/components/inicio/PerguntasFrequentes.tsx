import Link from "next/link";
import { ChevronDown } from "lucide-react";
import Aparecer from "@/components/Aparecer";

// Respostas baseadas em como a plataforma funciona. Revise quando as regras estiverem definidas.
const perguntas = [
  {
    pergunta: "Preciso ter uma conta para fazer os cursos?",
    resposta:
      "Sim. Com a conta, a plataforma guarda as aulas que você já assistiu, as suas notas e os certificados.",
  },
  {
    pergunta: "Posso estudar pelo celular?",
    resposta:
      "Pode. O site se adapta à tela do celular, do tablet e do computador, e o seu progresso é o mesmo em todos.",
  },
  {
    pergunta: "Como funcionam as atividades?",
    resposta:
      "No fim de cada módulo tem questões de múltipla escolha. A correção é automática e a nota aparece assim que você envia.",
  },
  {
    pergunta: "Quando recebo o certificado?",
    resposta:
      "Assim que você conclui todas as aulas e atinge a nota mínima nas atividades. Ele fica disponível em PDF na área do aluno.",
  },
  {
    pergunta: "Como alguém pode conferir se o meu certificado é verdadeiro?",
    resposta:
      "Cada certificado tem um código de validação. Basta digitar esse código na página Validar certificado.",
  },
];

export default function PerguntasFrequentes() {
  return (
    <section id="perguntas-frequentes" className="pt-20">
      <div className="mx-auto grid max-w-298 gap-10 px-5 md:grid-cols-[1fr_1.6fr] md:gap-16">
        <Aparecer>
          <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Dúvidas</p>
          <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">
            Perguntas frequentes
          </h2>
          <p className="mt-3 text-tinta-suave">
            Não encontrou o que procurava? Fale com a gente pela{" "}
            <Link href="/ajuda" className="font-semibold text-primaria hover:underline">
              Central de ajuda
            </Link>
            .
          </p>
        </Aparecer>

        {/* <details> abre e fecha sozinho, sem JavaScript, e funciona com teclado */}
        <div className="grid gap-3">
          {perguntas.map((item, i) => (
            <Aparecer key={item.pergunta} atraso={i * 80}>
              <details className="group rounded-md border-2 border-borda bg-white open:border-secundaria/30">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {item.pergunta}
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-secundaria transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="px-5 pb-4 text-[15px] text-tinta-suave">{item.resposta}</p>
              </details>
            </Aparecer>
          ))}
        </div>
      </div>
    </section>
  );
}
