import { templates } from "./templates";
import { Editor } from "./editor";
import { useState, useEffect } from "react";
import { api } from "./api";
const labels = {
  home: "Homepage",
  growth: "Selected outcomes",
  booking: "Booking page",
  podcast: "Podcast distribution",
  ghost: "LinkedIn ghostwriting",
  reels: "Shared reels",
};
const fields = {
  heading1: "Headline",
  heading2: "Headline · second part",
  intro: "Supporting text",
  primary: "Primary button",
  secondary: "Secondary button",
  seoTitle: "Search title",
  description: "Description",
  video: "Hero video",
  mobileHeading: "Mobile headline",
  hint: "Instructions",
  url: "Destination",
  websiteUrl: "Website",
  linkedInUrl: "LinkedIn",
  imageAlt: "Image description",
};
const name = (k) =>
  fields[k] ||
  k
    .replace(/-/g, " ")
    .replace(/^\w/, (m) => m.toUpperCase())
    .replace(/(\d+)$/, " $1");
const date = (t) => new Date(t).toLocaleString();
function Field({ label, value = "", set, long = false }) {
  const Input = long ? "textarea" : "input";
  return (
    <label>
      {label}
      <Input
        value={value}
        rows={long ? 4 : undefined}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
function Order({ list, i, set }) {
  function move(d) {
    const a = list.slice();
    a.splice(i + d, 0, ...a.splice(i, 1));
    set(a);
  }
  return (
    <div className="actions">
      <button disabled={!i} aria-label="Move up" onClick={() => move(-1)}>
        ↑
      </button>
      <button
        disabled={i === list.length - 1}
        aria-label="Move down"
        onClick={() => move(1)}
      >
        ↓
      </button>
      <button
        disabled={list.length === 1}
        onClick={() => set(list.filter((_, j) => i !== j))}
      >
        Remove
      </button>
    </div>
  );
}
function Items({ list, set, type, file }) {
  function add(v) {
    set([...list, v]);
  }
  return (
    <>
      <div>
        {list.map((x, i) => {
          const update = (k, val) =>
            set(
              list.map((y, j) =>
                j === i
                  ? Array.isArray(y)
                    ? y.map((z, n) => (n === k ? val : z))
                    : { ...y, [k]: val }
                  : y,
              ),
            );

          return (
            <article key={i} className="item">
              <div className="line">
                <strong>
                  {name(x.type || type)} {i + 1}
                </strong>
                <Order list={list} i={i} set={set} />
              </div>
              {type === "faq" ? (
                <>
                  <Field
                    label="Question"
                    value={x[0]}
                    set={(v) => update(0, v)}
                  />
                  <Field
                    label="Answer"
                    long
                    value={x[1]}
                    set={(v) => update(1, v)}
                  />
                </>
              ) : (
                <>
                  {[
                    "name",
                    "role",
                    "quote",
                    "description",
                    "websiteUrl",
                    "linkedInUrl",
                    "imageAlt",
                  ].map((k) => (
                    <Field
                      key={k}
                      label={name(k)}
                      long={k === "quote"}
                      value={x[k]}
                      set={(v) => update(k, v)}
                    />
                  ))}
                  {file("Portrait or logo", false, x.imageSrc, (v) =>
                    update("imageSrc", v),
                  )}
                </>
              )}
            </article>
          );
        })}
      </div>
      <div className="actions">
        {type === "faq" ? (
          <button onClick={() => add(["", ""])}>+ Question</button>
        ) : (
          <button
            onClick={() =>
              add({ name: "", role: "", description: "", quote: "" })
            }
          >
            + Testimonial
          </button>
        )}
      </div>
    </>
  );
}
export function Content({ tab, index, reload, mark, dirty, leave }) {
  const [id, edit] = useState(""),
    [data, change] = useState(null),
    [live, published] = useState(null),
    [history, versions] = useState([]),
    [files, library] = useState([]),
    [msg, notice] = useState(""),
    [busy, wait] = useState(false),
    [slug, slugify] = useState(""),
    [creating, create] = useState(false);
  const journal = tab === "Journal",
    prefix = journal ? "journal/" : "pages/",
    custom = id.includes("/"),
    url = index.paths[id] || "/" + id;
  const list = index.docs.filter((x) => x.doc.startsWith(prefix));
  const [template, chooseTemplate] = useState("Blank");
  const [filter, search] = useState("");
  async function run(fn) {
    wait(true);
    notice("");
    try {
      await fn();
    } catch (e) {
      notice(e.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    api("library")
      .then(library)
      .catch((e) => notice(e.message));
  }, []);
  const endpoint = (key, doc = id) => key + "?doc=" + encodeURIComponent(doc);
  async function open(doc, rev = 0, confirmed = false) {
    if (!confirmed && dirty && !confirm("Leave without saving this draft?"))
      return;
    await run(async () => {
      const res = await api(endpoint("document", doc) + "&rev=" + rev);
      edit(doc);
      versions(res.history);
      change(res.data);
      published(res.live);
      mark(!!rev);
      create(false);
      scrollTo(0, 0);
      if (rev)
        notice(
          "Version " +
            rev +
            " loaded for review. Save a draft or publish to use it.",
        );
    });
  }
  async function save(stage, preview = false) {
    if (
      stage === "archived" &&
      !confirm(
        custom
          ? "Take this page offline? Versions will be kept."
          : "Restore the built-in website content? Versions will be kept.",
      )
    )
      return;
    const win = preview ? window.open("about:blank", "_blank") : null;
    if (win) win.opener = null;
    await run(async () => {
      try {
        const saved = await api(endpoint("save"), {
          stage,
          data,
          rev: history[0]?.rev || 0,
        });
        versions([{ rev: saved.rev, stage, modified: Date.now() }, ...history]);
        if (stage === "published") published(data);
        if (stage === "archived") published(index.defaults[id] || null);
        mark(false);
        notice(
          stage === "published"
            ? "Published successfully."
            : stage === "draft"
              ? "Draft saved."
              : "Archived. Versions retained.",
        );
        if (win)
          win.location.href =
            url +
            "?studioPreview=" +
            encodeURIComponent(id) +
            (id === "growth" ? "#services" : "");
        if (preview && !win)
          notice("Draft saved. Allow pop-ups to open the preview.");
        await reload();
      } catch (e) {
        win?.close();
        throw e;
      }
    });
  }
  async function upload(f, set) {
    if (!f) return;
    await run(async () => {
      if (f.size > 50 * 1024 * 1024) throw Error("Maximum file size is 50 MB.");
      const item = await api("upload", f);
      library([item, ...files]);
      set?.("/media/" + item.id);
      notice("File uploaded.");
    });
  }
  const picker = (video, set) => (
    <label className="upload">
      Upload
      <input
        type="file"
        disabled={busy}
        accept={
          video === undefined
            ? "image/jpeg,image/png,image/webp,video/mp4,video/webm"
            : video
              ? "video/mp4,video/webm"
              : "image/jpeg,image/png,image/webp"
        }
        onChange={(e) => {
          upload(e.target.files[0], set);
          e.target.value = "";
        }}
      />
    </label>
  );
  const file = (label, video, value, set) => (
    <div className="asset">
      <label>
        {label}
        <select value={value || ""} onChange={(e) => set(e.target.value)}>
          <option value="">{custom ? "Choose a file" : "Use original"}</option>
          {value && !value.startsWith("/media/") && (
            <option value={value}>{value.split("/").pop()}</option>
          )}
          {files
            .filter((f) => f.mime.startsWith(video ? "video/" : "image/"))
            .map((f) => (
              <option key={f.id} value={"/media/" + f.id}>
                {f.name}
              </option>
            ))}
        </select>
      </label>
      {picker(video, set)}
      {value && (
        <a href={value} target="_blank" rel="noreferrer">
          View ↗
        </a>
      )}
    </div>
  );
  const row = (doc) => {
    const x = index.docs.find((d) => d.doc === doc),
      path = index.paths[doc] || "/" + doc;
    return (
      <button
        className="doc"
        key={doc}
        onClick={() => open(doc)}
        disabled={busy}
      >
        <span>
          <b>{labels[doc] || x?.title}</b>
          <em>{path}</em>
        </span>
        <span>
          <span className="tag">
            {x?.stage || (doc === "reels" ? "Originals" : "Live")}
          </span>
          <em>{x && date(x.modified)}</em>
        </span>
        →
      </button>
    );
  };
  function start() {
    const key = prefix + slug;
    if (
      !/^[a-z0-9][a-z0-9-]{0,62}$/.test(slug) ||
      list.some((x) => x.doc === key)
    ) {
      notice(
        "Choose an unused address with lowercase letters, digits or hyphens.",
      );
      return;
    }
    edit(key);
    published(null);
    versions([]);
    change(structuredClone(templates[template]));
    chooseTemplate("Blank");
    mark(true);
    create(false);
    slugify("");
    notice("");
  }
  const status = (
    <div role="status" className="feedback">
      {busy ? "Working…" : msg}
    </div>
  );
  if (tab === "Media")
    return (
      <>
        <small>Website</small>
        <div className="line">
          <h1>Media library</h1>
          {picker()}
        </div>
        {status}
        <p>
          JPG, PNG, WebP, MP4 or WebM · 50 MB per file. Uploaded files are
          public at their links.
        </p>
        <input
          className="search"
          placeholder="Find a file or reel"
          value={filter}
          onChange={(e) => search(e.target.value)}
        />
        <div className="gallery">
          {files
            .filter((f) => f.name.toLowerCase().includes(filter.toLowerCase()))
            .map((f) => {
              const link = "/media/" + f.id;
              return (
                <article key={f.id}>
                  {f.mime.startsWith("video") ? (
                    <video controls preload="metadata" src={link} />
                  ) : (
                    <img loading="lazy" alt={f.name} src={link} />
                  )}
                  <strong>{f.name}</strong>
                  <p>{(f.bytes / 1048576).toFixed(2)} MB</p>
                  <div className="actions">
                    <button
                      onClick={() =>
                        run(async () => {
                          await navigator.clipboard.writeText(
                            location.origin + link,
                          );
                          notice("Link copied.");
                        })
                      }
                    >
                      Copy link
                    </button>
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Delete this file permanently? Check links outside the CMS first.",
                          )
                        )
                          run(async () => {
                            await api("delete-media", { id: f.id });
                            library(files.filter((x) => x.id !== f.id));
                          });
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
        </div>
        {!files.length && (
          <div className="panel">
            No uploads yet. Use Pages → Shared reels to manage the original
            portfolio videos.
          </div>
        )}
        <section className="panel">
          <h2>Original portfolio</h2>
          <p>Replace a video in Pages → Shared reels.</p>
          <div className="reelShelf">
            {Object.keys(index.defaults.reels)
              .filter((k) =>
                name(k).toLowerCase().includes(filter.toLowerCase()),
              )
              .map((k) => (
                <a
                  key={k}
                  href={"/assets/shared/reels/" + k + ".mp4"}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    loading="lazy"
                    alt=""
                    src={"/assets/shared/reels/" + k + "-poster.webp"}
                  />
                  {name(k)} ↗
                </a>
              ))}
          </div>
        </section>
      </>
    );
  if (!data)
    return (
      <>
        <small>Cinemora Studio / Publishing</small>
        <div className="line">
          <h1>{journal ? "Journal" : "Website CMS"}</h1>
          <button className="primary" onClick={() => create(!creating)}>
            + New {journal ? "article" : "page"}
          </button>
        </div>
        {status}
        {creating && (
          <section className="panel">
            <h2>Choose a starting point</h2>
            <div className="templateGrid">
              {Object.entries(templates).map(([k, t]) => (
                <button
                  key={k}
                  aria-pressed={k === template}
                  onClick={() => chooseTemplate(k)}
                >
                  <b>{k}</b>
                  <span>{t.title || "Start with a single paragraph"}</span>
                </button>
              ))}
            </div>
            <Field
              label={"URL · /" + prefix}
              value={slug}
              set={(v) => slugify(v.toLowerCase().replaceAll(" ", "-"))}
            />
            <button className="primary" onClick={start}>
              Create draft
            </button>
          </section>
        )}
        {!journal && (
          <>
            <p>
              Edit a page, check the layout on different screens and publish
              when you’re ready.
            </p>
            <div className="shelves">
              {["home", "podcast", "ghost", "booking"].map((k) => {
                const d = index.docs.find((x) => x.doc === k);
                return (
                  <button
                    key={k}
                    className="cover"
                    disabled={busy}
                    onClick={() => open(k)}
                  >
                    <img src={"/assets/studio/" + k + ".jpg"} alt="" />
                    <span className="coverLabel">
                      {d?.stage === "draft"
                        ? "Draft"
                        : d?.stage === "published"
                          ? "Published"
                          : "Live"}
                    </span>
                    <span className="coverTitle">
                      <span>
                        <b>{labels[k]}</b>
                        <em>{index.paths[k]}</em>
                      </span>
                      <i>↗</i>
                    </span>
                  </button>
                );
              })}
            </div>
            <section className="panel">
              <h2>Shared content</h2>
              {["growth", "reels"].map(row)}
            </section>
          </>
        )}
        <section className="panel">
          <h2>{journal ? "Articles" : "Custom pages"}</h2>
          {list.length > 0 && (
            <input
              type="search"
              className="search"
              placeholder="Find by title or address"
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
          )}
          {list
            .filter((x) =>
              (x.title + " " + x.doc)
                .toLowerCase()
                .includes(filter.toLowerCase()),
            )
            .map((x) => row(x.doc))}
          {!list.length && (
            <p>
              {journal
                ? "Publish your first article to /journal."
                : "Create a page with headings, text, images, videos and buttons."}
            </p>
          )}
        </section>
      </>
    );
  return (
    <Editor
      {...{
        Field,
        Items,
        name,
        file,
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
      }}
      title={labels[id] || data.title || "New draft"}
      set={(v) => {
        change(v);
        mark(true);
        notice("");
      }}
      close={() => {
        if (leave()) {
          edit("");
          change(null);
          notice("");
        }
      }}
    />
  );
}
