import { Copy } from "./managed";
import { outcomes } from "@/lib/outcomes";
import "./proof-ledger.css";

/**
 * Replaces the old "From attention to pipeline" block.
 *
 * That section led with "200+ projects / 95% client satisfaction / 4+ years",
 * which are the three weakest proof types available: unverifiable, generic,
 * and — in the case of the years count — actively working against you. The
 * node diagram beside them described a process rather than a result.
 *
 * These figures are the ones already published elsewhere on the site, so the
 * claims are unchanged; they are just given the weight they deserve.
 */
export function ProofLedger() {
  return (
    <section className="proof-ledger" id="services" aria-labelledby="proof-ledger-title">
      <div className="section-inner">
        <header className="proof-ledger-head">
          <div>
            <p className="proof-ledger-eyebrow">
              <span className="proof-ledger-dot" aria-hidden="true" />
              <Copy page="growth" field="badge">Selected outcomes</Copy>
            </p>
            <h2 id="proof-ledger-title">
              <Copy page="growth" field="heading1">Attention is the input.</Copy> <em><Copy page="growth" field="heading2">Revenue is the output.</Copy></em>
            </h2>
          </div>
          <p className="proof-ledger-lead">
            <Copy page="growth" field="intro">Three engagements, three numbers. Each one is a result we can walk you through on a
            call — not a rounded-up total.</Copy>
          </p>
        </header>

        <ol className="proof-ledger-rows">
          {outcomes.map((item,i) => (
            <li className="proof-row" key={item.figure + item.unit}>
              <p className="proof-row-figure">
                <strong><Copy page="growth" field={"figure"+(i+1)}>{item.figure}</Copy></strong>
                <span><Copy page="growth" field={"unit"+(i+1)}>{item.unit}</Copy></span>
              </p>
              <p className="proof-row-detail"><Copy page="growth" field={"detail"+(i+1)}>{item.detail}</Copy></p>
            </li>
          ))}
        </ol>

        <div className="proof-ledger-foot">
          <a className="proof-ledger-cta" href="/booking" data-insight="proof-ledger-booking">
            <span><Copy page="growth" field="button">Talk through how we would do it for you</Copy></span>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M5 12h13M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
