import crypto from "node:crypto";

// Shared Google Sheets access for the lead forms. Uses the site's service
// account (GOOGLE_SERVICE_ACCOUNT_EMAIL / _PRIVATE_KEY, optional _SUBJECT).
// Each spreadsheet must be shared with that service account as an editor.

export function sheetCredentialsConfigured() {
  return (
    Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim()) &&
    Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim())
  );
}

function privateKey() {
  let key = (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || "").trim();
  // Vercel / dashboard pastes often wrap the PEM in quotes or use literal \n.
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, "\n");
}

async function accessToken(useSubject: boolean) {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = privateKey();
  if (!email || !key) throw new Error("Google sheet credentials are not configured");
  const now = Math.floor(Date.now() / 1000);
  const claim: Record<string, string | number> = {
    iss: email,
    scope: "https://www.googleapis.com/auth/spreadsheets",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };
  if (useSubject && process.env.GOOGLE_SERVICE_ACCOUNT_SUBJECT) {
    claim.sub = process.env.GOOGLE_SERVICE_ACCOUNT_SUBJECT;
  }
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify(claim)).toString("base64url");
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${payload}`);
  const assertion = `${header}.${payload}.${signer.sign(key, "base64url")}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  const body = (await response.json()) as { access_token?: string; error_description?: string; error?: string };
  if (!response.ok || !body.access_token) {
    throw new Error(body.error_description || body.error || "Google auth failed");
  }
  return body.access_token;
}

export async function sheetsFetch(spreadsheetId: string, token: string, path: string, options: RequestInit = {}) {
  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof body === "object" && body && "error" in body
        ? String((body as { error?: { message?: string } }).error?.message || "Google sheet request failed")
        : "Google sheet request failed";
    const error = new Error(message) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return body as { values?: string[][]; spreadsheetId?: string };
}

export async function sheetToken(spreadsheetId: string) {
  try {
    const token = await accessToken(false);
    await sheetsFetch(spreadsheetId, token, "?fields=spreadsheetId");
    return token;
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status !== 403 || !process.env.GOOGLE_SERVICE_ACCOUNT_SUBJECT) throw error;
    return accessToken(true);
  }
}

export function quoteSheet(title: string) {
  return `'${String(title).replace(/'/g, "''")}'`;
}

export function columnLetter(index: number) {
  let value = index + 1;
  let letters = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    letters = String.fromCharCode(65 + remainder) + letters;
    value = Math.floor((value - 1) / 26);
  }
  return letters;
}

/** e.g. "02 Dec 2026, 10:42 IST" */
export function istStamp() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value || "";
  return `${part("day")} ${part("month")} ${part("year")}, ${part("hour")}:${part("minute")} IST`;
}
