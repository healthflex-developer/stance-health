import { columnLetter, istStamp, quoteSheet, sheetToken, sheetsFetch } from "@/lib/google-sheets";

// "Stance Health – Hebbal Waitlist Leads". Share it with the service account
// (GOOGLE_SERVICE_ACCOUNT_EMAIL) as an editor so the site can add rows.
const SPREADSHEET_ID = "1REhs9oOJryM3KDJwweiR52uLsYRB28Gs6BoqpdsBAf4";
const TAB = "Sheet1";

// Columns are matched by header text, so reordering them in the sheet is safe.
const COLUMNS: [keyof HebbalWaitlistLead, string, number][] = [
  ["name", "name", 0],
  ["phone", "phone", 1],
  ["submittedAt", "date", 2],
  ["leadSource", "source", 3],
];

export type HebbalWaitlistLead = {
  name: string;
  phone: string;
  submittedAt: string;
  leadSource: string;
};

export async function saveHebbalWaitlistLead(input: { name: string; phone: string; leadSource?: string }) {
  const lead: HebbalWaitlistLead = {
    name: input.name,
    phone: input.phone,
    submittedAt: istStamp(),
    leadSource: input.leadSource || "Hebbal Landing Page",
  };
  const token = await sheetToken(SPREADSHEET_ID);
  const quoted = quoteSheet(TAB);
  const header = (await sheetsFetch(SPREADSHEET_ID, token, `/values/${encodeURIComponent(`${quoted}!1:1`)}`)).values?.[0] ?? [];
  const index = (needle: string, fallback: number) => {
    const found = header.findIndex((cell) => String(cell || "").toLowerCase().includes(needle));
    return found >= 0 ? found : fallback;
  };
  const positions = COLUMNS.map(([key, needle, fallback]) => [key, index(needle, fallback)] as const);
  const width = Math.max(...positions.map(([, i]) => i)) + 1;
  const row = Array.from({ length: width }, () => "");
  for (const [key, i] of positions) row[i] = lead[key];
  const range = `${quoted}!A:${columnLetter(width - 1)}`;
  // RAW keeps phone numbers as typed and stops any input being read as a formula.
  await sheetsFetch(
    SPREADSHEET_ID,
    token,
    `/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    { method: "POST", body: JSON.stringify({ values: [row] }) },
  );
}
