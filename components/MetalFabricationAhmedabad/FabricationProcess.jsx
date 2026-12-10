import { PROCESS } from "./content";
import { CONTAINER, EYEBROW, H2, LEAD, SECTION_Y } from "./ui";

export default function FabricationProcess() {
  return (
    <section id="process" aria-labelledby="mf-process-title" className={`${SECTION_Y} bg-wm-surface-blue`}>
      <div className={CONTAINER}>
        <div className="max-w-3xl">
          <p className={EYEBROW}>How We Work</p>
          <h2 id="mf-process-title" className={H2}>
            Our Fabrication Process
          </h2>
          <p className={LEAD}>A clear sequence from your first call to installation at site.</p>
        </div>

        <ol className="mt-12 grid gap-0 lg:mt-16 lg:grid-cols-6 lg:gap-6">
          {PROCESS.map((step, i) => {
            const last = i === PROCESS.length - 1;
            return (
              <li key={step.title} className="relative pb-10 pl-16 last:pb-0 lg:pb-0 lg:pl-0 lg:pt-16">
                {!last && (
                  <>
                    <span aria-hidden="true" className="absolute top-12 bottom-0 left-[23px] w-0.5 bg-wm-border-blue lg:hidden" />
                    <span aria-hidden="true" className="absolute top-[23px] right-[-1.5rem] left-12 hidden h-0.5 bg-wm-border-blue lg:block" />
                  </>
                )}
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 grid size-12 place-items-center rounded-full border-2 border-wm-primary bg-white text-sm font-extrabold text-wm-primary-dark"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="pt-2.5 text-lg font-bold leading-snug text-wm-heading lg:pt-0">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-wm-body">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
