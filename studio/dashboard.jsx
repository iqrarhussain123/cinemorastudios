import { useState, useEffect } from "react";
import { api } from "./api";
const kpis = {
  visit: "Visits",
  view: "Page views",
  click: "Clicks",
  video_start: "Video starts",
  booking: "Bookings",
};
const palette = [
  "#146653",
  "#b7d990",
  "#efa278",
  "#7697bf",
  "#cfb3df",
  "#ead074",
];
const fmt = (n) => Number(n || 0).toLocaleString();
const percent = (a, b) =>
  b ? Number(((100 * (a || 0)) / b).toFixed(1)) + "%" : "—";
const day = (i) =>
  new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
const labels = new Map(
  Object.entries({
    linkedin: "LinkedIn",
    instagram: "Instagram",
    youtube: "YouTube",
    tiktok: "TikTok",
    direct: "Direct",
    x: "X",
    google: "Google",
    unattributed: "Unattributed",
    "/": "Home",
  }),
);
const friendly = (s) => labels.get(s) || s || "Unknown";
function total(rows, k) {
  return rows.reduce((n, x) => n + (x.kind === k ? x.count : 0), 0);
}
function groups(rows, key, cols) {
  const map = new Map();
  for (const r of rows) {
    if (!Object.hasOwn(cols, r.kind)) continue;
    const label = key(r) || "Unknown";
    if (!map.has(label)) map.set(label, { label });
    const obj = map.get(label);
    obj[r.kind] = (obj[r.kind] || 0) + r.count;
  }
  return [...map.values()];
}
function Table({ title, rows, group, cols, ratio, limit, onMore }) {
  const [sort, setSort] = useState({ key: Object.keys(cols)[0], dir: -1 }),
    [q, search] = useState("");
  const list = groups(rows, group, cols).filter((x) =>
    x.label.toLowerCase().includes(q.toLowerCase()),
  );
  if (ratio)
    for (const x of list)
      x.ratio = x[ratio[2]] ? (x[ratio[1]] || 0) / x[ratio[2]] : -1;
  list.sort(
    (a, b) =>
      sort.dir * ((a[sort.key] || 0) - (b[sort.key] || 0)) ||
      a.label.localeCompare(b.label),
  );
  return (
    <section className="panel">
      <div className="line">
        <h2>{title}</h2>
        {onMore ? (
          <button className="link" onClick={onMore}>
            View all ↗
          </button>
        ) : (
          !limit && (
            <input
              className="search"
              type="search"
              placeholder="Filter rows"
              aria-label={"Filter " + title}
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          )
        )}
      </div>
      {list.length ? (
        <div className="responsive">
          <table>
            <thead>
              <tr>
                <th>Breakdown</th>
                {Object.entries({
                  ...cols,
                  ...(ratio ? { ratio: ratio[0] } : {}),
                }).map(([k, v]) => (
                  <th key={k}>
                    <button
                      onClick={() =>
                        setSort({
                          key: k,
                          dir: sort.key === k ? -sort.dir : -1,
                        })
                      }
                    >
                      {v}
                      {sort.key === k ? (sort.dir === 1 ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.slice(0, limit || list.length).map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  {Object.keys(cols).map((k) => (
                    <td key={k}>{fmt(row[k])}</td>
                  ))}
                  {ratio && <td>{percent(row[ratio[1]], row[ratio[2]])}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">No matching activity in this period.</div>
      )}
    </section>
  );
}
function Trend({ rows, days, k }) {
  const [hover, setHover] = useState(null);
  const dots = Array.from({ length: days }, (_, i) => day(days - 1 - i)),
    amounts = new Map(
      groups(rows, (r) => r.date, { [k]: 1 }).map((x) => [x.label, x[k]]),
    );
  const top = Math.max(2, Math.ceil(Math.max(...amounts.values(), 0) / 2) * 2);
  const value = (i) => amounts.get(dots[i]) || 0;
  const x = (i) => (days === 1 ? 300 : (i * 600) / (days - 1)),
    y = (i) => 166 - (156 * value(i)) / top;
  const points = dots.map((_, i) => x(i) + "," + y(i)).join(" ");
  const active = hover !== null && dots[hover] ? hover : days - 1;
  return (
    <section className="panel">
      <div className="line">
        <h2>{kpis[k]} over time</h2>
        <span className="tag">
          {dots[active]} · {fmt(value(active))}
        </span>
      </div>
      <div className="trend">
        <div className="axis">
          <span>{fmt(top)}</span>
          <span>{fmt(top / 2)}</span>
          <span>0</span>
        </div>
        <svg
          viewBox="0 0 600 176"
          preserveAspectRatio="none"
          role="img"
          aria-label={kpis[k] + " per day in UTC"}
          onPointerLeave={() => setHover(null)}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setHover(
              Math.round(((days - 1) * (e.clientX - rect.left)) / rect.width),
            );
          }}
        >
          <defs>
            <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6db897" stopOpacity=".38" />
              <stop offset="100%" stopColor="#6db897" stopOpacity=".02" />
            </linearGradient>
          </defs>
          {[10, 88, 166].map((p) => (
            <path
              key={p}
              d={"M0 " + p + "H600"}
              stroke="#dfe6e0"
              strokeDasharray="4 5"
            />
          ))}
          {days > 1 && (
            <>
              <polygon
                points={"0,166 " + points + " 600,166"}
                fill="url(#fill)"
              />
              <polyline
                points={points}
                fill="none"
                stroke="#176955"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            </>
          )}
          <circle
            cx={x(active)}
            cy={y(active)}
            r="5"
            fill="#155f50"
            stroke="white"
            strokeWidth="2"
          />
        </svg>
      </div>
      <div className="dates">
        {dots
          .filter(
            (_, i) =>
              days < 2 || i % Math.ceil((days - 1) / 4) === 0 || i === days - 1,
          )
          .map((d) => (
            <span key={d}>{d.slice(5)}</span>
          ))}
      </div>
    </section>
  );
}
function Mix({ rows }) {
  const list = groups(rows, (r) => friendly(r.source), { visit: 1 }).sort(
      (a, b) => b.visit - a.visit,
    ),
    n = total(rows, "visit");
  const parts = list.slice(0, 5);
  if (list.length > 5)
    parts.push({
      label: "Other sources",
      visit: list.slice(5).reduce((s, x) => s + x.visit, 0),
    });
  let start = 0;
  const stops = parts.map(
    (x, i) =>
      palette[i] + " " + start + "% " + (start += (100 * x.visit) / n) + "%",
  );
  return (
    <section className="panel">
      <h2>Visit sources</h2>
      <div className="mix">
        <div
          className="ring"
          style={{
            background: n
              ? "conic-gradient(" + stops.join(",") + ")"
              : "#e9eee9",
          }}
        >
          <div>
            <b>{fmt(n)}</b>visits
          </div>
        </div>
        <div className="legend">
          {parts.map((x, i) => (
            <div key={x.label}>
              <i style={{ background: palette[i] }} />
              {x.label}
              <strong>{percent(x.visit, n)}</strong>
            </div>
          ))}
          {!n && "No visits recorded"}
        </div>
      </div>
    </section>
  );
}
function download(rows) {
  const keys = [
    "date",
    "source",
    "first",
    "entry",
    "campaign",
    "medium",
    "content",
    "page",
    "device",
    "country",
    "language",
    "visitor",
    "section",
    "item",
    "cta",
    "kind",
    "count",
  ];
  const data = [
    keys.join(","),
    ...rows.map((r) =>
      keys
        .map(
          (k) =>
            '"' +
            String(r[k] ?? "")
              .replace(/^[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    ),
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
  a.download = "cinemora-" + day(0) + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function Dashboard({ tab, select }) {
  const [data, setData] = useState([]),
    [days, period] = useState(7),
    [filters, filter] = useState({}),
    [metric, setMetric] = useState("visit"),
    [refresh, load] = useState(0),
    [status, setStatus] = useState("Loading…");
  useEffect(() => {
    let stop = false;
    api("report?days=" + days)
      .then((x) => {
        if (stop) return;
        setData(x.rows);
        setStatus("");
      })
      .catch((e) => {
        if (!stop) setStatus(e.message);
      });
    return () => {
      stop = true;
    };
  }, [days, refresh]);
  const rows = data.filter((r) =>
    Object.entries(filters).every(([k, v]) => !v || r[k] === v),
  );
  const overview = tab === "Overview",
    source = (r) => friendly(r.source),
    place = (r) =>
      [r.item || "Unnamed", friendly(r.page), r.section]
        .filter(Boolean)
        .join(" · ");
  const conversions = {
    visit: "Visits",
    click: "Clicks",
    application: "Applications",
    slot: "Slots picked",
    booking: "Bookings",
  };
  const bookings = ["Booking rate", "booking", "visit"];
  return (
    <>
      <div className="line heading">
        <div>
          <small>Site analytics</small>
          <h1>
            {tab === "Clicks"
              ? "Buttons & links"
              : tab === "Videos"
                ? "Video engagement"
                : tab}
          </h1>
        </div>
        <div className="actions">
          <button className="primary" onClick={() => select("Pages")}>
            Open CMS →
          </button>
          <select
            aria-label="Time period"
            value={days}
            onChange={(e) => {
              setStatus("Loading…");
              period(+e.target.value);
              filter({});
            }}
          >
            {[1, 7, 14, 30, 90].map((n) => (
              <option value={n} key={n}>
                {n === 1 ? "Today" : "Last " + n + " days"}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              setStatus("Loading…");
              load(refresh + 1);
            }}
          >
            Refresh
          </button>
          <button
            disabled={!rows.length || !!status}
            onClick={() => download(rows)}
            className="primary"
          >
            Export CSV ↓
          </button>
        </div>
      </div>
      <div className="actions filters">
        {Object.entries({
          source: "sources",
          entry: "entry pages",
          device: "devices",
          country: "countries",
          language: "languages",
          campaign: "campaigns",
          visitor: "visitors",
          page: "event pages",
        }).map(([key, label]) => (
          <select
            key={key}
            aria-label={label}
            value={filters[key] || ""}
            onChange={(e) => filter({ ...filters, [key]: e.target.value })}
          >
            <option value="">All {label}</option>
            {[...new Set(data.map((r) => r[key]).filter(Boolean))]
              .sort()
              .map((v) => (
                <option value={v} key={v}>
                  {friendly(v)}
                </option>
              ))}
          </select>
        ))}
        {Object.values(filters).some(Boolean) && (
          <button onClick={() => filter({})}>Reset</button>
        )}
      </div>
      {status ? (
        <p role="status">{status}</p>
      ) : (
        <>
          <div className="stats">
            {Object.entries(kpis).map(([k, v]) => (
              <button
                key={k}
                className={overview && k === metric ? "selected" : ""}
                onClick={() => {
                  setMetric(k);
                  select("Overview");
                }}
              >
                <span>{v}</span>
                <strong>{fmt(total(rows, k))}</strong>
              </button>
            ))}
          </div>
          {overview && (
            <div className="pair">
              <Trend rows={rows} days={days} k={metric} />
              <Mix rows={rows} />
            </div>
          )}
          {(overview || tab === "Sources" || tab === "Bookings") && (
            <Table
              key={tab}
              title="Bookings by source"
              rows={rows}
              group={source}
              cols={
                tab === "Bookings"
                  ? {
                      booking: "Bookings",
                      visit: "Visits",
                      slot: "Slots picked",
                      booking_error: "Booking errors",
                      availability_error: "Calendar errors",
                    }
                  : conversions
              }
              ratio={bookings}
              limit={overview ? 6 : 0}
              onMore={overview ? () => select("Sources") : null}
            />
          )}
          {tab === "Sources" && (
            <>
              {["country", "language"].map((k) => (
                <Table
                  key={k}
                  title={
                    k === "country"
                      ? "Country · approximate"
                      : "Browser language"
                  }
                  rows={rows}
                  group={(r) =>
                    r[k]
                      ? new Intl.DisplayNames("en", {
                          type: k === "country" ? "region" : "language",
                        }).of(r[k]) || r[k]
                      : "Unknown"
                  }
                  cols={conversions}
                  ratio={bookings}
                />
              ))}
              <Table
                title="Campaigns · medium · creative"
                rows={rows}
                group={(r) =>
                  [source(r), r.campaign, r.medium, r.content]
                    .filter(Boolean)
                    .join(" · ")
                }
                cols={conversions}
              />
              <Table
                title="First source → visit source"
                rows={rows}
                group={(r) => friendly(r.first) + " → " + source(r)}
                cols={conversions}
              />
              <Table
                title="Entry pages"
                rows={rows}
                group={(r) => friendly(r.entry)}
                cols={kpis}
              />
            </>
          )}
          {(tab === "Clicks" || overview) && (
            <Table
              title="Buttons & links"
              rows={rows}
              group={place}
              cols={{ click: "Clicks", visible: "Appearances" }}
              ratio={["Click rate", "click", "visible"]}
              limit={overview ? 5 : 0}
              onMore={overview ? () => select("Clicks") : null}
            />
          )}
          {(tab === "Videos" || overview) && (
            <Table
              title="Video performance"
              rows={rows}
              group={(r) => [r.item, friendly(r.page)].join(" · ")}
              cols={{
                video_start: "Starts",
                video_click: "Clicks",
                unmute: "Unmutes",
                video_25: "25%",
                video_50: "50%",
                video_75: "75%",
                video_end: "Ends",
              }}
              ratio={["Completion", "video_end", "video_start"]}
              limit={overview ? 5 : 0}
              onMore={overview ? () => select("Videos") : null}
            />
          )}
          {tab === "Bookings" && (
            <Table
              title="Bookings by offer"
              rows={rows}
              group={(r) => r.item}
              cols={{ booking: "Bookings", booking_error: "Errors" }}
            />
          )}
          {(tab === "Bookings" || tab === "Clicks") && (
            <Table
              title="Last booking or application button"
              rows={rows.filter((r) => r.cta)}
              group={(r) => r.cta}
              cols={{
                booking: "Bookings",
                application: "Applications",
                slot: "Slots picked",
              }}
            />
          )}
          <p className="note">
            Daily totals in UTC · Up to 90 days. Visits and engagement require
            consent. Confirmed bookings without attribution appear under
            Unattributed. Rates compare event counts, not unique people. Use
            entry pages to follow bookings across pages. Video starts include
            autoplay, excluding reel previews.
          </p>
        </>
      )}
    </>
  );
}
