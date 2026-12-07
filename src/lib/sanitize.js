import sanitizeHtmlLib from "sanitize-html";

const ALLOWED_TAGS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "sub",
  "sup",
  "blockquote",
  "pre",
  "code",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "figure",
  "figcaption",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "div",
  "span",
];

export function sanitizeHtml(dirty) {
  if (!dirty || typeof dirty !== "string") return "";
  return sanitizeHtmlLib(dirty, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      "*": ["class"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href", "src"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const next = { ...attribs };
        if (next.target === "_blank") {
          next.rel = "noopener noreferrer nofollow";
        }
        return { tagName, attribs: next };
      },
    },
  });
}

export function stripHtml(html) {
  if (!html || typeof html !== "string") return "";
  return sanitizeHtmlLib(html, { allowedTags: [], allowedAttributes: {} })
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeCsvCell(value) {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function escapeRegex(value) {
  return String(value ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function cleanStepText(val, isDetail = false) {
  let out = String(val || "")
    .replace(/&lt;br\s*\/?&gt;/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;|&rsquo;|&lsquo;|â€™|â€˜/g, "'")
    .replace(/&ndash;|â€“/g, "–")
    .replace(/&mdash;|â€”/g, "—")
    .replace(/&bull;|â€¢/g, "•")
    .replace(/&quot;|&rdquo;|&ldquo;|â€œ|â€\x9d|â€(?=\s|$|[.,;:!?])/g, '"')
    .replace(/&nbsp;|Â/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (isDetail) {
    out = out
      .replace(/\.([a-z])\1{3,}.*$/i, ".")
      .replace(/\.([A-Z])/g, ". $1");
  }
  return out;
}

export function parseMemberDetails(member) {
  const rawRole = cleanStepText(
    member?.subname || member?.designation || member?.category || "",
    false
  )
    .replace(/\t+/g, " ")
    .trim();
  const tag =
    cleanStepText(member?.classification || member?.designation || "", false).trim() ||
    cleanStepText(member?.category || "HHC Member", false).trim();
  const company = cleanStepText(member?.company || "", false).trim();
  const city = cleanStepText(member?.locationCity || "", false).trim();

  return { role: rawRole, tag, company, city };
}

export function cleanBioParagraphs(rawHtml) {
  if (!rawHtml) return [];
  const normalized = String(rawHtml)
    .replace(/<\/p>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n");
  return normalized
    .split(/\n+/)
    .map((line) => cleanStepText(line, false).trim())
    .filter(Boolean);
}

/** Strip raw HTML tags/entities from testimonial quotes and format role separators. */
export function cleanTestimonialText(rawText, isRole = false) {
  if (!rawText) return "";
  const prepared = isRole
    ? String(rawText).replace(/&lt;br\s*\/?&gt;|<br\s*\/?>/gi, " · ")
    : String(rawText);
  return cleanStepText(prepared, false)
    .replace(/\s+([.,!?;:])/g, "$1")
    .trim();
}
