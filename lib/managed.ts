export const escaped = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export function faqMarkup(
  page: string,
  items: ReadonlyArray<readonly [string, string]>,
) {
  return items
    .map(([q, a], i) =>
      page === "home"
        ? "<details " +
          (i === 0 ? "open " : "") +
          'name="faq-item"><summary><span>' +
          escaped(q) +
          '</span><span class="faq-toggle" aria-hidden="true"></span></summary><div class="faq-answer"><div><p>' +
          escaped(a) +
          "</p></div></div></details>"
        : "<details><summary>" +
          escaped(q) +
          '<span aria-hidden="true">+</span></summary><p>' +
          escaped(a) +
          "</p></details>",
    )
    .join("");
}
