"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, Phone, Send } from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";
import TrackedLink from "./TrackedLink";
import {
  BUSINESS,
  PAGE_PATH,
  PROJECT_TYPES,
  TEL_HREF,
  WHATSAPP_HREF,
} from "./content";
import { track } from "@/lib/analytics/track";
import { formatAttribution, getAttribution } from "@/lib/analytics/attribution";
import { BTN_OUTLINE, BTN_PRIMARY, FOCUS, TEXT_LINK } from "./ui";

const CARD =
  "relative rounded-(--wm-radius-lg) border border-wm-border bg-white p-6 shadow-(--wm-shadow-md) sm:p-9";
const INPUT = `${FOCUS} block min-h-12 w-full appearance-none rounded-(--wm-radius-sm) border bg-white px-4 py-3 text-base text-wm-text placeholder:text-wm-muted transition-colors hover:border-wm-primary focus-visible:border-wm-primary-dark motion-reduce:transition-none`;
const ALERT =
  "flex items-start gap-3 rounded-(--wm-radius-sm) border border-(--wm-danger)/30 bg-(--wm-danger)/5 px-4 py-3.5 text-[15px] text-wm-heading";

/*
 * Lead destination: the same EmailJS service/template and Google Apps Script
 * endpoint the previous version of this page used. These EmailJS IDs are
 * public browser identifiers by design (not secrets).
 * Success is confirmed by EmailJS; the Sheets call uses mode "no-cors", so
 * its result cannot be read by the browser and it is sent alongside.
 */
const EMAILJS_SERVICE_ID = "service_d3cmn09";
const EMAILJS_TEMPLATE_ID = "template_896zkcf";
const EMAILJS_PUBLIC_KEY = "VNkGJBgBYKU8OjweK";
const SHEETS_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbz3fVU1goR7DCWhPm-wXYeGYHpAFfv9sjsGfXpCfDQa3ol2JYikB-gn43z8ZhaV145Wjw/exec";

const FORM_NAME = "mf_ahmedabad_quote";
const MIN_FILL_MS = 2500;
const SUBMIT_TIMEOUT_MS = 20000;

const FIELDS = ["name", "phone", "projectType", "location", "description"];
const EMPTY = { name: "", phone: "", projectType: "", location: "", description: "" };

const LABELS = {
  name: "Name",
  phone: "Phone",
  projectType: "Project type",
  location: "Location",
  description: "Project description",
};

function validateField(field, raw) {
  const value = raw.trim();
  switch (field) {
    case "name":
      if (!value) return "Please enter your name.";
      if (value.length < 2) return "Name should be at least 2 characters.";
      if (value.length > 80) return "Name should be under 80 characters.";
      return "";
    case "phone": {
      if (!value) return "Please enter your phone number.";
      const digits = value.replace(/\D/g, "");
      if (!/^(?:91|0)?\d{10}$/.test(digits))
        return "Enter a 10-digit phone number, for example 98765 43210.";
      return "";
    }
    case "projectType":
      return value ? "" : "Please choose a project type.";
    case "location":
      if (!value) return "Please enter the project location.";
      if (value.length < 2) return "Please enter a longer location.";
      if (value.length > 120) return "Location should be under 120 characters.";
      return "";
    case "description":
      return value.length > 1000 ? "Please keep the description under 1000 characters." : "";
    default:
      return "";
  }
}

function validateAll(values) {
  const errors = {};
  FIELDS.forEach((f) => {
    const msg = validateField(f, values[f]);
    if (msg) errors[f] = msg;
  });
  return errors;
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), ms)
    ),
  ]);
}

