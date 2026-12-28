const ENDPOINT = "https://formsubmit.co/ajax/noelalmasi52@gmail.com";

// Vráti true len vtedy, keď FormSubmit odoslanie naozaj potvrdí.
// (Pri neaktivovanom formulári odpovie HTTP 200, ale success: "false".)
export async function sendInquiry(fields: Record<string, string>): Promise<boolean> {
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(fields),
    });
    if (!res.ok) return false;
    const data = await res.json();
    return String(data?.success) === "true";
  } catch {
    return false;
  }
}
