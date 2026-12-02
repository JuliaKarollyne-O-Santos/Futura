// Indicador simples de carregamento, usado enquanto o navegador lê os dados
export default function Carregando({ texto = "Carregando…" }: { texto?: string }) {
  return (
    <div role="status" className="grid place-items-center py-20 text-tinta-suave">
      <span
        aria-hidden="true"
        className="h-10 w-10 animate-spin rounded-full border-4 border-secundaria/20 border-t-secundaria motion-reduce:animate-none"
      />
      <span className="mt-3 text-[15px]">{texto}</span>
    </div>
  );
}
