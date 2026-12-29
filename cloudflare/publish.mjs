import { blocksHTML } from "../lib/blocks";
import { escaped as e, faqMarkup } from "../lib/managed";
import { dynamicDoc } from "./catalog.mjs";
import { authorized } from "./admin.mjs";
const origin = "https://www.cinemorastudios.agency";
const routes = {
  "/": ["home", "growth", "booking"],
  "/booking": ["booking"],
  "/podcast-distribution": ["podcast", "reels"],
  "/ghostwriting-for-linkedin": ["ghost", "reels"],
};
const safeJson = (v) => JSON.stringify(v).replaceAll("<", "\\u003c");

/**
 * Structured data for a published page.
 *
 * Two audiences read this rather than the prose: search engines deciding
 * whether to show a rich result, and AI assistants deciding what the page
 * authoritatively says. The FAQ blocks an author writes are the most
 * citable thing on the page, so they are mirrored into FAQPage markup
 * instead of being left as plain headings.
 */
function schemaFor(path, data) {
  const url = origin + path;
  const graph = [
    {
      "@type": "Article",
      "@id": url + "#article",
      headline: data.title,
      description: data.description,
      url,
      inLanguage: "en",
      isAccessibleForFree: true,
      author: { "@type": "Person", name: "Iqrar Hussain", url: origin },
      publisher: {
        "@type": "Organization",
        name: "Cinemora Studios",
        url: origin,
      },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Cinemora Studios", item: origin },
        { "@type": "ListItem", position: 2, name: "Journal", item: origin + "/journal" },
        { "@type": "ListItem", position: 3, name: data.title, item: url },
      ],
    },
  ];

  // A faq block carries the question in text and the answer in caption.
  const faqs = (data.blocks || []).filter(
    (b) => b.type === "faq" && !b.hidden && b.text && b.caption,
  );
  if (faqs.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": url + "#faq",
      mainEntity: faqs.map((b) => ({
        "@type": "Question",
        name: b.text,
        acceptedAnswer: { "@type": "Answer", text: b.caption },
      })),
    });
  }

  return safeJson({ "@context": "https://schema.org", "@graph": graph });
}

