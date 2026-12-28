import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import { Dashboard } from "./dashboard";
import { Content } from "./content";
import { api } from "./api";
const icons = {
  Overview: "M3 3h7v9H3z M14 3h7v5h-7z M3 16h7v5H3z M14 12h7v9h-7z",
  Sources: "M21 12a9 9 0 1 1-9-9v9z M16 3v5h5a8 8 0 0 0-5-5Z",
  Clicks: "M4 4l17 7-8 2-2 8z M14 14l6 6",
  Videos: "M3 5h18v14H3z M10 9l5 3-5 3z",
  Bookings: "M3 5h18v16H3z M3 10h18 M7 3v4 M17 3v4 M9 15l2 2 4-4",
  Pages: "M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h6",
  Journal: "M4 20h4L21 7l-4-4L4 16z M14 6l4 4",
  Media: "M3 4h18v16H3z M3 17l6-6 4 4 2-2 6 6 M15 8h1",
  Logout: "M10 4H4v16h6 M9 12h12 M17 8l4 4-4 4",
};
function Icon({ name }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
function Brand() {
  return (
    <div className="brand">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
      >
        <path d="M31 10a15 15 0 1 0 0 16M24 14a7 7 0 1 0 0 8" />
      </svg>
      Cinemora
    </div>
  );
}
function Login({ open }) {
  const [sent, setSent] = useState(false),
    [code, setCode] = useState(""),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function submit(verify) {
    setBusy(true);
    setMessage("");
    try {
      await api(verify ? "verify" : "request", verify ? { code } : {});
      if (verify) await open();
      else {
        setSent(true);
        setMessage("A code has been sent to the studio inbox.");
      }
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="signin">
      <div className="entry">
        <Brand />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(sent);
          }}
        >
          <small>Private workspace</small>
          <h1>{sent ? "Check your inbox" : "Studio sign-in"}</h1>
          <p>
            {sent
              ? "Use the eight-digit code within five minutes in this browser."
              : "Manage the website and view performance. Only the studio owner can sign in."}
          </p>
          {sent && (
            <input
              aria-label="Sign-in code"
              autoComplete="one-time-code"
              inputMode="numeric"
              placeholder="8-digit code"
              maxLength="8"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoFocus
              required
            />
          )}
          <button className="primary" disabled={busy}>
            {busy
              ? "Please wait…"
              : sent
                ? "Open workspace →"
                : "Email me a code →"}
          </button>
          {sent && (
            <button type="button" disabled={busy} onClick={() => submit(false)}>
              Resend code
            </button>
          )}
          <div role="status">{message}</div>
        </form>
        <a href="/">← Back to Cinemora Studios</a>
      </div>
    </main>
  );
}
function App() {
  const [index, setIndex] = useState(),
    [tab, setTab] = useState(
      location.pathname.startsWith("/cms") ? "Pages" : "Overview",
    ),
    [busy, setBusy] = useState(true),
    [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  async function open() {
    try {
      setIndex(await api("index"));
      setError("");
    } catch (e) {
      if (e.status === 401) setIndex(null);
      else setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const start = setTimeout(open, 0);
    return () => clearTimeout(start);
  }, []);
  useEffect(() => {
    const guard = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  function leave() {
    if (dirty && !confirm("Leave without saving this draft?")) return false;
    setDirty(false);
    return true;
  }
  if (busy) return <main className="signin">Opening studio…</main>;
  if (!index && error)
    return (
      <main className="signin">
        <button onClick={open}>{error} Retry</button>
      </main>
    );
  if (!index) return <Login open={open} />;
  const tabs = Object.keys(icons).slice(0, -1);
  return (
    <div className="workspace">
      <aside className="rail">
        <Brand />
        <nav>
          {tabs.map((x, i) => (
            <div key={x}>
              {(i === 0 || i === 5) && (
                <small>{i ? "Website CMS" : "Analytics"}</small>
              )}
              <button
                className={tab === x ? "chosen" : ""}
                aria-current={tab === x ? "page" : undefined}
                onClick={() => {
                  if (tab !== x && leave()) {
                    setTab(x);
                    scrollTo(0, 0);
                  }
                }}
              >
                <Icon name={x} />
                {x}
              </button>
            </div>
          ))}
        </nav>
        <div className="user">
          <a target="_blank" rel="noreferrer" href="/">
            View website ↗
          </a>
          <button
            onClick={async () => {
              if (!leave()) return;
              try {
                await api("logout", {});
                location.assign("/cdn-cgi/access/logout");
              } catch (e) {
                setError(e.message);
              }
            }}
          >
            <Icon name="Logout" /> Sign out
          </button>
        </div>
      </aside>
      <main className="desk">
        {error && <p role="alert">{error}</p>}
        {tabs.indexOf(tab) < 5 ? (
          <Dashboard tab={tab} select={setTab} />
        ) : (
          <Content
            key={tab}
            tab={tab}
            index={index}
            reload={open}
            dirty={dirty}
            mark={setDirty}
            leave={leave}
          />
        )}
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
