import Link from "next/link";
import { PartyPopper } from "lucide-react";

// Aparece na sala de aula e nas atividades quando o aluno já concluiu o curso
export default function AvisoConclusao({ nomeCurso }: { nomeCurso: string }) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-4 rounded-lg bg-primaria px-5 py-4 text-white shadow-[0_14px_34px_rgba(0,20,60,0.18)]"
    >
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-white/15">
        <PartyPopper className="h-6 w-6 text-detalhes" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold">Parabéns, você concluiu o curso!</p>
        <p className="text-sm text-white/85">O certificado de {nomeCurso} já está pronto para baixar.</p>
      </div>
      <Link
        href="/aluno/certificados"
        className="rounded-md bg-detalhes px-5 py-2.5 text-sm font-bold text-tinta hover:bg-detalhes-claro"
      >
        Ver certificado
      </Link>
    </div>
  );
}
