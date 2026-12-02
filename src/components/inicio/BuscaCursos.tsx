import Link from "next/link";
import Aparecer from "@/components/Aparecer";
import { Search } from "lucide-react";

const categorias = ["Tecnologia", "Negócios", "Comunicação", "Design", "Idiomas"];

export default function BuscaCursos() {
  return (
    <section className="mt-14 bg-secundaria py-16 text-center text-white">
      <Aparecer className="mx-auto max-w-298 px-5">
        <h2 className="text-[30px] font-extrabold uppercase leading-[1.1] tracking-wider">
          O que você quer aprender?
        </h2>
        <p className="mt-2 text-sm uppercase tracking-[0.14em] text-white/90">
          Busque entre os cursos da plataforma
        </p>

        {/* O formulário leva para /cursos?busca=... */}
        <form
          action="/cursos"
          method="get"
          role="search"
          className="mx-auto mt-7 flex max-w-190 items-center gap-3.5 rounded-md bg-white py-2 pl-6.5 pr-2 shadow-[0_10px_30px_rgba(40,0,80,0.25)]"
        >
          <Search className="h-5.5 w-5.5 shrink-0 text-secundaria" aria-hidden="true" />
          <label htmlFor="busca" className="sr-only">
            Buscar curso
          </label>
          <input
            id="busca"
            name="busca"
            type="search"
            placeholder="Ex.: Excel, Python, oratória…"
            className="min-w-0 flex-1 bg-transparent text-[17px] text-tinta outline-none placeholder:text-[#8b88a0]"
          />
          <button
            type="submit"
            className="rounded-md bg-detalhes px-7.5 py-3.25 font-bold text-tinta hover:bg-detalhes-claro"
          >
            Buscar
          </button>
        </form>

        <div className="mt-5.5 flex flex-wrap justify-center gap-3">
          {categorias.map((c) => (
            <Link
              key={c}
              href={`/cursos?categoria=${encodeURIComponent(c)}`}
              className="rounded-md border-[1.5px] border-white/70 px-4.5 py-1.75 text-sm font-medium hover:bg-white hover:text-secundaria"
            >
              {c}
            </Link>
          ))}
        </div>
      </Aparecer>
    </section>
  );
}
