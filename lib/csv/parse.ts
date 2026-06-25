import { z } from "zod";

export type CsvSource = "generic" | "luma" | "partiful";

export const attendeeRowSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  title: z.string().optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
});

export type AttendeeRow = z.infer<typeof attendeeRowSchema>;

const LUMA_NAME = ["name", "Name", "guest_name", "Guest Name"];
const LUMA_EMAIL = ["email", "Email", "guest_email", "Guest Email"];
const LUMA_TITLE = ["ticket type", "Ticket Type", "Ticket type"];
const LUMA_COMPANY = ["company", "Company"];
const LUMA_PHONE = ["phone number", "Phone number", "Phone Number", "phone"];
const LUMA_STATUS = ["approval status", "Approval status", "Approval Status"];

const PARTIFUL_NAME = ["name", "Name", "Guest name", "Guest Name"];
const PARTIFUL_STATUS = ["rsvp", "RSVP", "status", "Status", "RSVP Status"];

function findColumn(headers: string[], candidates: string[]): string | undefined {
  const lower = headers.map((h) => h.toLowerCase());
  for (const c of candidates) {
    const idx = lower.indexOf(c.toLowerCase());
    if (idx >= 0) return headers[idx];
  }
  return undefined;
}

export function detectCsvSource(headers: string[]): CsvSource {
  const lower = headers.map((h) => h.toLowerCase());
  if (lower.some((h) => h.includes("approval") || h.includes("ticket type"))) {
    return "luma";
  }
  if (lower.some((h) => h.includes("rsvp") || h.includes("going"))) {
    return "partiful";
  }
  return "generic";
}

export function mapCsvRows(
  rows: Record<string, string>[],
  source: CsvSource
): { rows: AttendeeRow[]; errors: string[]; warnings: string[] } {
  if (rows.length === 0) {
    return { rows: [], errors: ["CSV is empty"], warnings: [] };
  }

  const headers = Object.keys(rows[0]);
  const errors: string[] = [];
  const warnings: string[] = [];

  let nameCol = findColumn(headers, ["name", "Name"]);
  let emailCol = findColumn(headers, ["email", "Email"]);

  if (source === "luma") {
    nameCol = findColumn(headers, LUMA_NAME) ?? nameCol;
    emailCol = findColumn(headers, LUMA_EMAIL) ?? emailCol;
  } else if (source === "partiful") {
    nameCol = findColumn(headers, PARTIFUL_NAME) ?? nameCol;
    if (!emailCol) {
      warnings.push(
        "Partiful exports do not include email. Add an email column or upload a supplemental CSV."
      );
    }
  }

  if (!nameCol) errors.push("Missing name column");
  if (!emailCol) errors.push("Missing email column");

  if (errors.length) return { rows: [], errors, warnings };

  const titleCol =
    source === "luma"
      ? findColumn(headers, LUMA_TITLE)
      : findColumn(headers, ["title", "Title", "job title"]);
  const companyCol = findColumn(headers, LUMA_COMPANY.concat(["company", "Company"]));
  const phoneCol = findColumn(headers, LUMA_PHONE);
  const statusCol =
    source === "luma"
      ? findColumn(headers, LUMA_STATUS)
      : findColumn(headers, PARTIFUL_STATUS);

  const parsed: AttendeeRow[] = [];
  const seen = new Set<string>();

  rows.forEach((row, i) => {
    const status = statusCol ? row[statusCol]?.toLowerCase() : "";
    if (statusCol) {
      const skip =
        status.includes("declined") ||
        status.includes("not going") ||
        status.includes("cancelled");
      if (skip) return;
    }

    const email = row[emailCol!]?.trim().toLowerCase();
    const name = row[nameCol!]?.trim();
    if (!name || !email) {
      errors.push(`Row ${i + 2}: missing name or email`);
      return;
    }
    if (seen.has(email)) return;
    seen.add(email);

    const result = attendeeRowSchema.safeParse({
      name,
      email,
      title: titleCol ? row[titleCol]?.trim() : undefined,
      company: companyCol ? row[companyCol]?.trim() : undefined,
      phone: phoneCol ? row[phoneCol]?.trim() : undefined,
    });
    if (result.success) parsed.push(result.data);
    else errors.push(`Row ${i + 2}: ${result.error.message}`);
  });

  return { rows: parsed, errors, warnings };
}
