const WHATSAPP_NUMBER = "421903118569";
const EMAIL = "goolviaztn@gmail.com";

export type Inquiry = { subject: string; fields: Record<string, string> };

// Dopyt si zákazník odošle sám cez WhatsApp alebo email s predvyplneným textom.
// Web ho nikam neposiela, takže nezávisí od žiadnej externej formulárovej služby.
export function inquiryLinks({ subject, fields }: Inquiry) {
  const lines = Object.entries(fields)
    .filter(([, value]) => value.trim())
    .map(([label, value]) => `${label}: ${value.trim()}`);
  const text = [subject, "", ...lines].join("\n");
  return {
    whatsapp: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
    email: `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\r\n"))}`,
  };
}

/** WhatsApp so správou o platenom pláne cesty, voliteľne ku konkrétnemu zápasu. */
export function planUrl(match = "") {
  return inquiryLinks({ subject: "Ahoj, mám záujem o plán cesty za 30 €.", fields: { Zápas: match } }).whatsapp;
}

// Volať priamo v obsluhe odoslania formulára, inak prehliadač nové okno zablokuje.
export function openWhatsApp(inquiry: Inquiry) {
  window.open(inquiryLinks(inquiry).whatsapp, "_blank", "noopener,noreferrer");
}
