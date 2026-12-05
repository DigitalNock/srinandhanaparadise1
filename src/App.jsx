import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import * as Accordion from "@radix-ui/react-accordion";
import * as Tabs from "@radix-ui/react-tabs";
import {
  PROJECT,
  NAV,
  HIGHLIGHTS,
  PROMISES,
  AMENITY_LEGEND,
  AMENITY_GALLERY,
  WINGS,
  ISOMETRICS,
  SPECIFICATIONS,
  INTERIORS,
  LOCATION_GROUPS,
  WITHIN_5KM,
  img,
} from "./data.js";
import { LeadProvider, LeadForm, EnquiryModal, useLead } from "./lead.jsx";
import Icon, { WhatsAppIcon } from "./Icon.jsx";
import Preloader from "./components/Preloader.jsx";
import ConstructionTimelapse from "./components/ConstructionTimelapse.jsx";
import Footer from "./components/Footer.jsx";
import UnitFinder from "./components/UnitFinder.jsx";
import { setupAnimations } from "./animations.js";

function Ornament({ light = false }) {
  return (
    <svg
      className={`ornament ${light ? "light" : ""}`}
      viewBox="0 0 220 18"
      aria-hidden="true"
    >
      <path d="M0 9h86M134 9h86" />
      <path
        d="M110 2c-3 4-3 10 0 14 3-4 3-10 0-14zM110 9c-6-5-14-5-20 0 6 3 14 3 20 0zM110 9c6-5 14-5 20 0-6 3-14 3-20 0z"
        className="fill"
      />
    </svg>
  );
}

function SectionHead({ title, intro, light = false, id }) {
  return (
    <header className={`section-head ${light ? "light" : ""}`}>
      <h2 id={id} data-split>
        {title}
      </h2>
      <Ornament light={light} />
      {intro && <p>{intro}</p>}
    </header>
  );
}

function Header() {
  const { openModal } = useLead();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <>
      <div className="topbar">
        <div className="wrap topbar-inner">
          <span>RERA No: {PROJECT.rera}</span>
          <span className="topbar-links">
            <a href={PROJECT.phoneHref}>
              <Icon name="phone" size={14} /> {PROJECT.phone}
            </a>
            <a href={`mailto:${PROJECT.email}`}>
              <Icon name="mail" size={14} /> {PROJECT.email}
            </a>
          </span>
        </div>
      </div>
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <span className="scroll-progress" aria-hidden="true" />
        <div className="wrap header-inner">
          <a
            href="#top"
            className="brand"
            aria-label="Sri Nandana Paradise home"
          >
            <img
              src={img("paradise-logo.webp")}
              alt="Sri Nandana Paradise"
              width="900"
              height="353"
            />
          </a>
          <nav className={`nav ${open ? "open" : ""}`} aria-label="Main">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)}>
                {n.label}
              </a>
            ))}
            <button
              className="btn btn-outline nav-cta"
              onClick={() => {
                setOpen(false);
                openModal("brochure");
              }}
            >
              <Icon name="download" size={16} /> Brochure
            </button>
          </nav>
          <button
            className="menu-btn"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </header>
    </>
  );
}

function Hero() {
  const { openModal } = useLead();
  return (
    <section className="hero" id="top">
      <div className="hero-img">
        <img
          src={img("day-view.webp")}
          alt="Sri Nandana Paradise apartment building, artist's impression"
          fetchpriority="high"
        />
      </div>
      <div className="wrap hero-grid">
        <div className="hero-panel leafy">
          <p className="hero-kicker reveal">By Sri Nandana Infra</p>
          <h1>Designed for modern family living</h1>
          <p className="hero-sub reveal">
            2 &amp; 3 BHK luxury apartments at {PROJECT.shortLocation}.
          </p>
          <dl className="hero-facts reveal">
            <div>
              <dt>2 BHK</dt>
              <dd>1205 – 1240 sq.ft</dd>
            </div>
            <div>
              <dt>3 BHK</dt>
              <dd>1500 – 1650 sq.ft</dd>
            </div>
            <div>
              <dt>Open space</dt>
              <dd>56%</dd>
            </div>
          </dl>
          <div className="hero-actions reveal">
            <button
              className="btn btn-gold"
              onClick={() => openModal("sitevisit")}
            >
              Book a site visit
            </button>
            <a className="btn btn-ghost" href="#construction">
              Watch it being built
            </a>
          </div>
        </div>
        <div className="hero-form card">
          <h2>Enquire now</h2>
          <p>Get the price list, floor plans and offers on call.</p>
          <LeadForm source="hero" button="Get a call back" />
        </div>
      </div>
      <span className="impression">Artist's impression</span>
    </section>
  );
}

