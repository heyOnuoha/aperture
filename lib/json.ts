/** Permissive JSON/HTML extraction that survives fences, preamble, and truncation. */

const tryParse = (s: string): unknown | null => {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
};

/**
 * Extract a JSON object from model output. Handles ```json fences, leading
 * prose, and responses truncated mid-structure (by balancing brackets).
 */
export function extractJSON<T = unknown>(text: string): T {
  let t = (text || "").trim().replace(/^```(?:json)?/i, "").replace(/```$/i, "").trim();
  const start = t.indexOf("{");
  if (start === -1) throw new Error("no json found");
  t = t.slice(start);

  let v = tryParse(t);
  if (v) return v as T;

  const lc = t.lastIndexOf("}");
  if (lc > 0) {
    v = tryParse(t.slice(0, lc + 1));
    if (v) return v as T;
  }

  // Repair truncated output by closing any open strings / brackets.
  const stack: string[] = [];
  let inStr = false;
  let esc = false;
  let out = "";
  for (const ch of t) {
    out += ch;
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{" || ch === "[") stack.push(ch);
    else if (ch === "}" || ch === "]") stack.pop();
  }
  if (inStr) out += '"';
  while (stack.length) out += stack.pop() === "{" ? "}" : "]";
  out = out.replace(/,\s*([\]}])/g, "$1");

  v = tryParse(out);
  if (v) return v as T;
  throw new Error("unparseable json");
}

/** Extract a self-contained HTML document from model output. */
export function extractHTML(text: string): string {
  let s = (text || "").trim().replace(/^```(?:html)?/i, "").replace(/```$/i, "").trim();
  const i = s.search(/<!doctype|<html/i);
  if (i >= 0) s = s.slice(i);
  const j = s.toLowerCase().lastIndexOf("</html>");
  if (j >= 0) s = s.slice(0, j + 7);
  return s;
}
