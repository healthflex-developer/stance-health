import { columnLetter, istStamp, quoteSheet, sheetToken, sheetsFetch as fetchSheet } from "@/lib/google-sheets";

const SPREADSHEET_ID = "13xqcvsFYK587vdd430OeH0B6oKAz9Ysfi0djyEOxlOA";

const sheetsFetch = (token: string, path: string, options: RequestInit = {}) =>
  fetchSheet(SPREADSHEET_ID, token, path, options);

type LeadType = "Player" | "Academy";

type TabConfig = {
  title: string;
  prefix: string;
  blankFields: string[];
  keys: [string, string][];
};

const TABS: Record<LeadType, TabConfig> = {
  Player: {
    title: "Player Leads",
    prefix: "PL",
    blankFields: ["submittedAt", "playerName", "mobile"],
    keys: [
      ["leadId", "lead id"],
      ["submittedAt", "date & time"],
      ["leadType", "lead type"],
      ["playerName", "player full name"],
      ["age", "age"],
      ["mobile", "mobile"],
      ["sports", "sport"],
      ["academyName", "academy"],
      ["coach", "coach"],
      ["location", "location"],
      ["leadSource", "lead source"],
      ["status", "status"],
      ["assignedTo", "assigned"],
      ["followUp", "follow-up"],
      ["notes", "notes"],
    ],
  },
  Academy: {
    title: "Academy Leads",
    prefix: "AL",
    blankFields: ["submittedAt", "academyName", "contactPerson", "mobile", "email"],
    keys: [
      ["leadId", "lead id"],
      ["submittedAt", "date & time"],
      ["leadType", "lead type"],
      ["academyName", "academy name"],
      ["sports", "sport"],
      ["contactPerson", "contact person"],
      ["mobile", "mobile"],
      ["email", "email"],
      ["athletes", "athlete"],
      ["location", "location"],
      ["leadSource", "lead source"],
      ["status", "status"],
      ["assignedTo", "assigned"],
      ["followUp", "follow-up"],
      ["notes", "notes"],
    ],
  },
};

export type AcademyLeadInput = {
  leadType: LeadType;
  playerName?: string;
  age?: string;
  coach?: string;
  academyName?: string;
  sports?: string;
  contactPerson?: string;
  mobile?: string;
  email?: string;
  athletes?: string;
  location?: string;
  notes?: string;
  leadSource?: string;
  status?: string;
  submittedAt?: string;
};

function headerMap(row: string[], keys: [string, string][]) {
  const map: Record<string, number> = {};
  row.forEach((cell, index) => {
    const name = String(cell || "").toLowerCase();
    for (const [key, needle] of keys) {
      if (map[key] === undefined && name.includes(needle)) map[key] = index;
    }
  });
  return map;
}

function isBlankLead(row: string[], columns: Record<string, number>, fields: string[]) {
  return fields.every((field) => {
    const index = columns[field];
    return index === undefined || !String(row[index] || "").trim();
  });
}

export async function saveAcademyLead(lead: AcademyLeadInput) {
  const tab = TABS[lead.leadType] || TABS.Academy;
  const token = await sheetToken(SPREADSHEET_ID);
  const title = tab.title;
  const quoted = quoteSheet(title);
  const existing = await sheetsFetch(token, `/values/${encodeURIComponent(`${quoted}!A1:Z400`)}`);
  const rows = existing.values || [];
  let headerIndex = rows.findIndex((row) => {
    const columns = headerMap(row, tab.keys);
    return columns.mobile !== undefined && (columns.playerName !== undefined || columns.academyName !== undefined);
  });
  if (headerIndex < 0) headerIndex = 1;
  const columns = headerMap(rows[headerIndex] || [], tab.keys);
  const width = Math.max(...Object.values(columns), 14) + 1;
  const dataRows = rows.slice(headerIndex + 1);
  const blankOffset = dataRows.findIndex((row) => isBlankLead(row, columns, tab.blankFields));
  const rowNumber = headerIndex + 1 + (blankOffset >= 0 ? blankOffset + 1 : dataRows.length + 1);
  const usedIds = dataRows.reduce((max, row) => {
    const match = String(row[columns.leadId] || "").match(new RegExp(`^${tab.prefix}-(\\d+)$`));
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  const current = blankOffset >= 0 ? dataRows[blankOffset] : [];
  const cells = Array.from({ length: width }, (_, index) => current[index] || "");
  const write = (key: string, value: string | undefined | null) => {
    if (columns[key] === undefined || value === undefined || value === null) return;
    cells[columns[key]] = value;
  };
  write("leadId", `${tab.prefix}-${String(usedIds + 1).padStart(4, "0")}`);
  write("submittedAt", lead.submittedAt || istStamp());
  write("leadType", tab === TABS.Player ? "Player" : "Academy");
  write("playerName", lead.playerName);
  write("age", lead.age);
  write("coach", lead.coach);
  write("academyName", lead.academyName);
  write("sports", lead.sports);
  write("contactPerson", lead.contactPerson);
  write("mobile", lead.mobile);
  write("email", lead.email);
  write("athletes", lead.athletes);
  write("location", lead.location);
  write("leadSource", lead.leadSource || "Website");
  write("status", lead.status || "New");
  write("notes", lead.notes);
  const range = `${quoted}!A${rowNumber}:${columnLetter(width - 1)}${rowNumber}`;
  await sheetsFetch(token, `/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`, {
    method: "PUT",
    body: JSON.stringify({ values: [cells] }),
  });
  return { row: rowNumber, tab: title };
}
