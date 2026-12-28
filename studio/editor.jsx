import { useState, useRef, useEffect } from "react";
import { Canvas } from "./canvas";
import { Composer } from "./composer";
function timeNow() {
  return Date.now();
}
function group(k) {
  return k.startsWith("part_")
    ? k.split("_")[1]
    : k === "faq" || k === "testimonials"
      ? k
      : "main";
}
export function Editor({
  Field,
  Items,
  file,
  name,
  tab,
  index,
  id,
  data,
  live,
  dirty,
  history,
  save,
  open,
  url,
  custom,
  status,
  busy,
  title,
  set,
  close,
}) {
  const [panel, view] = useState("Content"),
    [show, toggle] = useState(false),
    [target, point] = useState(),
    [active, activate] = useState(0),
    [search, query] = useState("");
  const [past, back] = useState([]),
    [future, forward] = useState([]),
    [last, stamp] = useState({});
  const inspector = useRef(null),
    review = useRef(null);
  function focus(key) {
    point({ key });
  }
  function select(key) {
    toggle(false);
    query("");
    if (key.startsWith("block-")) {
      view("Sections");
      activate(+key.slice(6));
    } else view("Content");
    focus(key);
    requestAnimationFrame(() => {
      const node = inspector.current?.querySelector(
        '[data-inspect="' + key + '"]',
      );
      if (!node) return;
      const details = node.closest("details");
      if (details) details.open = true;
      node.scrollIntoView({ block: "center" });
      node.querySelector("input,textarea")?.focus({ preventScroll: true });
    });
  }
  function replace(next, key) {
    if (!key || last.key !== key || timeNow() - last.time > 700)
      back([...past.slice(-59), data]);
    stamp({ key, time: timeNow() });
    forward([]);
    set(next);
  }
  function update(k, v) {
    replace({ ...data, [k]: v }, typeof v === "string" ? k : null);
  }
  function move(redo) {
    if (busy) return;
    const stack = redo ? future : past;
    if (!stack.length) return;
    stamp({});
    (redo ? forward : back)(stack.slice(0, -1));
    (redo ? back : forward)([...(redo ? past : future), data]);
    set(stack.at(-1));
  }
  useEffect(() => {
    const keydown = (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!busy) save("draft");
      }
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        move(e.shiftKey);
      }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });
  const groups = {};
  for (const [k, v] of Object.entries(data)) {
    if (
      ["blocks", "placement", "seoTitle"].includes(k) ||
      (!custom && k === "description")
    )
      continue;
    if (
      search &&
      !(k + " " + name(k) + " " + JSON.stringify(v))
        .toLowerCase()
        .includes(search.toLowerCase())
    )
      continue;
    (groups[group(k)] ??= []).push(k);
  }
  const sections = [
    "Content",
    ...(data.blocks ? ["Sections"] : []),
    ...("description" in data ? ["SEO"] : []),
    "History",
  ];
  const field = (k) => {
    const v = data[k],
      label = k.startsWith("part_") ? "Copy " + k.split("_").at(-1) : name(k);
    return (
      <div key={k} data-inspect={k} onFocus={() => focus(k)}>
        {Array.isArray(v) ? (
          <Items
            list={v}
            set={(value) => update(k, value)}
            file={file}
            type={k === "faq" ? "faq" : "testimonial"}
          />
        ) : k === "video" || id === "reels" ? (
          <>
            {id === "reels" && (
              <a
                className="reelThumb"
                target="_blank"
                rel="noreferrer"
                href={"/assets/shared/reels/" + k + ".mp4"}
              >
                <img
                  alt=""
                  loading="lazy"
                  src={"/assets/shared/reels/" + k + "-poster.webp"}
                />
                Play original ↗
              </a>
            )}
            {file(label, true, v, (t) => update(k, t))}
          </>
        ) : (
          <Field
            label={label}
            long={
              ["intro", "description", "quote"].includes(k) ||
              (index.defaults[id]?.[k] || "").length > 58
            }
            value={v}
            set={(t) => update(k, t)}
          />
        )}
      </div>
    );
  };
  const changes = Object.keys(data).filter(
    (k) => JSON.stringify(data[k]) !== JSON.stringify(live?.[k]),
  );
  const titleKey = custom ? "title" : "seoTitle";
  return (
    <div className={"builder" + (show ? " showCanvas" : "")}>
      <div className="editBar">
        <button className="return" disabled={busy} onClick={close}>
          ← {tab}
        </button>
        <div className="editTitle">
          <b>{title}</b>
          <span>
            {dirty ? "Unsaved changes" : history[0]?.stage || "Original"} ·{" "}
            <a href={url} rel="noreferrer" target="_blank">
              {url} ↗
            </a>
          </span>
        </div>
        <div className="arrows">
          <button
            disabled={busy || !past.length}
            aria-label="Undo"
            onClick={() => move(false)}
          >
            ↶
          </button>
          <button
            disabled={busy || !future.length}
            aria-label="Redo"
            onClick={() => move(true)}
          >
            ↷
          </button>
        </div>
        <button disabled={busy} onClick={() => save("draft")}>
          Save draft
        </button>
        <button
          className="wideOnly"
          disabled={busy}
          onClick={() => save("draft", true)}
        >
          Save & preview ↗
        </button>
        <button className="narrowOnly" onClick={() => toggle(!show)}>
          {show ? "Editor" : "Preview"}
        </button>
        <button
          className="launch"
          disabled={busy}
          onClick={() => review.current.showModal()}
        >
          Publish
        </button>
      </div>
      <div className="inspector" ref={inspector}>
        <div className="paneTabs">
          {sections.map((k) => (
            <button key={k} aria-pressed={panel === k} onClick={() => view(k)}>
              {k}
            </button>
          ))}
        </div>
        {status}
        <fieldset disabled={busy} key={panel}>
          {panel === "Content" && (
            <>
              {id === "reels" ? (
                <p>
                  Swap a reel across both offers. Choose Use original to reset
                  it.
                </p>
              ) : (
                <p className="wideOnly">
                  Click text in the preview to edit it here.
                </p>
              )}
              {!custom && (
                <input
                  className="find"
                  type="search"
                  placeholder="Find text on this page"
                  value={search}
                  onChange={(e) => query(e.target.value)}
                />
              )}
              {["main", ...Object.keys(groups).filter((k) => k !== "main")].map(
                (k) =>
                  groups[k] && (
                    <details open={k === "main" || !!search} key={k + !!search}>
                      <summary>
                        {k === "main"
                          ? custom
                            ? "Page details"
                            : id === "reels"
                              ? "Portfolio"
                              : id === "booking"
                                ? "Call details"
                                : id === "growth"
                                  ? "Outcomes"
                                  : "Hero"
                          : k === "faq"
                            ? "Questions"
                            : name(k)}{" "}
                        <small>{groups[k].length}</small>
                      </summary>
                      {groups[k].map((key) => field(key))}
                    </details>
                  ),
              )}
              {!Object.keys(groups).length && (
                <p>No matching copy. Try a shorter phrase.</p>
              )}
              {custom && (
                <button className="primary" onClick={() => view("Sections")}>
                  Edit sections →
                </button>
              )}
            </>
          )}
          {panel === "Sections" && (
            <Composer
              {...{ Field, file, data, update, name, focus, active, activate }}
            />
          )}
          {panel === "SEO" && (
            <>
              <h2>Search preview</h2>
              <div className="snippet">
                <span>cinemorastudios.agency{url}</span>
                <b>
                  {data[titleKey]}
                  {custom ? " | Cinemora Studios" : ""}
                </b>
                {data.description}
              </div>
              {[titleKey, "description"].map((k) => (
                <div key={k}>
                  <Field
                    label={name(k)}
                    value={data[k]}
                    set={(t) => update(k, t)}
                    long
                  />
                  <small>{data[k].length} characters</small>
                </div>
              ))}
              <p>
                {custom
                  ? "The title and description also appear on the page. "
                  : ""}
                Search engines may display a different snippet.
              </p>
            </>
          )}
          {panel === "History" && (
            <>
              <h2>Version history</h2>
              <p>
                Review a saved version before restoring it. Publishing makes it
                live.
              </p>
              <a
                className="backup"
                download={id.replace("/", "-") + ".json"}
                href={
                  "data:application/json;charset=utf-8," +
                  encodeURIComponent(JSON.stringify(data, null, 2))
                }
              >
                Download current copy ↓
              </a>
              {history.map((x) => (
                <button
                  key={x.rev}
                  className="doc"
                  onClick={() => {
                    if (
                      !dirty ||
                      confirm(
                        "Discard current changes and review this version?",
                      )
                    ) {
                      open(id, x.rev, true);
                      back([]);
                      forward([]);
                    }
                  }}
                >
                  <span>
                    Version {x.rev} · {x.stage}
                  </span>
                  <span>{new Date(x.modified).toLocaleString()}</span>↗
                </button>
              ))}
              {!history.length && (
                <p>Save a draft to start a version history.</p>
              )}
              <div className="actions">
                {!custom && (
                  <button onClick={() => replace(index.defaults[id])}>
                    Load original
                  </button>
                )}
                {history.length > 0 && (
                  <button onClick={() => save("archived")}>
                    {custom ? "Unpublish" : "Restore original on site"}
                  </button>
                )}
              </div>
            </>
          )}
        </fieldset>
      </div>
      <dialog className="review" ref={review} aria-labelledby="publish-title">
        <small>Publish to website</small>
        <h2 id="publish-title">{title}</h2>
        <p>
          {id === "reels"
            ? "Video changes apply to both landing pages."
            : id === "booking"
              ? "The booking page and homepage calendar share these details."
              : "cinemorastudios.agency" + url}
        </p>
        <strong>
          {live
            ? changes.length + " changes since the live version"
            : "New " + (id.startsWith("journal/") ? "article" : "page")}
        </strong>
        <div className="diff">
          {changes.map((k) => (
            <div key={k}>
              <b>
                {k.startsWith("part_")
                  ? name(group(k)) + " · " + k.split("_").at(-1)
                  : name(k)}
              </b>
              {Array.isArray(data[k]) ? (
                <div>
                  {data[k].length} items
                  {k === "blocks"
                    ? " · " +
                      data.blocks.filter((b) => b.hidden).length +
                      " hidden"
                    : ""}
                </div>
              ) : (
                <>
                  {live?.[k] && <del>{live[k]}</del>}
                  <div>{data[k] || "Use original"}</div>
                </>
              )}
            </div>
          ))}
        </div>
        <div className="line">
          <button onClick={() => review.current.close()}>Keep editing</button>
          <button
            className="primary"
            disabled={busy || !changes.length}
            onClick={() => {
              review.current.close();
              toggle(false);
              save("published");
            }}
          >
            Publish now
          </button>
        </div>
      </dialog>
      <Canvas {...{ id, data, custom, url, select, target, show }} />
    </div>
  );
}
