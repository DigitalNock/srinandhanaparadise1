import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
} from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Select from "@radix-ui/react-select";
import { PROJECT } from "./data.js";

const LeadContext = createContext(null);
export const useLead = () => useContext(LeadContext);

const store = {
  get(area, key) {
    try {
      return window[area].getItem(key);
    } catch {
      return null;
    }
  },
  set(area, key, value) {
    try {
      window[area].setItem(key, value);
    } catch {
      /* storage unavailable */
    }
  },
};

const UNLOCK_KEY = "snp_enquired";
const POPUP_KEY = "snp_popup_seen";

export const MODAL_COPY = {
  popup: {
    title: "Get the price list and site visit slots",
    text: "Share your details and our team will call you back with current availability.",
    button: "Request a call back",
  },
  brochure: {
    title: "Download the brochure",
    text: "Enter your details and the brochure will download right away.",
    button: "Download brochure",
  },
  floorplan: {
    title: "View all floor plans",
    text: "Enter your details to unlock the wing-wise floor plans and unit sizes.",
    button: "Unlock floor plans",
  },
  sitevisit: {
    title: "Book a site visit",
    text: "Tell us when suits you and we will confirm the visit by phone.",
    button: "Book site visit",
  },
};

// After a successful enquiry the visitor is sent to the separate thank-you page.
// Its details are passed in sessionStorage so that page can greet them by name.
export const THANKYOU_KEY = "snp_thankyou";
const THANKYOU_URL = `${import.meta.env.BASE_URL}thank-you/`;

function goToThankYou(details) {
  store.set("sessionStorage", THANKYOU_KEY, JSON.stringify(details));
  // short pause so the gtag / fbq lead events can be sent before the page changes
  setTimeout(() => window.location.assign(THANKYOU_URL), 300);
}

export function LeadProvider({ children, ready = true }) {
  const [unlocked, setUnlocked] = useState(
    () => store.get("localStorage", UNLOCK_KEY) === "1",
  );
  const [modal, setModal] = useState(null); // null | 'popup' | 'brochure' | 'floorplan' | 'sitevisit'

  const openModal = useCallback((mode) => setModal(mode), []);
  const closeModal = useCallback(() => setModal(null), []);

  const onLeadSuccess = useCallback((source) => {
    setUnlocked(true);
    store.set("localStorage", UNLOCK_KEY, "1");
    store.set("sessionStorage", POPUP_KEY, "1");
    try {
      window.gtag?.("event", "generate_lead", { form_source: source });
      window.fbq?.("track", "Lead", {
        content_name: "Sri Nandana Paradise",
        source,
      });
    } catch {
      /* analytics optional */
    }
  }, []);

  // Enquiry popup a few seconds after load, once per session, never after an enquiry.
  useEffect(() => {
    if (!ready || unlocked || store.get("sessionStorage", POPUP_KEY)) return;
    const t = setTimeout(() => {
      store.set("sessionStorage", POPUP_KEY, "1");
      setModal((m) => m ?? "popup");
    }, 7000);
    return () => clearTimeout(t);
  }, [unlocked, ready]);

  return (
    <LeadContext.Provider
      value={{ unlocked, modal, openModal, closeModal, onLeadSuccess }}
    >
      {children}
    </LeadContext.Provider>
  );
}

function readUtm() {
  try {
    const p = new URLSearchParams(window.location.search);
    const out = {};
    [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "gclid",
      "fbclid",
    ].forEach((k) => {
      if (p.get(k)) out[k] = p.get(k);
    });
    return out;
  } catch {
    return {};
  }
}

// Vercel runs api/send-mail.js; Hostinger / XAMPP run send-mail.php.
// Set VITE_MAIL_ENDPOINT to override (e.g. a custom domain on Vercel: /api/send-mail).
const MAIL_ENDPOINT =
  import.meta.env.VITE_MAIL_ENDPOINT ||
  (typeof location !== "undefined" && location.hostname.endsWith(".vercel.app")
    ? "/api/send-mail"
    : "./send-mail.php");

const PHONE_RE = /^(?:\+?91)?[6-9]\d{9}$/;

const CONFIG_OPTIONS = [
  "2 BHK (1205 – 1240 sq.ft)",
  "3 BHK (1475 – 1655 sq.ft)",
  "Not decided yet",
];

