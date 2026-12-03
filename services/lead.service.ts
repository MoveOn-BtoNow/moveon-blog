import type { Lead, ResultadoEnvioLead } from "@/interfaces/lead";

/** Caixa de entrada que recebe os leads das landing pages. */
export const DESTINO_LEADS = "marketing@moveon.consulting";

/** Rota do próprio site que repassa o lead para a Lambda de e-mail (AWS SES). Ver app/(landing)/envio-lead/route.ts. */
const URL_ENVIO_LEAD = "/envio-lead";

/** Evita que o conteúdo digitado pelo visitante seja interpretado como HTML no e-mail. */
function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Monta o corpo HTML do e-mail com os campos do lead em tabela. */
function montarCorpoEmail(lead: Lead): string {
  const linhas = [...lead.campos, { rotulo: "Origem", valor: lead.origem }]
    .map(
      (campo) =>
        `<tr><td style="padding:10px 14px;border:1px solid #e5e5e5;background:#f7f7f7;font-weight:bold;white-space:nowrap">${escaparHtml(campo.rotulo)}</td>` +
        `<td style="padding:10px 14px;border:1px solid #e5e5e5;white-space:pre-wrap">${escaparHtml(campo.valor || "-")}</td></tr>`,
    )
    .join("");
  return `<html><body style="font-family:Arial,sans-serif;color:#171717">
<h2 style="margin:0 0 6px">Novo lead pelo site MOVE.ON</h2>
<p style="margin:0 0 18px;color:#666">${escaparHtml(lead.assunto)}</p>
<table style="border-collapse:collapse;font-size:14px">${linhas}</table>
<p style="margin-top:18px;color:#666;font-size:13px">Responda diretamente para: ${escaparHtml(lead.email || "-")}</p>
</body></html>`;
}

/** Envia o lead por e-mail (rota do site → Lambda da MOVE.ON → AWS SES). */
export async function enviarLead(lead: Lead): Promise<ResultadoEnvioLead> {
  try {
    const resposta = await fetch(URL_ENVIO_LEAD, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject: lead.assunto, body: montarCorpoEmail(lead) }),
    });
    return resposta.ok ? "enviado" : "falha";
  } catch {
    return "falha";
  }
}

/** Abre o programa de e-mail do visitante com o lead preenchido, para que ele nunca se perca. */
export function abrirEmailComLead(lead: Lead): void {
  const linhas = [...lead.campos.map((c) => `${c.rotulo}: ${c.valor || "-"}`), `Origem: ${lead.origem}`];
  const href = `mailto:${DESTINO_LEADS}?subject=${encodeURIComponent(lead.assunto)}&body=${encodeURIComponent(linhas.join("\n"))}`;
  window.location.href = href;
}