function article(path, data, preview, listing = "") {
  const title = e(data.title),
    description = e(data.description);
  return new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="' +
      origin +
      path +
      '"><title>' +
      title +
      ' | Cinemora Studios</title><meta name="description" content="' +
      description +
      '"><meta property="og:title" content="' +
      title +
      '"><meta property="og:description" content="' +
      description +
      '"><link rel="stylesheet" href="/journal.css">' +
      // Previews are private and noindex, so they get no structured data.
      (preview
        ? ""
        : '<script type="application/ld+json">' +
          schemaFor(path, data) +
          "</script>") +
      '</head><body><header><a href="/">Cinemora Studios</a><a href="/booking">Book a call ↗</a></header><main><small>' +
      (preview
        ? "Private preview"
        : path.startsWith("/journal")
          ? "Studio journal"
          : "Cinemora Studios") +
      "</small><h1>" +
      title +
      '</h1><p class="lead">' +
      description +
      "</p>" +
      blocksHTML(data.blocks) +
      listing +
      '</main><footer><a href="/">Cinemora Studios</a><a href="/privacy-policy">Privacy & settings</a></footer>' +
      (preview
        ? ""
        : '<div id="consent"></div><script defer src="/journal.js"></script>') +
      "</body></html>",
    {
      headers: {
        "Content-Type": "text/html;charset=UTF-8",
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": preview ? "noindex" : "index,follow",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'self';object-src 'none';frame-ancestors 'none';base-uri 'none'",
      },
    },
  );
}
function rewrite(res, content, main, preview) {
  const page = content[main] || {};
  const rewriter = new HTMLRewriter()
    .on("head", {
      element(el) {
        el.prepend(
          '<script type="application/json" id="studio-content">' +
            safeJson(content) +
            "</script>" +
            (preview
              ? '<meta id="studio-preview" name="robots" content="noindex">'
              : ""),
          { html: true },
        );
      },
    })
    .on("[data-zone]", {
      element(el) {
        const zone = el.getAttribute("data-zone");
        if (page.blocks?.length && (page.placement || "faq") === zone)
          el.setInnerContent(blocksHTML(page.blocks), { html: true });
      },
    })
    .on("[data-copy]", {
      element(el) {
        const [id, key] = el.getAttribute("data-copy").split(".");
        if (content[id]?.[key]) el.setInnerContent(content[id][key]);
      },
    })
    .on("[data-questions]", {
      element(el) {
        if (page.faq)
          el.setInnerContent(faqMarkup(main, page.faq), { html: true });
      },
    });
  if (page.faq) {
    let buf = "";
    rewriter.on('script[type="application/ld+json"]', {
      text(chunk) {
        buf += chunk.text;
        if (!chunk.lastInTextNode) {
          chunk.remove();
          return;
        }
        let result = buf;
        buf = "";
        try {
          const v = JSON.parse(result);
          const faq = v["@graph"]?.find((x) => x["@type"] === "FAQPage");
          if (faq) {
            faq.mainEntity = page.faq.map(([name, text]) => ({
              "@type": "Question",
              name,
              acceptedAnswer: { "@type": "Answer", text },
            }));
            result = safeJson(v);
          }
        } catch {
          /* Preserve unrelated structured data. */
        }
        chunk.replace(result, { html: true });
      },
    });
  }
  if (page.seoTitle)
    rewriter
      .on("title", {
        element(el) {
          el.setInnerContent(page.seoTitle);
        },
      })
      .on("meta", {
        element(el) {
          const key = el.getAttribute("name") || el.getAttribute("property");
          if (
            ["description", "og:description", "twitter:description"].includes(
              key,
            )
          )
            el.setAttribute("content", page.description);
          if (["og:title", "twitter:title"].includes(key))
            el.setAttribute("content", page.seoTitle);
        },
      });
  const out = rewriter.transform(res);
  for (const key of ["etag", "last-modified", "content-length"])
    out.headers.delete(key);
  out.headers.set("Cache-Control", "private, no-store");
  if (preview) {
    out.headers.set("X-Robots-Tag", "noindex");
    out.headers.set(
      "Content-Security-Policy",
      "frame-ancestors 'self'; form-action 'none'",
    );
  }
  return out;
}
export async function publication(req, env, url) {
  const path = url.pathname,
    doc = path.slice(1),
    db = env.INSIGHTS;
  if (req.method !== "GET" && req.method !== "HEAD") return;
  const preview = url.searchParams.get("studioPreview");
  if (path === "/sitemap.xml" || path === "/journal") {
    const { results } = await db
      .prepare(
        "SELECT doc,MAX(rev),stage,json_extract(payload,'$.title') title,json_extract(payload,'$.description') description FROM studio_versions WHERE doc LIKE '%/%' AND stage!='draft' GROUP BY doc HAVING stage='published' ORDER BY modified DESC",
      )
      .all();
    if (path === "/journal")
      return article(
        path,
        {
          title: "Studio journal",
          description: "Ideas and field notes from Cinemora Studios.",
          blocks: [],
        },
        false,
        results
          .filter((x) => x.doc.startsWith("journal/"))
          .map(
            (x) =>
              '<a class="story" href="/' +
              x.doc +
              '"><h2>' +
              e(x.title) +
              " ↗</h2>" +
              e(x.description) +
              "</a>",
          )
          .join(""),
      );
    if (!results.length) return;
    const xml = await (await env.ASSETS.fetch(req)).text();
    return new Response(
      xml.replace(
        "</urlset>",
        results
          .map((x) => "<url><loc>" + origin + "/" + x.doc + "</loc></url>")
          .join("") + "</urlset>",
      ),
      {
        headers: {
          "Content-Type": "application/xml",
          "Cache-Control": "no-cache",
        },
      },
    );
  }
  const dynamic = dynamicDoc(doc);
  const ids = dynamic ? [doc] : routes[path];
  if (!ids) return;
  if (preview && (!ids.includes(preview) || !(await authorized(req, env))))
    return new Response("Preview access required.", {
      status: 403,
      headers: { "Cache-Control": "no-store" },
    });
  const { results } = await db
    .prepare(
      "SELECT doc,MAX(rev),stage,payload FROM studio_versions WHERE doc IN (" +
        ids.map(() => "?").join(",") +
        ") AND (stage!='draft' OR doc=?) GROUP BY doc",
    )
    .bind(...ids, preview || "")
    .all();
  const content = Object.fromEntries(
    results
      .filter((x) => x.stage === "published" || x.doc === preview)
      .map((x) => [x.doc, JSON.parse(x.payload)]),
  );
  if (!preview) {
    for (const item of Object.values(content)) {
      if (item.blocks) item.blocks = item.blocks.filter((b) => !b.hidden);
    }
  }
  if (dynamic)
    return content[doc]
      ? article(path, content[doc], preview)
      : new Response("Page not found.", { status: 404 });
  if (!preview && !Object.keys(content).length) return;
  const clean = new Request(url.origin + path);
  const res = await env.ASSETS.fetch(clean);
  if (!res.ok) return res;
  return rewrite(res, content, ids[0], preview);
}
