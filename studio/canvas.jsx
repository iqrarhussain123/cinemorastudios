import { useRef, useState, useEffect } from "react";
import { blocksHTML } from "../lib/blocks";
const devices = { Desktop: 1320, Tablet: 768, Phone: 390 };
const shell =
  '<!doctype html><html lang="en"><head><link rel="stylesheet" href="/journal.css"></head><body><header><a>Cinemora Studios</a><a>Book a call ↗</a></header><main><small>Private preview</small><h1 data-field="title"></h1><p class="lead" data-field="description"></p><div id="composition"></div></main><footer><a>Cinemora Studios</a><a>Privacy & settings</a></footer></body></html>';
export function Canvas({ data, id, url, custom, select, target, show }) {
  const frame = useRef(null),
    area = useRef(null);
  const [size, resize] = useState([800, 650]),
    [device, choose] = useState(() => (innerWidth < 831 ? "Phone" : "Desktop")),
    [ready, loaded] = useState(0),
    [failed, fail] = useState(false);
  const w = devices[device],
    scale = Math.min(1, (size[0] - 28) / w);
  useEffect(() => {
    const observer = new ResizeObserver(([x]) => {
      if (x.contentRect.width > 40)
        resize([x.contentRect.width, x.contentRect.height]);
    });
    observer.observe(area.current);
    return () => observer.disconnect();
  }, []);
  function init() {
    const doc = frame.current.contentDocument;
    if (!doc || (!custom && !doc.getElementById("studio-preview"))) {
      fail(true);
      return;
    }
    const style = doc.createElement("style");
    style.textContent =
      '.measurement-prompt,.measurement-settings{display:none!important} [data-copy^="' +
      id +
      '."]:hover,[data-field]:hover,[data-block]:hover,[data-questions]:hover,.cms-selected{outline:2px solid #58bb94!important;outline-offset:3px;cursor:pointer}';
    doc.head.append(style);
    doc.addEventListener("submit", (e) => e.preventDefault(), true);
    doc.addEventListener(
      "click",
      (e) => {
        const n = e.target.closest(
          "[data-copy],[data-field],[data-block],[data-questions]",
        );
        if (e.target.closest("a,form,button") || n) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (!n) return;
        if (n.dataset.copy?.startsWith(id + "."))
          select(n.dataset.copy.split(".")[1]);
        else if (
          n.dataset.field &&
          (custom ||
            id === "booking" ||
            (n.dataset.field === "testimonials" && id === "home"))
        )
          select(n.dataset.field);
        else if (n.dataset.block) select("block-" + n.dataset.block);
        else if (n.dataset.questions === id) select("faq");
      },
      true,
    );
    loaded((v) => v + 1);
  }
  useEffect(() => {
    if (!ready || failed) return;
    const el = frame.current,
      doc = el.contentDocument;
    if (custom) {
      doc.querySelector("h1").textContent = data.title;
      doc.querySelector(".lead").textContent = data.description;
      doc.querySelector("#composition").innerHTML = blocksHTML(
        data.blocks,
        true,
      );
    } else {
      function send() {
        el.contentWindow?.postMessage(
          { kind: "studio-draft", page: id, content: data },
          location.origin,
        );
      }
      send();
      const retry = setTimeout(send, 600);
      return () => clearTimeout(retry);
    }
  }, [data, ready, id, custom, failed]);
  useEffect(() => {
    if (!ready || failed) return;
    const t = setTimeout(() => {
      const doc = frame.current?.contentDocument;
      if (!doc) return;
      doc.querySelector(".cms-selected")?.classList.remove("cms-selected");
      const key = target?.key;
      let q =
        id === "growth" ? "#services" : id === "reels" ? ".pd-reel-card" : "";
      if (key) {
        q = key.startsWith("block-")
          ? '[data-block="' + key.slice(6) + '"]'
          : key === "faq"
            ? '[data-questions="' + id + '"]'
            : key === "testimonials"
              ? ".testimonials-section"
              : id === "reels"
                ? '[data-video*="' + key + '"], img[src*="' + key + '-poster"]'
                : '[data-copy="' +
                  id +
                  "." +
                  key +
                  '"],[data-field="' +
                  key +
                  '"]';
      }
      const node =
        q &&
        Array.from(doc.querySelectorAll(q)).find(
          (n) => n.getClientRects().length,
        );
      if (!node) return;
      if (key) node.classList.add("cms-selected");
      const rect = node.getBoundingClientRect();
      if (rect.top < 65 || rect.bottom > doc.documentElement.clientHeight - 30)
        node.scrollIntoView({ block: "center" });
    }, 160);
    return () => clearTimeout(t);
  }, [ready, target, id, failed, show, device]);
  return (
    <div className="canvas">
      <div className="devices">
        <span className="liveDot">Preview</span>
        <div className="switcher">
          {Object.keys(devices).map((k) => (
            <button
              key={k}
              aria-pressed={k === device}
              onClick={() => choose(k)}
            >
              {k}
            </button>
          ))}
        </div>
        <span>{Math.round(scale * 100)}%</span>
      </div>
      <div className="canvasArea" ref={area}>
        {failed ? (
          <p>Preview unavailable. Save your changes and reopen the editor.</p>
        ) : (
          <div
            className="screen"
            style={{ width: w * scale, height: size[1] - 28 }}
          >
            <iframe
              title="Page preview"
              ref={frame}
              onLoad={init}
              src={
                custom
                  ? undefined
                  : url + "?studioPreview=" + encodeURIComponent(id)
              }
              srcDoc={custom ? shell : undefined}
              style={{
                width: w,
                height: (size[1] - 28) / scale,
                transform: "scale(" + scale + ")",
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
