"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { FAQS, QUOTE_ANCHOR } from "./content";
import { track } from "@/lib/analytics/track";
import TrackedLink from "./TrackedLink";
import { CONTAINER, EYEBROW, FOCUS, H2, LEAD, SECTION_Y, TEXT_LINK } from "./ui";

export default function FAQ() {
  const baseId = useId();
  const [open, setOpen] = useState(0);

  const toggle = (index, question) => {
    const willOpen = open !== index;
    setOpen(willOpen ? index : -1);
    track("faq_interaction", {
      faq_question: question,
      action: willOpen ? "open" : "close",
    });
  };

  return (
    <section id="faq" aria-labelledby="mf-faq-title" className={`${SECTION_Y} bg-wm-surface-soft`}>
      <div className={`${CONTAINER} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className={EYEBROW}>FAQ</p>
          <h2 id="mf-faq-title" className={H2}>
            Metal Fabrication Questions, Answered
          </h2>
          <p className={LEAD}>
            Still have a question?{" "}
            <TrackedLink
              href={QUOTE_ANCHOR}
              className={TEXT_LINK}
              event="cta_click"
              params={{ cta_name: "request_quote", cta_location: "faq" }}
            >
              Send us your requirement
            </TrackedLink>{" "}
            and we will get back to you.
          </p>
        </div>

        <ul className="grid gap-3">
          {FAQS.map((faq, index) => {
            const isOpen = open === index;
            const btnId = `${baseId}-q-${index}`;
            const panelId = `${baseId}-a-${index}`;
            return (
              <li
                key={faq.question}
                className={`rounded-(--wm-radius-md) border bg-white transition-colors motion-reduce:transition-none ${
                  isOpen ? "border-wm-border-blue shadow-(--wm-shadow-sm)" : "border-wm-border"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    id={btnId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index, faq.question)}
                    className={`${FOCUS} flex min-h-14 w-full items-center justify-between gap-4 rounded-(--wm-radius-md) px-5 py-4 text-left text-base font-bold text-wm-heading sm:px-6 sm:text-[17px]`}
                  >
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-wm-surface-icon text-wm-primary-dark"
                    >
                      {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                    </span>
                  </button>
                </h3>
                {/* Kept in the DOM (hidden) so answers stay crawlable. */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                  className="px-5 pb-5 leading-relaxed text-wm-body sm:px-6"
                >
                  <p>{faq.answer}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
