export type LeadData = {
  name: string;
  email: string;
  interest: string;
  source: string;
  companyName?: string | null;
  companyUrl?: string | null;
  message?: string | null;
  budgetRange?: string | null;
  timeline?: string | null;
  sessionId?: string | null;
};

// ─── Staff notification (bilingual — sent to black42@black42.eu) ─────────────

export function staffNotificationEmail(lead: LeadData): {
  subject: string;
  text: string;
} {
  const date = new Date().toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const row = (label: string, value: string | null | undefined) =>
    value ? `${label.padEnd(12)}${value}\n` : "";

  const block = (lang: "en" | "es") => {
    const isEs = lang === "es";
    return [
      isEs ? "NUEVO CONTACTO" : "NEW LEAD",
      "─".repeat(40),
      "",
      row(isEs ? "Nombre:"    : "Name:",     lead.name),
      row(isEs ? "Email:"     : "Email:",    lead.email),
      row(isEs ? "Interés:"   : "Interest:", lead.interest),
      row(isEs ? "Fuente:"    : "Source:",   lead.source),
      row(isEs ? "Empresa:"   : "Company:",  lead.companyName),
      row(isEs ? "Sitio:"     : "Website:",  lead.companyUrl),
      row(isEs ? "Mensaje:"   : "Message:",  lead.message),
      row(isEs ? "Presupuesto:" : "Budget:", lead.budgetRange),
      row(isEs ? "Plazo:"     : "Timeline:", lead.timeline),
      "",
      row(isEs ? "Recibido:"  : "Received:", date),
      row(isEs ? "Sesión:"    : "Session:",  lead.sessionId ?? "—"),
    ].join("\n");
  };

  return {
    subject: `New Lead — ${lead.name} · ${lead.interest}`,
    text: `${block("en")}\n\n${"═".repeat(40)}\n\n${block("es")}`,
  };
}

// ─── Visitor confirmation (per language — sent to visitor) ───────────────────

export function visitorConfirmationEmail(lang: string): {
  subject: string;
  text: string;
} {
  if (lang === "es") {
    return {
      subject: "Black 42 — recibido.",
      text: [
        "Algo ha llegado hasta nosotros.",
        "",
        "Tus datos han quedado registrados. Si hay compatibilidad,",
        "el arquitecto indicado se pondrá en contacto contigo.",
        "",
        "— Black 42",
      ].join("\n"),
    };
  }

  return {
    subject: "Black 42 — received.",
    text: [
      "Something found its way to us.",
      "",
      "Your details have been noted. If there is a fit,",
      "the right architect will find you.",
      "",
      "— Black 42",
    ].join("\n"),
  };
}
