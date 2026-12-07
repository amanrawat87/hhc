import { stripHtml } from "@/lib/sanitize";

const HTML_OR_BBCODE_RE =
  /<\s*\/?\s*[a-z][^>]*>|\[url\s*=|\[\/url\]|\[link\s*=|javascript:/i;

const URL_RE = /(?:https?:\/\/|www\.)\S+/i;

const SPAM_PHRASE_RE =
  /\b(?:buy\s+generic|priligy|viagra|cialis|levitra|kamagra|online\s+casino|poker\s+bonus|crypto\s+wallet|seo\s+service|buy\s+backlinks|malignant\s+pleural\s+effusion|enhanceyourlife\.mom)\b/i;

const DISPOSABLE_DOMAINS = new Set([
  "mailsphere.xyz",
  "mailinator.com",
  "yopmail.com",
  "guerrillamail.com",
  "tempmail.com",
  "10minutemail.com",
  "sharklasers.com",
  "trashmail.com",
  "dispostable.com",
]);

/** Clean plain-text input while preserving line breaks cleanly. */
export function sanitizePlainText(value) {
  if (!value || typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => stripHtml(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Detect automated bot submissions, HTML anchor spam, disposable emails, and link injection. */
export function detectSpamSubmission({
  identityFields = [],
  bodyFields = [],
  email = "",
  honeypot = "",
  startedAt,
  allowBodyUrls = false,
} = {}) {
  if (String(honeypot || "").trim().length > 0) {
    return { isSpam: true, silentDrop: true, reason: "honeypot" };
  }

  if (startedAt !== undefined && startedAt !== null && startedAt !== "") {
    const startedMs = Number(startedAt);
    if (Number.isFinite(startedMs) && Date.now() - startedMs < 850) {
      return { isSpam: true, silentDrop: true, reason: "submitted too quickly" };
    }
  }

  const normalizedEmail = String(email || "").trim().toLowerCase();
  const emailDomain = normalizedEmail.includes("@")
    ? normalizedEmail.split("@").pop()
    : "";
  if (emailDomain && DISPOSABLE_DOMAINS.has(emailDomain)) {
    return {
      isSpam: true,
      silentDrop: false,
      reason: "Please use a valid business or personal email address.",
    };
  }

  const allTexts = [...identityFields, ...bodyFields].map((v) => String(v || ""));
  for (const text of allTexts) {
    if (HTML_OR_BBCODE_RE.test(text)) {
      return {
        isSpam: true,
        silentDrop: false,
        reason: "HTML tags and embedded links are not allowed.",
      };
    }
    if (SPAM_PHRASE_RE.test(text)) {
      return {
        isSpam: true,
        silentDrop: false,
        reason: "Submission blocked due to prohibited promotional content.",
      };
    }
  }

  for (const field of identityFields) {
    if (URL_RE.test(String(field || ""))) {
      return {
        isSpam: true,
        silentDrop: false,
        reason: "URLs are not allowed in name, company, city, or subject fields.",
      };
    }
  }

  if (!allowBodyUrls) {
    for (const field of bodyFields) {
      if (URL_RE.test(String(field || ""))) {
        return {
          isSpam: true,
          silentDrop: false,
          reason: "Website links are not allowed inside enquiry messages.",
        };
      }
    }
  }

  return { isSpam: false };
}
