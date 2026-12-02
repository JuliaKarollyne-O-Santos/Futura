"use client";

import { useState } from "react";
import { PartyPopper } from "lucide-react";
import { Aviso, Campo, CampoSelecao, CampoTexto, botaoPrimario } from "@/components/ui/formulario";
import { enviarCandidatura } from "@/lib/banco";
import { areas } from "@/lib/catalogo";

type Dados = { nome: string; email: string; area: string; experiencia: string; proposta: string; link: string };
type Erros = Partial<Record<keyof Dados, string>>;

const vazio: Dados = { nome: "", email: "", area: "", experiencia: "", proposta: "", link: "" };
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function FormCandidatura() {
  const [dados, setDados] = useState<Dados>(vazio);
  const [erros, setErros] = useState<Erros>({});
  const [enviado, setEnviado] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState("");

  const mudar =
    (campo: keyof Dados) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setDados((d) => ({ ...d, [campo]: e.target.value }));
      setErros((er) => ({ ...er, [campo]: undefined }));
    };

  const enviar = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const e: Erros = {};
    if (dados.nome.trim().length < 3) e.nome = "Digite seu nome.";
    if (!EMAIL_VALIDO.test(dados.email.trim())) e.email = "Digite um e-mail válido.";
    if (!dados.area) e.area = "Escolha a área do curso.";
    if (dados.experiencia.trim().length < 20) e.experiencia = "Conte um pouco mais (pelo menos 20 caracteres).";
    if (dados.proposta.trim().length < 20) e.proposta = "Descreva o curso em pelo menos 20 caracteres.";
    if (dados.link && !/^https?:\/\/\S+\.\S+/.test(dados.link.trim())) e.link = "O link precisa começar com http:// ou https://";
    setErros(e);
    const primeiro = Object.keys(e)[0];
    if (primeiro) {
      ev.currentTarget.querySelector<HTMLElement>(`#${primeiro}`)?.focus();
      return;
    }
    setFalha("");
    setEnviando(true);
    try {
      await enviarCandidatura({
        nome: dados.nome.trim(),
        email: dados.email.trim(),
        area: dados.area,
        experiencia: dados.experiencia.trim(),
        proposta: dados.proposta.trim(),
        link: dados.link.trim(),
      });
      setEnviado(dados.nome.trim().split(" ")[0]);
      setDados(vazio);
    } catch (err) {
      setFalha(err instanceof Error ? err.message : "Não foi possível enviar a proposta.");
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <div role="status" className="rounded-lg bg-primaria p-8 text-white md:p-10">
        <PartyPopper className="h-12 w-12 text-detalhes" aria-hidden="true" />
        <h2 className="mt-4 text-[26px] font-extrabold uppercase leading-[1.1] tracking-wider">
          Proposta enviada, {enviado}!
        </h2>
        <p className="mt-3 text-[17px] text-white/90">
          Obrigado pelo interesse em ensinar na Futura. Nossa equipe vai ler a sua proposta e responder por e-mail em até 7
          dias úteis.
        </p>
        <button
          type="button"
          onClick={() => setEnviado(null)}
          className="mt-6 rounded-md border-2 border-white/60 px-6 py-3 font-bold hover:border-white"
        >
          Enviar outra proposta
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="grid gap-5 rounded-lg border-2 border-borda bg-white p-6 md:p-9">
      <div>
        <h2 className="text-[22px] font-extrabold uppercase tracking-wider">Envie sua proposta</h2>
        <p className="mt-1 text-sm text-tinta-suave">Campos com * são obrigatórios.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="nome" rotulo="Nome completo" required autoComplete="name" value={dados.nome} onChange={mudar("nome")} erro={erros.nome} />
        <Campo
          id="email"
          rotulo="E-mail"
          type="email"
          required
          autoComplete="email"
          value={dados.email}
          onChange={mudar("email")}
          erro={erros.email}
        />
      </div>

      <CampoSelecao id="area" rotulo="Área do curso" required value={dados.area} onChange={mudar("area")} erro={erros.area}>
        <option value="">Escolha uma área</option>
        {areas.map((a) => (
          <option key={a.valor} value={a.nome}>
            {a.nome}
          </option>
        ))}
        <option value="Outra">Outra</option>
      </CampoSelecao>

      <CampoTexto
        id="experiencia"
        rotulo="Sua experiência"
        required
        rows={4}
        value={dados.experiencia}
        onChange={mudar("experiencia")}
        erro={erros.experiencia}
        dica="Formação, onde trabalha ou trabalhou, se já deu aulas…"
      />
      <CampoTexto
        id="proposta"
        rotulo="Que curso você quer criar?"
        required
        rows={4}
        value={dados.proposta}
        onChange={mudar("proposta")}
        erro={erros.proposta}
        dica="Nome provisório, para quem é e o que o aluno vai aprender."
      />
      <Campo
        id="link"
        rotulo="Link de portfólio ou vídeo (opcional)"
        type="url"
        placeholder="https://"
        value={dados.link}
        onChange={mudar("link")}
        erro={erros.link}
      />

      {falha && <Aviso tipo="erro">{falha}</Aviso>}

      <button type="submit" disabled={enviando} className={botaoPrimario}>
        Enviar proposta
      </button>
    </form>
  );
}
