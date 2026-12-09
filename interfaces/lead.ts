/** Um par rótulo/valor enviado no e-mail do lead. */
export interface CampoLead {
  rotulo: string;
  valor: string;
}

/** Lead captado em uma landing page. */
export interface Lead {
  assunto: string;
  origem: string;
  /** E-mail do visitante, usado como "responder para". */
  email: string;
  campos: CampoLead[];
}

/**
 * - `enviado`: o serviço de e-mail aceitou o lead.
 * - `falha`: não foi possível enviar automaticamente.
 */
export type ResultadoEnvioLead = "enviado" | "falha";