export function LeadForm({
  source,
  button = "Send enquiry",
  showMessage = false,
  dark = false,
  onDone,
  context = "",
  defaultConfig = "",
}) {
  const { onLeadSuccess } = useLead();
  const [values, setValues] = useState({
    name: "",
    phone: "",
    email: "",
    configuration: defaultConfig,
    message: "",
    consent: true,
    website: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | redirecting | error
  const [serverMsg, setServerMsg] = useState("");
  const idp = `f-${useId().replace(/:/g, "")}`;

  const set = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((s) => ({ ...s, [k]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (values.name.trim().length < 2) e.name = "Enter your name.";
    const phone = values.phone.replace(/[\s-]/g, "");
    if (!PHONE_RE.test(phone)) e.phone = "Enter a 10-digit mobile number.";
    if (
      values.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())
    )
      e.email = "Enter a valid email or leave it blank.";
    if (!values.consent) e.consent = "Tick this box so we can contact you.";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus("sending");
    setServerMsg("");
    try {
      const res = await fetch(MAIL_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          message: [context, values.message].filter(Boolean).join("\n"),
          phone: values.phone.replace(/[\s-]/g, ""),
          source,
          page: window.location.href,
          ...readUtm(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!data) {
        // the PHP script didn't answer with JSON: it isn't running or wasn't found
        throw new Error(
          import.meta.env.DEV
            ? `Mail script not reachable (HTTP ${res.status}). Check that Apache is running in the XAMPP control panel, or see vite.config.js.`
            : "The enquiry could not be sent.",
        );
      }
      if (!res.ok || !data.ok) {
        throw new Error(
          import.meta.env.DEV && data.debug
            ? `${data.message} (${data.debug})`
            : data.message || "The enquiry could not be sent.",
        );
      }
      setStatus("redirecting");
      onLeadSuccess(source);
      goToThankYou({
        name: values.name.trim(),
        phone: values.phone.replace(/[\s-]/g, ""),
        configuration: values.configuration,
        source,
      });
    } catch (err) {
      setStatus("error");
      if (err instanceof TypeError)
        err.message = import.meta.env.DEV
          ? "Mail script not reachable. Is the PHP server running?"
          : "The enquiry could not be sent.";
      setServerMsg(`${err.message} You can also call ${PROJECT.phone}.`);
    }
  };

  return (
    <form
      className={`lead-form ${dark ? "on-dark" : ""}`}
      onSubmit={submit}
      noValidate
    >
      <div className="field">
        <label htmlFor={`${idp}-name`}>Name</label>
        <input
          id={`${idp}-name`}
          autoComplete="name"
          value={values.name}
          onChange={set("name")}
          aria-invalid={!!errors.name}
        />
        {errors.name && <span className="err">{errors.name}</span>}
      </div>
      <div className="field">
        <label htmlFor={`${idp}-phone`}>Mobile number</label>
        <input
          id={`${idp}-phone`}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={set("phone")}
          aria-invalid={!!errors.phone}
        />
        {errors.phone && <span className="err">{errors.phone}</span>}
      </div>
      <div className="field">
        <label htmlFor={`${idp}-email`}>
          Email <span className="opt">(optional)</span>
        </label>
        <input
          id={`${idp}-email`}
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set("email")}
          aria-invalid={!!errors.email}
        />
        {errors.email && <span className="err">{errors.email}</span>}
      </div>
      <div className="field">
        <label htmlFor={`${idp}-cfg`}>Looking for</label>
        <Select.Root
          value={values.configuration}
          onValueChange={(v) => setValues((s) => ({ ...s, configuration: v }))}
        >
          <Select.Trigger id={`${idp}-cfg`} className="select-trigger">
            <Select.Value placeholder="Select" />
            <Select.Icon className="select-icon">
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                aria-hidden="true"
              >
                <path
                  d="M2 4l4 4 4-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content
              className="select-content"
              position="popper"
              sideOffset={4}
            >
              <Select.Viewport>
                {CONFIG_OPTIONS.map((o) => (
                  <Select.Item key={o} value={o} className="select-item">
                    <Select.ItemText>{o}</Select.ItemText>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </div>
      {showMessage && (
        <div className="field full">
          <label htmlFor={`${idp}-msg`}>
            Message <span className="opt">(optional)</span>
          </label>
          <textarea
            id={`${idp}-msg`}
            rows="3"
            value={values.message}
            onChange={set("message")}
          />
        </div>
      )}
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={set("website")}
          />
        </label>
      </div>
      <label className="consent full">
        <input
          type="checkbox"
          checked={values.consent}
          onChange={set("consent")}
        />
        <span>
          I agree to be contacted by Sri Nandana Infra by call, SMS, email or
          WhatsApp about this project.
        </span>
      </label>
      {errors.consent && <span className="err full">{errors.consent}</span>}
      <button
        className="btn btn-gold full"
        type="submit"
        disabled={status === "sending" || status === "redirecting"}
      >
        {status === "sending"
          ? "Sending…"
          : status === "redirecting"
            ? "Thank you! Redirecting…"
            : button}
      </button>
      {status === "error" && (
        <p className="err full" role="alert">
          {serverMsg}
        </p>
      )}
    </form>
  );
}

export function EnquiryModal() {
  const { modal, closeModal } = useLead();
  const [last, setLast] = useState("popup");
  useEffect(() => {
    if (modal) setLast(modal);
  }, [modal]);
  const mode = modal || last;
  const copy = MODAL_COPY[mode] || MODAL_COPY.popup;

  return (
    <Dialog.Root
      open={!!modal}
      onOpenChange={(o) => {
        if (!o) closeModal();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="modal-overlay" />
        <Dialog.Content className="modal">
          <div className="modal-inner">
            <Dialog.Close className="modal-close" aria-label="Close">
              ×
            </Dialog.Close>
            <aside className="modal-side">
              <img
                src="./images/paradise-logo-gold.webp"
                alt="Sri Nandana Paradise"
              />
              <ul>
                <li>BMRDA approved, RERA registered</li>
                <li>CC &amp; OC project, E-Khatha flats</li>
                <li> 100% Vastu</li>
                <li>Loans from all major banks</li>
              </ul>
            </aside>
            <div className="modal-body">
              <Dialog.Title className="modal-title">{copy.title}</Dialog.Title>
              <Dialog.Description className="modal-text">
                {copy.text}
              </Dialog.Description>
              <LeadForm key={mode} source={mode} button={copy.button} />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
