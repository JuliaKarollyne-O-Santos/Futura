export default function BarraProgresso({ percentual, rotulo }: { percentual: number; rotulo?: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">{rotulo ?? "Seu progresso"}</span>
        <span className="font-bold text-secundaria">{percentual}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={percentual}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={rotulo ?? "Seu progresso"}
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-secundaria/12"
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-secundaria to-primaria transition-[width] duration-500"
          style={{ width: `${percentual}%` }}
        />
      </div>
    </div>
  );
}
