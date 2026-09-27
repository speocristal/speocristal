"use server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_MINUTES = 5;

export type ContactFormState =
  | {
      error?: string;
      fieldErrors?: Partial<Record<"nume" | "email" | "mesaj", string>>;
      success?: boolean;
      values?: { nume: string; email: string; mesaj: string };
    }
  | undefined;

function parseContactForm(formData: FormData) {
  const honeypot = String(formData.get("website") ?? "").trim();
  const values = {
    nume: String(formData.get("nume") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    mesaj: String(formData.get("mesaj") ?? "").trim(),
  };

  const fieldErrors: NonNullable<ContactFormState>["fieldErrors"] = {};

  if (honeypot) {
    return { values, fieldErrors, hasErrors: true, honeypot: true };
  }

  if (values.nume.length < 2) {
    fieldErrors.nume = "Introdu numele (minim 2 caractere).";
  } else if (values.nume.length > 120) {
    fieldErrors.nume = "Numele este prea lung.";
  }

  if (!values.email || !EMAIL_RE.test(values.email)) {
    fieldErrors.email = "Introdu o adresă de email validă.";
  } else if (values.email.length > 254) {
    fieldErrors.email = "Emailul este prea lung.";
  }

  if (values.mesaj.length < 10) {
    fieldErrors.mesaj = "Mesajul trebuie să aibă cel puțin 10 caractere.";
  } else if (values.mesaj.length > 5000) {
    fieldErrors.mesaj = "Mesajul este prea lung (max. 5000 caractere).";
  }

  return {
    values,
    fieldErrors,
    hasErrors: Object.keys(fieldErrors).length > 0,
    honeypot: false,
  };
}

export async function submitContactForm(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const parsed = parseContactForm(formData);

  if (parsed.honeypot) {
    return { success: true };
  }

  if (parsed.hasErrors) {
    return { fieldErrors: parsed.fieldErrors, values: parsed.values };
  }

  let createServiceClient: typeof import("@/lib/supabase/service").createServiceClient;
  try {
    ({ createServiceClient } = await import("@/lib/supabase/service"));
  } catch {
    return {
      error:
        "Formularul nu este configurat pe server. Scrie-ne la speocristal@gmail.com.",
      values: parsed.values,
    };
  }

  const supabase = createServiceClient();

  const since = new Date(Date.now() - RATE_LIMIT_MINUTES * 60 * 1000).toISOString();
  const { count } = await supabase
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("email", parsed.values.email)
    .gte("created_at", since);

  if (count && count > 0) {
    return {
      error: `Ai trimis deja un mesaj recent. Încearcă din nou peste câteva minute sau scrie la speocristal@gmail.com.`,
      values: parsed.values,
    };
  }

  const { data: inserted, error: insertError } = await supabase
    .from("contact_messages")
    .insert({
      nume: parsed.values.nume,
      email: parsed.values.email,
      mesaj: parsed.values.mesaj,
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    return {
      error: "Nu am putut salva mesajul. Încearcă din nou sau folosește emailul direct.",
      values: parsed.values,
    };
  }

  const { error: fnError } = await supabase.functions.invoke("send-contact-email", {
    body: { id: inserted.id },
  });

  if (fnError) {
    return {
      error:
        "Mesajul a fost înregistrat, dar notificarea prin email a eșuat. Te contactăm manual — mulțumim pentru răbdare.",
      values: parsed.values,
    };
  }

  return { success: true };
}
