export type LeadFieldKey =
  | "name"
  | "phone"
  | "email"
  | "website"
  | "address"
  | "whatsapp";

export type LeadFieldMapping = Record<LeadFieldKey, string>;

export interface ParsedLeadFile {
  fileType: "csv" | "xml";
  headers: string[];
  rows: Record<string, string>[];
}

function parseCsvRows(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v.length > 0)) rows.push(row);
  }

  return rows;
}

function parseCsvText(text: string): ParsedLeadFile {
  const matrix = parseCsvRows(text);
  if (matrix.length < 2) {
    throw new Error("CSV file must contain a header row and at least one lead row.");
  }

  const headers = matrix[0].map((h, i) => h || `Column ${i + 1}`);
  const rows = matrix.slice(1).map((cols) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = (cols[i] || "").trim();
    });
    return obj;
  });

  return { fileType: "csv", headers, rows };
}

function collectXmlRecordElements(root: Element): Element[] {
  const direct = Array.from(root.children);
  if (direct.length === 0) return [];

  // Prefer repeating sibling elements that have child elements or attributes
  const counts = new Map<string, Element[]>();
  for (const el of direct) {
    const list = counts.get(el.tagName) || [];
    list.push(el);
    counts.set(el.tagName, list);
  }

  let best: Element[] = [];
  for (const list of counts.values()) {
    if (list.length > best.length) best = list;
  }

  // If root has a single wrapper container (e.g. <leads><lead>...</lead></leads>)
  if (best.length === 1 && best[0].children.length > 0) {
    const nested = collectXmlRecordElements(best[0]);
    if (nested.length > 0) return nested;
  }

  return best;
}

function parseXmlText(text: string): ParsedLeadFile {
  const doc = new DOMParser().parseFromString(text, "text/xml");
  if (doc.querySelector("parsererror")) {
    throw new Error("Invalid XML file. Please check the XML syntax.");
  }

  const records = collectXmlRecordElements(doc.documentElement);
  if (records.length === 0) {
    throw new Error("No lead records found in the XML file.");
  }

  const headerSet = new Set<string>();
  const rows: Record<string, string>[] = [];

  for (const rec of records) {
    const row: Record<string, string> = {};
    for (const attr of Array.from(rec.attributes)) {
      headerSet.add(attr.name);
      row[attr.name] = attr.value.trim();
    }
    for (const child of Array.from(rec.children)) {
      const key = child.tagName;
      headerSet.add(key);
      row[key] = (child.textContent || "").trim();
    }
    if (Object.values(row).some((v) => v.length > 0)) {
      rows.push(row);
    }
  }

  const headers = Array.from(headerSet);
  if (headers.length === 0 || rows.length === 0) {
    throw new Error("Could not extract any fields from XML records.");
  }

  return { fileType: "xml", headers, rows };
}

export async function parseLeadFile(file: File): Promise<ParsedLeadFile> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const text = await file.text();

  if (ext === "csv") return parseCsvText(text);
  if (ext === "xml") return parseXmlText(text);
  throw new Error("Unsupported file type. Please upload a .csv or .xml file.");
}

const HEADER_MATCHERS: Record<LeadFieldKey, RegExp[]> = {
  name: [/^(business_?)?name$/i, /^title$/i, /^company/i, /^lead/i, /^clinic/i, /^doctor/i],
  phone: [/phone/i, /mobile/i, /tel/i, /contact_?no/i, /number/i],
  email: [/e-?mail/i, /mail/i],
  website: [/web(site)?/i, /url/i, /domain/i, /site/i],
  address: [/address/i, /location/i, /street/i, /city/i, /area/i],
  whatsapp: [/whatsapp/i, /wa\.?me/i],
};

export function guessLeadFieldMapping(headers: string[]): LeadFieldMapping {
  const mapping: LeadFieldMapping = {
    name: "",
    phone: "",
    email: "",
    website: "",
    address: "",
    whatsapp: "",
  };

  for (const field of Object.keys(HEADER_MATCHERS) as LeadFieldKey[]) {
    const match = headers.find((h) =>
      HEADER_MATCHERS[field].some((rx) => rx.test(h.trim())),
    );
    if (match) mapping[field] = match;
  }

  // Fallback: if no name column matched, pick the first header
  if (!mapping.name && headers.length > 0) {
    mapping.name = headers[0];
  }

  return mapping;
}
