/**
 * Encaminha o lead das landing pages para a Lambda de e-mail (AWS SES).
 * A chamada parte do servidor porque a Lambda não libera CORS para o navegador.
 */
const URL_ENVIO_EMAIL = "https://guw2iwhexvtxm6yxmztewqir3m0vwqrs.lambda-url.us-east-2.on.aws/";
const DESTINO_LEADS = "marketing@moveon.consulting";
const REMETENTE_LEADS = "suporte@moveon-club.com";
const LIMITE_CORPO = 50_000;

interface EnvioLead {
  subject?: unknown;
  body?: unknown;
}

export async function POST(requisicao: Request): Promise<Response> {
  let dados: EnvioLead;
  try {
    dados = (await requisicao.json()) as EnvioLead;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const assunto = typeof dados.subject === "string" ? dados.subject.slice(0, 200) : "";
  const corpo = typeof dados.body === "string" ? dados.body : "";
  if (!assunto || !corpo || corpo.length > LIMITE_CORPO) {
    return Response.json({ ok: false }, { status: 400 });
  }

  try {
    const resposta = await fetch(URL_ENVIO_EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // Destinatário e remetente fixos no servidor: a rota não envia e-mail para endereços arbitrários.
      body: JSON.stringify({ recipientEmail: DESTINO_LEADS, senderEmail: REMETENTE_LEADS, subject: assunto, body: corpo }),
    });
    return Response.json({ ok: resposta.ok }, { status: resposta.ok ? 200 : 502 });
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }
}
