import Link from "next/link";
import Aparecer from "@/components/Aparecer";
import CursoCard from "@/components/inicio/CursoCard";
import type { CursoResumo } from "@/types/curso";

export default function CursosDestaque({ cursos }: { cursos: CursoResumo[] }) {
  return (
    <section id="cursos" className="pt-14">
      <div className="mx-auto max-w-298 px-5">
        <Aparecer className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2.5 text-sm uppercase tracking-[0.14em] text-secundaria">Comece por aqui</p>
            <h2 className="text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">
              Cursos em destaque
            </h2>
          </div>
          <Link href="/cursos" className="font-bold text-primaria hover:underline">
            Ver todos os cursos
          </Link>
        </Aparecer>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {cursos.map((curso, i) => (
            <Aparecer key={curso.id} atraso={(i % 2) * 120} className="grid">
              <CursoCard curso={curso} />
            </Aparecer>
          ))}
        </div>
      </div>
    </section>
  );
}
