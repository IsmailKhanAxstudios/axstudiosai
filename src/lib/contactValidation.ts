const contactLimits = {
  name: 150,
  email: 254,
  company: 150,
  phone: 40,
  website: 500,
  business: 5000,
  automation: 5000,
  projectSize: 100,
  timeline: 100,
  interest: 100,
  linkedin: 5000,
  instagram: 5000,
  x: 5000,
} as const;

type ContactField = keyof typeof contactLimits;

export const contactFields = Object.keys(contactLimits) as ContactField[];

export function validateContact(input: Record<string, unknown>) {
  const values = {} as Record<ContactField, string>;
  const errors: Partial<Record<ContactField, string>> = {};

  for (const field of contactFields) {
    const value = input[field];
    values[field] = typeof value === "string" ? value.trim() : "";
    if (value !== undefined && typeof value !== "string") {
      errors[field] = "Enter a text value.";
    } else if (typeof value === "string" && value.length > contactLimits[field]) {
      errors[field] = "Use " + contactLimits[field] + " characters or fewer.";
    }
  }

  if (!values.name) errors.name ??= "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email ??= values.email ? "Enter a valid email address." : "Enter your email address.";
  }
  if (values.phone) {
    const digits = values.phone.replace(/\D/g, "").length;
    if (!/^\+?[\d(). -]+$/.test(values.phone) || digits < 7 || digits > 15) {
      errors.phone ??= "Enter a phone number with 7 to 15 digits.";
    }
  }
  if (values.website) {
    try {
      const url = new URL(values.website);
      if (!/^https?:\/\//i.test(values.website) || !url.hostname || url.username || url.password) throw new Error();
    } catch {
      errors.website ??= "Enter a website URL that starts with https:// or http://.";
    }
  }

  return { values, errors };
}
