import "server-only";

import sanitizeHtml from "sanitize-html";

/**
 * Curăță HTML-ul venit din editorul de conținut. Permite doar ce poate produce
 * editorul (text formatat, titluri, liste, citate, linkuri, imagini).
 */
export function sanitizeNoutateHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "a",
      "h2",
      "h3",
      "ul",
      "ol",
      "li",
      "blockquote",
      "code",
      "pre",
      "hr",
      "img",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesAppliedToAttributes: ["href", "src"],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs:
          attribs.target === "_blank"
            ? { ...attribs, rel: "noopener noreferrer" }
            : attribs,
      }),
    },
  }).trim();
}

/** `true` dacă HTML-ul nu conține text sau imagini (editor gol). */
export function isEmptyNoutateHtml(html: string) {
  return !/<img\b/i.test(html) && !html.replace(/<[^>]+>|&nbsp;|\s/g, "");
}
