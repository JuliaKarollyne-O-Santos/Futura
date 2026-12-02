import Image from "next/image";
import Link from "next/link";
import Aparecer from "@/components/Aparecer";

export default function SecaoCertificado() {
  return (
    <section className="pt-20">
      <Aparecer className="mx-auto max-w-298 px-5">
        <div className="grid items-center gap-10 overflow-hidden rounded-lg bg-primaria px-6 py-12 text-white md:grid-cols-[1fr_470px] md:px-14 md:py-13">
          <div>
            <h2 className="text-[30px] font-extrabold uppercase leading-[1.1] tracking-wider">
              Termine o curso com certificado
            </h2>
            <p className="mt-3.5 max-w-140 text-[17px] text-white/90">
              O certificado traz o seu nome, o curso e a carga horária. Ele é liberado automaticamente
              quando você conclui todas as aulas e atinge a nota mínima nas atividades.
            </p>
            <Link
              href="/cadastro"
              className="mt-6.5 inline-block rounded-md bg-detalhes px-7.5 py-3.5 font-bold text-tinta hover:bg-detalhes-claro"
            >
              Criar minha conta
            </Link>
          </div>

          <Image
            src="/img/certificado/certificado-modelo-sem-ass.png"
            alt="Modelo do certificado de conclusão da Futura"
            width={2000}
            height={1414}
            className="w-full rotate-2 rounded-md shadow-[0_18px_40px_rgba(0,20,60,0.35)]"
          />
        </div>
      </Aparecer>
    </section>
  );
}
