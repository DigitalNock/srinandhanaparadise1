import { PROJECT, img } from "../data.js";
import { useLead } from "../lead.jsx";
import Icon from "../Icon.jsx";
import "./footer.css";

const EXPLORE = [
  ["Home", "#top"],
  ["Overview", "#overview"],
  ["Amenities", "#amenities"],
  ["Master plan", "#amenities"],
  ["Construction", "#construction"],
  ["Floor plans", "#floor-plans"],
  ["Specifications", "#specifications"],
  ["Location", "#location"],
];

export default function Footer() {
  const { openModal } = useLead();
  const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="ft">
      <div className="ft-cta">
        <div className="wrap ft-cta-inner">
          <p className="ft-cta-title">
            Your <em>Paradise</em> home is waiting.
          </p>
          <button
            type="button"
            className="ft-cta-btn"
            onClick={() => openModal("sitevisit")}
          >
            Schedule a site visit
          </button>
        </div>
      </div>

      <div className="wrap ft-main">
        <div className="ft-brand">
          <img
            className="ft-logo"
            src={img("paradise-logo-gold-cut.webp")}
            alt="Sri Nandana Paradise"
            loading="lazy"
          />
          <p>
            2 &amp; 3 BHK luxury residential apartments @ Ananthanagar Road,
            Hilalige Main Road, nearby Gold Coins Club, Andapura, off Electronic
            City Phase-2.
          </p>
          <div className="ft-dev">
            <span>Project by</span>
            <img
              src={img("sri-nandana-infra-logo.webp")}
              alt="Sri Nandana Infra"
              loading="lazy"
            />
          </div>
        </div>

        <nav className="ft-col" aria-labelledby="ft-explore">
          <h2 id="ft-explore" className="ft-head">
            Explore
          </h2>
          <ul className="ft-links">
            {EXPLORE.map(([label, href]) => (
              <li key={label}>
                <a href={href}>{label}</a>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => openModal("brochure")}>
                E-brochure
              </button>
            </li>
          </ul>
        </nav>

        <div className="ft-col">
          <h2 className="ft-head">Visit &amp; contact</h2>
          <ul className="ft-contact">
            <li>
              <Icon name="pin" size={20} />
              <a href={PROJECT.mapLink} target="_blank" rel="noreferrer">
                Hilalige Rd, Nearby Gold Coins Club, Glass Factory Layout,
                Electronic City Phase-2, Andapura, Karnataka 560100
              </a>
            </li>
            <li>
              <Icon name="phone" size={20} />
              <a href={PROJECT.phoneHref}>{PROJECT.phone}</a>
            </li>
            <li>
              <Icon name="mail" size={20} />
              <a href={`mailto:${PROJECT.email}`}>{PROJECT.email}</a>
            </li>
            <li>
              <svg
                className="icon"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5" />
              </svg>
              <span>RERA No: {PROJECT.rera}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="ft-bottom">
        <div className="wrap ft-bottom-inner">
          <p>
            © {new Date().getFullYear()} Sri Nandana Infra. All rights reserved.
          </p>
          <button type="button" className="ft-top" onClick={toTop}>
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
