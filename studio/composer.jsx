import { types, motions, tones } from "../lib/blocks";
const copy = {
  statement: [
    "Your next chapter starts here",
    "Tell readers what they can achieve.",
  ],
  heading: ["New heading"],
  paragraph: ["Write your story here."],
  button: ["Book a call"],
  callout: ["Book a call", "Ready to talk?"],
  quote: ["Add a quotation", ""],
  faq: ["Your question", "Your answer"],
  metric: ["01", "Add a label"],
  image: [""],
  video: [""],
};
export function Composer({
  Field,
  file,
  data,
  update,
  name,
  focus,
  active,
  activate,
}) {
  const blocks = data.blocks;
  function set(next, i) {
    update("blocks", next);
    activate(i);
    focus("block-" + i);
  }
  function move(from, to) {
    if (
      from === to ||
      from < 0 ||
      to < 0 ||
      to >= blocks.length ||
      from >= blocks.length
    )
      return;
    const next = blocks.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    set(next, to);
  }
  return (
    <>
      {data.placement && (
        <label>
          Place these sections
          <select
            value={data.placement}
            onChange={(e) => {
              update("placement", e.target.value);
              focus("block-" + (active || 0));
            }}
          >
            <option value="intro">Below the introduction</option>
            <option value="faq">Before questions</option>
            <option value="end">At the end</option>
          </select>
        </label>
      )}
      <h2>Sections · {blocks.length}</h2>
      {blocks.length === 0 && (
        <p>Add a section to this page. Drag the handles to change the order.</p>
      )}
      {blocks.map((b, i) => {
        const patch = (v) =>
          update(
            "blocks",
            blocks.map((x, j) => (i === j ? { ...x, ...v } : x)),
          );
        const media = ["video", "image"].includes(b.type),
          link = ["button", "callout"].includes(b.type);
        return (
          <div
            key={i}
            data-inspect={"block-" + i}
            className={"module" + (i === active ? " expanded" : "")}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const n = e.dataTransfer.getData("application/x-section");
              if (n) move(+n, i);
            }}
          >
            <button
              className="moduleTitle"
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData("application/x-section", String(i))
              }
              aria-expanded={i === active}
              onClick={() => {
                activate(active === i ? -1 : i);
                focus("block-" + i);
              }}
            >
              <span>⠿</span>
              {i + 1}. {name(b.type)} {b.hidden ? "· Hidden" : ""}
              <span>{active === i ? "−" : "+"}</span>
            </button>
            {i === active && (
              <div className="inside">
                <div className="actions">
                  <button
                    aria-label="Move up"
                    disabled={!i}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    aria-label="Move down"
                    disabled={i === blocks.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                  <button onClick={() => patch({ hidden: !b.hidden })}>
                    {b.hidden ? "Show" : "Hide"}
                  </button>
                  <button
                    disabled={blocks.length >= 60}
                    onClick={() =>
                      set(
                        [
                          ...blocks.slice(0, i + 1),
                          { ...b },
                          ...blocks.slice(i + 1),
                        ],
                        i + 1,
                      )
                    }
                  >
                    Duplicate
                  </button>
                  <button
                    disabled={!data.placement && blocks.length === 1}
                    onClick={() =>
                      set(
                        blocks.filter((_, j) => j !== i),
                        Math.max(0, i - 1),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
                {media &&
                  file("Choose " + b.type, b.type === "video", b.url, (v) =>
                    patch({ url: v }),
                  )}
                <Field
                  label={
                    media
                      ? "Accessible description"
                      : link
                        ? "Button label"
                        : b.type === "faq"
                          ? "Question"
                          : b.type === "metric"
                            ? "Value"
                            : "Text"
                  }
                  value={b.text}
                  long={["paragraph", "quote", "statement"].includes(b.type)}
                  set={(text) => patch({ text })}
                />
                {[
                  "heading",
                  "quote",
                  "statement",
                  "callout",
                  "metric",
                  "faq",
                ].includes(b.type) && (
                  <Field
                    label={
                      {
                        quote: "Attribution (optional)",
                        faq: "Answer",
                        metric: "Label",
                        callout: "Headline",
                      }[b.type] || "Supporting line (optional)"
                    }
                    value={b.caption}
                    long={b.type === "faq"}
                    set={(caption) => patch({ caption })}
                  />
                )}
                {link && (
                  <Field
                    label="Destination · /booking or https://"
                    value={b.url}
                    set={(url) => patch({ url })}
                  />
                )}
                <small>Background</small>
                <div className="swatches">
                  {tones.map((t) => (
                    <button
                      key={t}
                      className={t}
                      aria-pressed={(b.tone || "plain") === t}
                      onClick={() => patch({ tone: t })}
                    >
                      {name(t)}
                    </button>
                  ))}
                </div>
                <div className="twin">
                  {[
                    ["align", ["left", "center"]],
                    ["motion", motions],
                  ].map(([key, choices]) => (
                    <label key={key}>
                      {name(key)}
                      <select
                        value={b[key] || choices[0]}
                        onChange={(e) => patch({ [key]: e.target.value })}
                      >
                        {choices.map((k) => (
                          <option key={k} value={k}>
                            {name(k)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
      <div className="addBlocks">
        <small>Add section</small>
        <div className="twin">
          {types.map((k) => (
            <button
              key={k}
              disabled={blocks.length >= 60}
              onClick={() => {
                const [text, caption] = copy[k];
                set(
                  [
                    ...blocks,
                    {
                      type: k,
                      text,
                      caption,
                      url: ["button", "callout"].includes(k)
                        ? "/booking"
                        : undefined,
                      tone:
                        k === "callout"
                          ? "pine"
                          : k === "metric"
                            ? "sage"
                            : "plain",
                      align: ["statement", "metric", "callout"].includes(k)
                        ? "center"
                        : "left",
                    },
                  ],
                  blocks.length,
                );
                requestAnimationFrame(() =>
                  document
                    .querySelector(
                      '[data-inspect="block-' + blocks.length + '"]',
                    )
                    ?.scrollIntoView({ block: "nearest" }),
                );
              }}
            >
              + {name(k)}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
