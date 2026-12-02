"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Aviso, Campo, CampoSelecao, CampoTexto, botaoPrimario } from "@/components/ui/formulario";
import { enviarMensagem, useSessao } from "@/lib/banco";

const assuntos = ["Dúvida sobre um curso", "Problema técnico", "Certificado", "Minha conta", "Sugestão", "Outro"];
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Dados = { nome: string; email: string; assunto: string; mensagem: string };
type Erros = Partial<Record<keyof Dados, string>>;

export default function FormContato() {
  const { usuario } = useSessao();
  // Quem está logado já vem com nome e e-mail preenchidos (até começar a digitar)
  const [editado, setEditado] = useState<Partial<Dados>>({});
  const dados: Dados = {
    nome: editado.nome ?? usuario?.nome ?? "",
    email: editado.email ?? usuario?.email ?? "",
    assunto: editado.assunto ?? "",
    mensagem: editado.mensagem ?? "",
  };
  const [erros, setErros] = useState<Erros>({});
  const [enviada, setEnviada] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState("");

  const mudar =
    (campo: keyof Dados) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setEditado((d) => ({ ...d, [campo]: e.target.value }));
      setErros((er) => ({ ...er, [campo]: undefined }));
      setEnviada(false);
    };

  const enviar = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const e: Erros = {};
    if (dados.nome.trim().length < 2) e.nome = "Digite seu nome.";
    if (!EMAIL_VALIDO.test(dados.email.trim())) e.email = "Digite um e-mail válido para podermos responder.";
    if (!dados.assunto) e.assunto = "Escolha um assunto.";
    if (dados.mensagem.trim().length < 10) e.mensagem = "Escreva sua mensagem (pelo menos 10 caracteres).";
    setErros(e);
    const primeiro = Object.keys(e)[0];
    if (primeiro) {
      ev.currentTarget.querySelector<HTMLElement>(`#${primeiro}`)?.focus();
      return;
    }
    setFalha("");
    setEnviando(true);
    try {
      await enviarMensagem({
        nome: dados.nome.trim(),
        email: dados.email.trim(),
        assunto: dados.assunto,
        mensagem: dados.mensagem.trim(),
      });
      setEnviada(true);
      setEditado({ nome: dados.nome, email: dados.email });
    } catch (err) {
      setFalha(err instanceof Error ? err.message : "Não foi possível enviar a mensagem.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} noValidate className="grid gap-5 rounded-lg border-2 border-borda bg-white p-6 md:p-9">
      <div>
        <h2 className="text-[22px] font-extrabold uppercase tracking-wider">Envie sua mensagem</h2>
        <p className="mt-1 text-sm text-tinta-suave">Campos com * são obrigatórios.</p>
      </div>

      {enviada && (
        <Aviso tipo="sucesso">
          <strong>Mensagem enviada!</strong> Vamos responder no e-mail {dados.email} em até 2 dias úteis.
        </Aviso>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Campo id="nome" rotulo="Nome" required autoComplete="name" value={dados.nome} onChange={mudar("nome")} erro={erros.nome} />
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

      <CampoSelecao id="assunto" rotulo="Assunto" required value={dados.assunto} onChange={mudar("assunto")} erro={erros.assunto}>
        <option value="">Escolha um assunto</option>
        {assuntos.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </CampoSelecao>

      <CampoTexto
        id="mensagem"
        rotulo="Mensagem"
        required
        rows={6}
        maxLength={2000}
        value={dados.mensagem}
        onChange={mudar("mensagem")}
        erro={erros.mensagem}
        dica={`${dados.mensagem.length}/2000 caracteres`}
      />

      {falha && <Aviso tipo="erro">{falha}</Aviso>}

      <button type="submit" disabled={enviando} className={botaoPrimario}>
        <Send className="h-4.5 w-4.5" aria-hidden="true" />
        Enviar mensagem
      </button>
    </form>
  );
}