export default function QuoteForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const submittingRef = useRef(false);
  const startedRef = useRef(false);
  const submittedRef = useRef(false);
  const mountedAtRef = useRef(0);
  const interactedRef = useRef(new Set());
  const abandonedRef = useRef(new Set());
  const valuesRef = useRef(EMPTY);
  const fieldRefs = useRef({});
  const summaryRef = useRef(null);
  const successRef = useRef(null);

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  // form_field_abandon: fields the visitor touched but left empty/invalid.
  useEffect(() => {
    const reportAbandon = () => {
      if (!startedRef.current || submittedRef.current) return;
      interactedRef.current.forEach((field) => {
        if (abandonedRef.current.has(field)) return;
        const v = valuesRef.current[field];
        const incomplete =
          field === "description" ? !v.trim() : Boolean(validateField(field, v));
        if (incomplete) {
          abandonedRef.current.add(field);
          track("form_field_abandon", {
            form_name: FORM_NAME,
            field_name: field,
            transport_type: "beacon",
          });
        }
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") reportAbandon();
    };
    window.addEventListener("pagehide", reportAbandon);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", reportAbandon);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const startForm = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      track("quote_form_start", { form_name: FORM_NAME });
    }
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    startForm();
    interactedRef.current.add(name);
    setValues((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const onBlur = (e) => {
    const { name, value } = e.target;
    if (!interactedRef.current.has(name)) return;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || status === "success") return;

    const form = e.currentTarget;
    // Honeypot: real visitors never see or fill this field.
    if (form.elements.namedItem("company_website")?.value) {
      submittedRef.current = true;
      setStatus("success");
      return;
    }

    const nextErrors = validateAll(values);
    setErrors(nextErrors);
    setTouched(Object.fromEntries(FIELDS.map((f) => [f, true])));
    const invalid = FIELDS.filter((f) => nextErrors[f]);
    if (invalid.length) {
      setStatus("idle");
      setErrorMessage("");
      track("quote_form_error", {
        form_name: FORM_NAME,
        error_type: "validation",
        error_fields: invalid.join(","),
      });
      fieldRefs.current[invalid[0]]?.focus();
      return;
    }

    if (Date.now() - mountedAtRef.current < MIN_FILL_MS) {
      setStatus("error");
      setErrorMessage("That was very quick. Please check your details and press Send again.");
      track("quote_form_error", { form_name: FORM_NAME, error_type: "too_fast" });
      return;
    }

    submittingRef.current = true;
    setStatus("submitting");
    setErrorMessage("");

    const typeLabel =
      PROJECT_TYPES.find((t) => t.value === values.projectType)?.label || "Other";
    const attribution = getAttribution();
    const touch = attribution.last || attribution.first || {};
    const firstTouch = attribution.first || {};

    const message = [
      `Project type: ${typeLabel}`,
      `Location: ${values.location.trim()}`,
      `Description: ${values.description.trim() || "(not provided)"}`,
      "",
      "--- Lead source ---",
      `Form: Metal Fabrication Ahmedabad landing page (${PAGE_PATH})`,
      formatAttribution(attribution),
    ].join("\n");

    const templateParams = {
      // Keys used by the existing EmailJS template and Sheets script.
      user_name: values.name.trim(),
      user_email: "",
      user_phone: values.phone.trim(),
      user_category: typeLabel,
      message,
      // Additional fields (used only if the template/script reference them).
      user_location: values.location.trim(),
      project_description: values.description.trim(),
      landing_page: PAGE_PATH,
      utm_source: touch.utm_source || "",
      utm_medium: touch.utm_medium || "",
      utm_campaign: touch.utm_campaign || "",
      utm_term: touch.utm_term || "",
      utm_content: touch.utm_content || "",
      gclid: touch.gclid || firstTouch.gclid || "",
      first_utm_source: firstTouch.utm_source || "",
      first_utm_medium: firstTouch.utm_medium || "",
      first_utm_campaign: firstTouch.utm_campaign || "",
    };

    try {
      // Loaded on demand so the SDK is not part of the initial page JS.
      const { default: emailjs } = await import("@emailjs/browser");
      const sheets = fetch(SHEETS_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(templateParams),
        keepalive: true,
      }).catch(() => {
        // Opaque no-cors request: failures cannot be confirmed either way.
      });

      await withTimeout(
        emailjs.send(
          EMAILJS_SERVICE_ID,
          EMAILJS_TEMPLATE_ID,
          templateParams,
          { publicKey: EMAILJS_PUBLIC_KEY }
        ),
        SUBMIT_TIMEOUT_MS
      );
      await sheets;

      submittedRef.current = true;
      track("quote_form_submit", {
        form_name: FORM_NAME,
        lead_type: values.projectType,
      });
      setStatus("success");
      setValues(EMPTY);
    } catch (err) {
      const timeout = err instanceof Error && err.message === "timeout";
      track("quote_form_error", {
        form_name: FORM_NAME,
        error_type: timeout ? "submission_timeout" : "submission_failed",
      });
      setStatus("error");
      setErrorMessage(
        "We could not send your enquiry. Please try again, or call or WhatsApp us directly."
      );
      requestAnimationFrame(() => summaryRef.current?.focus());
    } finally {
      submittingRef.current = false;
    }
  };

  if (status === "success") {
    return (
      <div className={CARD}>
        <div role="status" className="py-6 text-center">
          <span
            aria-hidden="true"
            className="inline-grid size-16 place-items-center rounded-full bg-(--wm-success)/10 text-(--wm-success)"
          >
            <CheckCircle2 size={34} />
          </span>
          <h3
            ref={successRef}
            tabIndex={-1}
            className="mt-5 text-2xl font-extrabold tracking-tight text-wm-heading outline-none"
          >
            Thank you. Your enquiry has been sent.
          </h3>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-wm-body">
            Our team will contact you on the phone number you shared to discuss
            your requirement. For anything urgent, call or WhatsApp us.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <TrackedLink
              href={TEL_HREF}
              className={BTN_PRIMARY}
              event="phone_click"
              params={{ click_location: "quote_success" }}
            >
              <Phone size={18} aria-hidden="true" />
              {BUSINESS.phoneDisplay}
            </TrackedLink>
            <TrackedLink
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className={BTN_OUTLINE}
              event="whatsapp_click"
              params={{ click_location: "quote_success" }}
            >
              <WhatsAppIcon size={18} className="text-wm-primary-dark" />
              Send photos on WhatsApp
            </TrackedLink>
          </div>
        </div>
      </div>
    );
  }

  const submitting = status === "submitting";
  const invalidFields = FIELDS.filter((f) => touched[f] && errors[f]);

  const fieldProps = (name) => {
    const hasError = Boolean(touched[name] && errors[name]);
    const describedBy = [
      hasError ? `mf-${name}-error` : "",
      name === "description" ? "mf-description-hint" : "",
    ]
      .filter(Boolean)
      .join(" ");
    return {
      id: `mf-${name}`,
      name,
      value: values[name],
      onChange,
      onBlur,
      onFocus: startForm,
      ref: (el) => {
        fieldRefs.current[name] = el;
      },
      className: `${INPUT} ${hasError ? "border-(--wm-danger)" : "border-wm-muted/80"}`,
      "aria-invalid": hasError || undefined,
      "aria-describedby": describedBy || undefined,
    };
  };

  const errorText = (name) =>
    touched[name] && errors[name] ? (
      <p id={`mf-${name}-error`} className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-(--wm-danger)">
        <AlertCircle size={16} aria-hidden="true" />
        {errors[name]}
      </p>
    ) : null;

  const label = (name, text, required = true) => (
    <label htmlFor={`mf-${name}`} className="mb-2 block text-[15px] font-bold text-wm-heading">
      {text}{" "}
      {required ? (
        <span className="text-(--wm-danger)" aria-hidden="true">*</span>
      ) : (
        <span className="font-normal text-wm-muted">(optional)</span>
      )}
    </label>
  );

  return (
    <div className={CARD}>
      <h3 className="text-2xl font-extrabold tracking-tight text-wm-heading">Request a free quote</h3>
      <p className="mt-1.5 text-[15px] text-wm-muted">
        Fields marked * are required. We reply by phone or WhatsApp.
      </p>

      <form
        noValidate
        onSubmit={onSubmit}
        aria-busy={submitting}
        aria-label="Request a free metal fabrication quote"
        className="mt-7 grid gap-5"
      >
        <div ref={summaryRef} tabIndex={-1} aria-live="assertive" className="outline-none empty:hidden">
          {status === "error" && errorMessage && (
            <div role="alert" className={ALERT}>
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>
                {errorMessage}{" "}
                <a href={TEL_HREF} className="font-bold underline">{BUSINESS.phoneDisplay}</a>
              </p>
            </div>
          )}
          {status !== "error" && invalidFields.length > 1 && (
            <div role="alert" className={ALERT}>
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>Please check: {invalidFields.map((f) => LABELS[f]).join(", ")}.</p>
            </div>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            {label("name", "Name")}
            <input {...fieldProps("name")} type="text" autoComplete="name" maxLength={80} required />
            {errorText("name")}
          </div>
          <div>
            {label("phone", "Phone")}
            <input
              {...fieldProps("phone")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="98765 43210"
              maxLength={16}
              required
            />
            {errorText("phone")}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            {label("projectType", "Project type")}
            <div className="relative">
              <select {...fieldProps("projectType")} required>
                <option value="">Select a project type</option>
                {PROJECT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-wm-heading"
              />
            </div>
            {errorText("projectType")}
          </div>
          <div>
            {label("location", "Location")}
            <input
              {...fieldProps("location")}
              type="text"
              autoComplete="address-level2"
              placeholder="e.g. Bopal, Ahmedabad"
              maxLength={120}
              required
            />
            {errorText("location")}
          </div>
        </div>

        <div>
          {label("description", "Project description", false)}
          <textarea
            {...fieldProps("description")}
            rows={4}
            maxLength={1000}
            placeholder="What do you need? Approximate size, design idea or where it will be installed."
          />
          <p id="mf-description-hint" className="mt-2 text-[13px] text-wm-muted">
            You can send reference photos on WhatsApp after submitting.
          </p>
          {errorText("description")}
        </div>

        <div className="absolute -left-[10000px] size-px overflow-hidden" aria-hidden="true">
          <label htmlFor="mf-company-website">Company website</label>
          <input id="mf-company-website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <button
          type="submit"
          aria-disabled={submitting || undefined}
          className={`${BTN_PRIMARY} w-full text-base aria-disabled:cursor-progress aria-disabled:opacity-80`}
        >
          {submitting ? (
            <>
              <span
                aria-hidden="true"
                className="size-[18px] animate-spin rounded-full border-[2.5px] border-white/40 border-t-white motion-reduce:animate-none"
              />
              Sending your enquiry…
            </>
          ) : (
            <>
              <Send size={18} aria-hidden="true" />
              Request a Free Quote
            </>
          )}
        </button>

        <p className="text-[13px] text-wm-muted">
          Your details are used only to respond to this enquiry. See our{" "}
          <a href="/privacy-policy" className={TEXT_LINK}>Privacy Policy</a>.
        </p>
      </form>
    </div>
  );
}
