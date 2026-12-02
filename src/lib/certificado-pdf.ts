import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { Certificado } from "@/lib/banco-local";

// Gera o certificado em PDF no navegador (A4 deitado), com as cores da Futura.
// Quando o banco estiver conectado, esta mesma função pode rodar no servidor e o PDF
// pode ser salvo no Supabase Storage (campo "link do PDF" da tabela CERTIFICAÇÃO).

const AZUL = rgb(0 / 255, 88 / 255, 180 / 255); // primaria
const AZUL_ESCURO = rgb(11 / 255, 42 / 255, 91 / 255);
const LARANJA = rgb(255 / 255, 162 / 255, 21 / 255); // detalhes
const ROXO = rgb(150 / 255, 64 / 255, 221 / 255); // secundaria
const TINTA = rgb(30 / 255, 27 / 255, 46 / 255);
const CINZA = rgb(85 / 255, 82 / 255, 106 / 255);

/** As fontes padrão do PDF só aceitam caracteres latinos: tira o que não der para escrever */
function limpar(texto: string): string {
  return texto.normalize("NFC").replace(/[^ -ÿ–—‘’“”•]/g, "");
}

function quebrarLinhas(texto: string, fonte: PDFFont, tamanho: number, largura: number): string[] {
  const linhas: string[] = [];
  let atual = "";
  for (const palavra of texto.split(" ")) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (fonte.widthOfTextAtSize(teste, tamanho) > largura && atual) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = teste;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function dataPorExtenso(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

function dataCurta(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR");
}

export async function gerarCertificadoPdf(cert: Certificado): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Certificado - ${limpar(cert.nome_curso)}`);
  pdf.setAuthor("Futura");
  pdf.setSubject(`Código de validação ${cert.codigo}`);

  const pagina = pdf.addPage([841.89, 595.28]);
  const { width: L, height: A } = pagina.getSize();

  const normal = await pdf.embedFont(StandardFonts.Helvetica);
  const negrito = await pdf.embedFont(StandardFonts.HelveticaBold);
  const assinatura = await pdf.embedFont(StandardFonts.TimesRomanBoldItalic);
  const italico = await pdf.embedFont(StandardFonts.TimesRomanItalic);

  // Fundo
  pagina.drawRectangle({ x: 0, y: 0, width: L, height: A, color: rgb(0.99, 0.99, 0.99) });

  // Faixas nos cantos (o caminho SVG usa o topo da página como origem)
  const svg = (caminho: string, cor: ReturnType<typeof rgb>) =>
    pagina.drawSvgPath(caminho, { x: 0, y: A, color: cor });
  svg("M0 0 L240 0 L0 170 Z", AZUL_ESCURO);
  svg("M0 170 L240 0 L258 0 L0 183 Z", LARANJA);
  svg("M0 0 L140 0 L0 100 Z", AZUL);
  svg(`M${L} ${A} L${L - 240} ${A} L${L} ${A - 170} Z`, AZUL_ESCURO);
  svg(`M${L} ${A - 170} L${L - 240} ${A} L${L - 258} ${A} L${L} ${A - 183} Z`, LARANJA);
  svg(`M${L} ${A} L${L - 140} ${A} L${L} ${A - 100} Z`, ROXO);

  // Moldura
  pagina.drawRectangle({
    x: 34,
    y: 34,
    width: L - 68,
    height: A - 68,
    borderColor: rgb(0.78, 0.6, 0.3),
    borderWidth: 1.5,
  });

  const centralizar = (texto: string, y: number, fonte: PDFFont, tamanho: number, cor = TINTA) => {
    const largura = fonte.widthOfTextAtSize(texto, tamanho);
    pagina.drawText(texto, { x: (L - largura) / 2, y, size: tamanho, font: fonte, color: cor });
  };

  // Logo
  try {
    const bytes = await fetch("/img/logo/futura-logo.png").then((r) => r.arrayBuffer());
    const logo = await pdf.embedPng(bytes);
    const altura = 42;
    const largura = (logo.width / logo.height) * altura;
    pagina.drawImage(logo, { x: (L - largura) / 2, y: A - 105, width: largura, height: altura });
  } catch {
    centralizar("FUTURA", A - 95, negrito, 26, ROXO);
  }

  centralizar("CERTIFICADO", A - 175, negrito, 50, AZUL_ESCURO);
  centralizar("DE CONCLUSÃO DE CURSO", A - 200, negrito, 12, LARANJA);
  centralizar("Certificamos que", A - 245, normal, 15, CINZA);

  // Nome do aluno (diminui a fonte se o nome for muito longo)
  const nome = limpar(cert.nome_aluno);
  let tamanhoNome = 40;
  while (assinatura.widthOfTextAtSize(nome, tamanhoNome) > 560 && tamanhoNome > 22) tamanhoNome -= 2;
  centralizar(nome, A - 298, assinatura, tamanhoNome);
  pagina.drawLine({
    start: { x: L / 2 - 270, y: A - 312 },
    end: { x: L / 2 + 270, y: A - 312 },
    thickness: 1.5,
    color: AZUL_ESCURO,
  });

  const texto = limpar(
    `concluiu com êxito o curso de ${cert.nome_curso}, realizado no período de ${dataCurta(cert.data_inicio)} a ` +
      `${dataCurta(cert.data_conclusao)}, com carga horária de ${cert.carga_horaria} horas, ` +
      `cumprindo todas as aulas e atingindo a nota mínima em todas as atividades.`
  );
  quebrarLinhas(texto, normal, 14, 560).forEach((linha, i) => centralizar(linha, A - 345 - i * 21, normal, 14));

  // Assinaturas
  const linhaAssinatura = (centroX: number, nomeAssinatura: string, cargo: string) => {
    const n = limpar(nomeAssinatura);
    const larguraNome = italico.widthOfTextAtSize(n, 17);
    pagina.drawText(n, { x: centroX - larguraNome / 2, y: 118, size: 17, font: italico, color: TINTA });
    pagina.drawLine({ start: { x: centroX - 115, y: 110 }, end: { x: centroX + 115, y: 110 }, thickness: 1, color: TINTA });
    const larguraCargo = negrito.widthOfTextAtSize(cargo, 11);
    pagina.drawText(cargo, { x: centroX - larguraCargo / 2, y: 94, size: 11, font: negrito, color: TINTA });
  };
  linhaAssinatura(L / 2 - 190, cert.professor, "Professor responsável");
  linhaAssinatura(L / 2 + 190, "Futura", "Coordenação de ensino");

  // Código de validação
  const origem = typeof window !== "undefined" ? window.location.origin : "";
  centralizar(`Emitido em ${dataPorExtenso(cert.data_conclusao)}`, 66, normal, 9.5, CINZA);
  centralizar(
    `Código de validação: ${cert.codigo}  •  Confira em ${origem}/validar-certificado`,
    52,
    negrito,
    9.5,
    AZUL_ESCURO
  );

  return pdf.save();
}

/** Gera o PDF e faz o navegador baixar o arquivo */
export async function baixarCertificado(cert: Certificado) {
  const bytes = await gerarCertificadoPdf(cert);
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const nomeArquivo = cert.nome_curso
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  link.href = url;
  link.download = `certificado-${nomeArquivo}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
