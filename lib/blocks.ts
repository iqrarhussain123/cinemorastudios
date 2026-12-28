import { escaped as esc } from "./managed";
export type Block = {
  type: string;
  text: string;
  url?: string;
  caption?: string;
  motion?: string;
  tone?: string;
  align?: string;
  hidden?: boolean;
};
export const tones = ["plain", "sage", "pine", "cream"];
export const motions = ["none", "fade", "rise", "slide", "zoom"];
export const types = [
  "heading",
  "paragraph",
  "quote",
  "button",
  "image",
  "video",
  "statement",
  "metric",
  "faq",
  "callout",
];
export function blocksHTML(blocks: Block[] = [], editor = false) {
  return blocks
    .map((block, i) => {
      if (block.hidden || !types.includes(block.type)) return "";
      const { type } = block,
        t = esc(block.text || ""),
        cap = esc(block.caption || "");
      const raw = block.url || "";
      const url =
        /^(\/(?!\/)|https:\/\/)/.test(raw) && !/[\\\s\x00-\x1f]/.test(raw)
          ? esc(raw)
          : "";
      const media = url.startsWith("/") && url !== "";
      let content = "";
      if (type === "image" && media)
        content = '<img src="' + url + '" alt="' + t + '" loading="lazy">';
      if (type === "video" && media)
        content =
          '<video controls playsinline preload="metadata" aria-label="' +
          t +
          '" src="' +
          url +
          '"></video>';
      if (type === "button" || type === "callout")
        content =
          (type === "callout" ? "<h2>" + cap + "</h2>" : "") +
          '<a class="cs-go" href="' +
          (url || "#") +
          '">' +
          t +
          " ↗</a>";
      if (type === "quote")
        content =
          "<blockquote>" +
          t +
          "</blockquote>" +
          (cap ? "<p>" + cap + "</p>" : "");
      if (type === "heading" || type === "statement")
        content = "<h2>" + t + "</h2>" + (cap ? "<p>" + cap + "</p>" : "");
      if (type === "paragraph") content = "<p>" + t + "</p>";
      if (type === "metric")
        content = "<strong>" + t + "</strong><p>" + cap + "</p>";
      if (type === "faq")
        content =
          "<details><summary>" + t + "</summary><p>" + cap + "</p></details>";
      if (!content && !editor) return "";
      const tone = tones.includes(block.tone || "") ? block.tone : "plain";
      const motion = motions.includes(block.motion || "")
        ? block.motion
        : "none";
      return (
        '<section class="cs-block cs-' +
        tone +
        " cs-" +
        type +
        (block.align === "center" ? " cs-center" : "") +
        '" data-motion="' +
        motion +
        '" data-block="' +
        i +
        '"><div>' +
        (content || "Choose a file") +
        "</div></section>"
      );
    })
    .join("");
}
