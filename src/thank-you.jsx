// Separate thank-you page shown after an enquiry: /thank-you/
import { StrictMode, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { PROJECT } from "./data.js";
import { WhatsAppIcon } from "./Icon.jsx";
import "./styles.css";
import "./thank-you.css";

// This page lives one folder below the home page, so relative links are resolved from there.
const THANKYOU_KEY = "snp_thankyou"; // same key as in lead.jsx

const HOME = new URL("../", window.location.href).href;
const fromHome = (p) => new URL(p, HOME).href;

function readLead() {
  try {
    return JSON.parse(sessionStorage.getItem(THANKYOU_KEY) || "null");
  } catch {
    return null;
  }
}

function downloadBrochure() {
  const a = document.createElement("a");
  a.href = fromHome(PROJECT.brochure);
  a.download = "Sri-Nandana-Paradise-Brochure.pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function ThankYou() {
  const lead = useMemo(readLead, []);
  const first = lead?.name?.split(" ")[0];
  const source = lead?.source;

  // brochure requests: start the download as soon as the page opens (only once)
  useEffect(() => {
    if (source !== "brochure") return;
    try {
      if (sessionStorage.getItem("snp_brochure_done")) return;
      sessionStorage.setItem("snp_brochure_done", "1");
    } catch {
      /* storage unavailable */
    }
    const t = setTimeout(downloadBrochure, 600);
    return () => clearTimeout(t);
  }, [source]);

  const note =
    source === "brochure"
      ? "Your brochure download has started. If it didn't, use the button below."
      : source === "floorplan"
        ? "The wing-wise floor plans and unit sizes are now unlocked on the website."
        : source === "sitevisit"
          ? "We will call you to confirm a convenient date and time for your site visit."
          : "Our team will share the price list, availability and site visit slots with you.";

  return (
    <main className="ty">
      <img className="ty-bg" src={fromHome("images/day-view.webp")} alt="" aria-hidden="true" />
      <div className="ty-shade" />

      <div className="ty-card" role="status">
        <img className="ty-logo" src={fromHome("images/paradise-logo-gold-cut.webp")} alt="Sri Nandana Paradise" />

        <span className="ty-check" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="34" height="34">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>

        <h1 className="ty-title">Thank you{first ? `, ${first}` : ""}!</h1>
        <p className="ty-text">
          We have received your enquiry.{" "}
          {lead?.phone ? (
            <>Our team will call you shortly on <strong>+91 {lead.phone}</strong>.</>
          ) : (
            <>Our team will call you shortly.</>
          )}
        </p>
        <p className="ty-note">{note}</p>

        <div className="ty-actions">
          <a className="btn btn-gold" href={HOME}>← Back to Home</a>
          {source === "brochure" && (
            <button type="button" className="btn btn-ghost" onClick={downloadBrochure}>
              Download brochure
            </button>
          )}
          {source === "floorplan" && (
            <a className="btn btn-ghost" href={`${HOME}#floor-plans`}>View floor plans</a>
          )}
          <a className="btn btn-ghost" href={PROJECT.whatsapp} target="_blank" rel="noreferrer">
            <WhatsAppIcon size={18} /> Chat on WhatsApp
          </a>
        </div>

        <p className="ty-call">
          Need help right away? Call <a href={PROJECT.phoneHref}>{PROJECT.phone}</a>
        </p>
      </div>

      <p className="ty-rera">RERA No: {PROJECT.rera}</p>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThankYou />
  </StrictMode>,
);