function Highlights() {
  const item = (h, i, dup) => (
    <li key={`${dup ? "d" : "o"}${i}`} aria-hidden={dup || undefined}>
      <strong>{h.title}</strong>
      <span>{h.note}</span>
    </li>
  );
  return (
    <section className="highlights" aria-label="Project highlights">
      <div className="marquee">
        <ul className="marquee-track">
          {HIGHLIGHTS.map((h, i) => item(h, i, false))}
          {HIGHLIGHTS.map((h, i) => item(h, i, true))}
        </ul>
      </div>
    </section>
  );
}

function Overview() {
  return (
    <section className="section overview" id="overview">
      <div className="wrap overview-grid">
        <figure className="overview-img">
          <img
            src={img("aerial-view.webp")}
            alt="Aerial view of Sri Nandana Paradise with landscaped edges"
            loading="lazy"
          />
          <figcaption>Artist's impression</figcaption>
        </figure>
        <div className="overview-text">
          <h2>A thoughtfully designed community surrounded by greenery</h2>
          <Ornament />
          <p>
            Discover a welcoming residential community where contemporary
            architecture meets open green surroundings. With elegant apartment
            façades, landscaped edges and a well-planned entrance, the
            development creates a sense of comfort, privacy and pride from the
            moment you arrive.
          </p>
          <h3>Designed for modern life</h3>
          <p>
            Well-planned balconies, expansive windows and inviting outdoor views
            bring light, air and a sense of openness into everyday living.
          </p>
          <dl className="stat-row">
            <div>
              <dt data-count="3">3</dt>
              <dd>Wings</dd>
            </div>
            <div>
              <dt data-count="25">25</dt>
              <dd>Homes per floor</dd>
            </div>
            <div>
              <dt data-count="56">56</dt>
              <dd>% open space</dd>
            </div>
            <div>
              <dt data-count="20">20</dt>
              <dd>Amenities</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function PromiseSection() {
  return (
    <section className="section promise leafy" aria-labelledby="promise-title">
      <div className="wrap promise-grid">
        <div>
          <h2 id="promise-title" data-split>
            Move closer to your dream
          </h2>
          <Ornament light />
          <p className="promise-lead">
            Choose a home at Sri Nandana Paradise and
          </p>
          <ul className="promise-list">
            {PROMISES.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <img
          className="promise-img"
          src={img("promise-leaves.webp")}
          alt="Green leaves and butterflies on grass"
          loading="lazy"
        />
      </div>
    </section>
  );
}

function Amenities() {
  return (
    <section className="amenities" id="amenities">
      <div className="amenity-pin">
        <div className="wrap amenity-head">
          <SectionHead title="Amenities for every age" />
        </div>
        <div className="gallery-viewport">
          <div className="gallery">
            {AMENITY_GALLERY.map((g) => (
              <figure key={g.src}>
                <img src={img(g.src)} alt={g.alt} loading="lazy" />
                <figcaption>{g.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap">
        <div className="masterplan">
          <div className="masterplan-head">
            <h3>Ground floor plan</h3>
            <p>Numbers on the plan match the list below.</p>
          </div>
          <a
            href={img("master-plan.webp")}
            target="_blank"
            rel="noreferrer"
            className="zoomable"
          >
            <img
              src={img("master-plan.webp")}
              alt="Ground floor master plan showing amenities and the three wings"
              loading="lazy"
            />
            <span className="zoom-hint">Open full size</span>
          </a>
          <ol className="legend">
            {AMENITY_LEGEND.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function DayNight() {
  const { openModal } = useLead();
  return (
    <section
      className="daynight"
      aria-label="Sri Nandana Paradise from day to night"
    >
      <div className="dn-day">
        <img src={img("day-view.webp")} alt="" loading="lazy" />
      </div>
      <div className="dn-night">
        <img
          src={img("night-view.webp")}
          alt="Sri Nandana Paradise lit up at dusk, artist's impression"
          loading="lazy"
        />
      </div>
      <div className="dn-shade" />
      <div className="wrap dn-captions">
        <div className="dn-caption dn-caption-day">
          <h2>Designed for modern life</h2>
          <p>
            Well-planned balconies, expansive windows and inviting outdoor views
            bring light, air and a sense of openness into everyday living.
          </p>
        </div>
        <div className="dn-caption dn-caption-night">
          <h2>A peaceful retreat, right at home</h2>
          <button
            className="btn btn-gold"
            onClick={() => openModal("sitevisit")}
          >
            Book a site visit
          </button>
        </div>
      </div>
      <span className="impression">Artist's impression</span>
    </section>
  );
}

function Specifications() {
  return (
    <section className="section specs" id="specifications">
      <div className="wrap">
        <SectionHead
          title="Specifications"
          intro="Built with trusted materials and brands, from the RCC frame to the fittings."
        />
        <Accordion.Root
          type="multiple"
          defaultValue={[SPECIFICATIONS[0].title, SPECIFICATIONS[1].title]}
          className="spec-accordion"
        >
          {SPECIFICATIONS.map((sp) => (
            <Accordion.Item
              key={sp.title}
              value={sp.title}
              className="spec-item"
            >
              <Accordion.Header asChild>
                <h3>
                  <Accordion.Trigger className="spec-trigger">
                    {sp.title}
                    <span className="spec-plus" aria-hidden="true" />
                  </Accordion.Trigger>
                </h3>
              </Accordion.Header>
              <Accordion.Content className="spec-content">
                <ul>
                  {sp.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
        <div className="interiors">
          {INTERIORS.map((i) => (
            <img key={i.src} src={img(i.src)} alt={i.alt} loading="lazy" />
          ))}
        </div>
        <p className="note">Interior images are for representation only.</p>
      </div>
    </section>
  );
}

function Location() {
  return (
    <section className="section location" id="location">
      <div className="wrap">
        <SectionHead
          title="A perfect blend of tradition and modernity"
          intro="In South Bengaluru's epicentre, just minutes from Electronic City, Hosur Road and four metro stations."
        />
        <div className="loc-grid">
          <div className="loc-map">
            <Tabs.Root defaultValue="map" className="loc-card">
              <div className="loc-card-head">
                <h3>Where it is</h3>
                <Tabs.List className="loc-switch" aria-label="Map view">
                  <Tabs.Trigger value="map" className="loc-switch-btn">
                    Neighbourhood
                  </Tabs.Trigger>
                  <Tabs.Trigger value="google" className="loc-switch-btn">
                    Google Maps
                  </Tabs.Trigger>
                </Tabs.List>
              </div>
              <Tabs.Content value="map" className="loc-frame">
                <a
                  href={img("location-map.webp")}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open the neighbourhood map full size"
                >
                  <img
                    src={img("location-map.webp")}
                    alt="Neighbourhood map around Sri Nandana Paradise"
                    loading="lazy"
                  />
                </a>
              </Tabs.Content>
              <Tabs.Content value="google" className="loc-frame">
                <iframe
                  title="Sri Nandana Paradise on Google Maps"
                  src={PROJECT.mapEmbed}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </Tabs.Content>
              <div className="loc-card-foot">
                <img
                  className="loc-qr"
                  src={img("google-map-qr.webp")}
                  alt="QR code for the Google Maps location"
                  loading="lazy"
                />
                <div className="loc-addr">
                  <p>{PROJECT.addressLines.join(" ")}</p>
                  <a
                    className="btn btn-gold"
                    href={PROJECT.mapLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="pin" size={18} /> Get directions
                  </a>
                </div>
              </div>
            </Tabs.Root>
          </div>
          <div className="loc-list">
            <Accordion.Root
              type="single"
              collapsible
              defaultValue={LOCATION_GROUPS[0].title}
              className="loc-acc"
            >
              {LOCATION_GROUPS.map((g) => (
                <Accordion.Item
                  key={g.title}
                  value={g.title}
                  className="loc-item"
                >
                  <Accordion.Header asChild>
                    <h3>
                      <Accordion.Trigger className="loc-trigger">
                        <span className="loc-ico">
                          <Icon name={g.icon} />
                        </span>
                        <span className="loc-title">{g.title}</span>
                        <span className="loc-sum">{g.summary}</span>
                        <span className="loc-chev" aria-hidden="true" />
                      </Accordion.Trigger>
                    </h3>
                  </Accordion.Header>
                  <Accordion.Content className="loc-content">
                    <ul>
                      {g.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </Accordion.Content>
                </Accordion.Item>
              ))}
            </Accordion.Root>
            <div className="within">
              <h3>Prime location, less than 5 km to</h3>
              <ul>
                {WITHIN_5KM.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { openModal } = useLead();
  return (
    <section className="section contact" id="contact">
      <div className="wrap contact-grid">
        <div className="contact-info">
          <h2 data-split>Visit Sri Nandana Paradise</h2>
          <Ornament />
          <p className="addr">
            <Icon name="pin" />{" "}
            <span>
              {PROJECT.addressLines.map((l) => (
                <span key={l}>
                  {l}
                  <br />
                </span>
              ))}
            </span>
          </p>
          <p>
            <Icon name="phone" />{" "}
            <a href={PROJECT.phoneHref}>{PROJECT.phone}</a>
          </p>
          <p>
            <Icon name="mail" />{" "}
            <a href={`mailto:${PROJECT.email}`}>{PROJECT.email}</a>
          </p>
          <div className="loan">
            <Icon name="bank" size={28} />
            <p>Loans approved by all major banks and financial institutions.</p>
          </div>
          <button
            className="btn btn-outline"
            onClick={() => openModal("brochure")}
          >
            <Icon name="download" size={18} /> Download brochure
          </button>
          <div className="developer">
            <img
              src={img("sri-nandana-infra-logo.webp")}
              alt="Sri Nandana Infra"
              loading="lazy"
            />
            <p>
              A project by Sri Nandana Infra, also the developer of Sri Nandana
              Signature nearby.
            </p>
          </div>
        </div>
        <div className="contact-form card">
          <h2>Send an enquiry</h2>
          <p>Our team replies within one working day.</p>
          <LeadForm source="contact" button="Send enquiry" showMessage />
        </div>
      </div>
    </section>
  );
}

function FloatingActions() {
  const { openModal } = useLead();
  return (
    <>
      <div className="floating" aria-label="Quick contact">
        <a
          className="fab fab-wa"
          href={PROJECT.whatsapp}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
        >
          <WhatsAppIcon size={28} />
        </a>
        <a
          className="fab fab-call"
          href={PROJECT.phoneHref}
          aria-label={`Call ${PROJECT.phone}`}
        >
          <Icon name="phone" size={24} />
        </a>
      </div>
      <div className="mobile-bar">
        <a href={PROJECT.phoneHref}>
          <Icon name="phone" size={18} /> Call
        </a>
        <a href={PROJECT.whatsapp} target="_blank" rel="noreferrer">
          <WhatsAppIcon size={18} /> WhatsApp
        </a>
        <button onClick={() => openModal("popup")}>Enquire</button>
      </div>
    </>
  );
}

function Page() {
  const rootRef = useRef(null);
  const timelapseRef = useRef(null);
  const [ready, setReady] = useState(false);
  const onLoaded = useCallback(() => setReady(true), []);

  useLayoutEffect(() => {
    if (!ready) return;
    return setupAnimations(rootRef.current, { timelapse: timelapseRef });
  }, [ready]);

  return (
    <LeadProvider ready={ready}>
      <Preloader onDone={onLoaded} />
      <div ref={rootRef} className={ready ? "is-ready" : "is-waiting"}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">
          <Hero />
          <Highlights />
          <Overview />
          <PromiseSection />
          <Amenities />
          <ConstructionTimelapse ref={timelapseRef} />
          <UnitFinder />
          <DayNight />
          <Specifications />
          <Location />
          <Contact />
        </main>
        <Footer />
        <FloatingActions />
      </div>
      <EnquiryModal />
    </LeadProvider>
  );
}

export default function App() {
  return <Page />;
}
