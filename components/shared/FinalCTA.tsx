import Link from "next/link";

import { ctaAttributes } from "@/lib/analytics";
import { ACCESS_ONBOARDING_OPEN, links } from "@/lib/site";
import { OnboardingAction } from "@/components/shared/OnboardingAction";

const BUTTON = `
  fx-btn
  fx-btn--primary
  mt-12
  min-w-[150px]

  lg:mt-[calc(var(--u)*46)]
  lg:h-[calc(var(--u)*44)]
  lg:w-[calc(var(--u)*150)]

  lg:rounded-[calc(var(--u)*11)]
  lg:px-0

  lg:text-[calc(var(--u)*13)]
`;

export function FinalCTA() {
  return (
    <section
      id="risk"
      data-px="final-cta"
      className="
        final-cta
        relative isolate w-full overflow-hidden
        bg-white
        [font-family:Lato,Arial,sans-serif]

        min-h-[720px]

        lg:min-h-0
        lg:aspect-[1197/803]
      "
    >
      {/* ====================================================== */}
      {/* PAGE BACKGROUND                                        */}
      {/* ====================================================== */}

      <div
        data-px="final-cta.background"
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
          bg-white
        "
      />

      {/* ====================================================== */}
      {/* CANONICAL FRAME — 1197 × 803                           */}
      {/* ====================================================== */}

      <div
        data-px="final-cta.stage"
        className="
          relative z-10
          mx-auto flex min-h-[720px] w-full
          items-center justify-center
          px-5 py-16

          sm:px-8

          lg:absolute
          lg:inset-0
          lg:min-h-0
          lg:p-0

          lg:[container-type:inline-size]
          lg:[--u:0.083542189cqw]
        "
      >
        {/* ==================================================== */}
        {/* CTA PANEL                                            */}
        {/* ==================================================== */}

        <div
          data-px="final-cta.panel"
          className="
            relative
            flex w-full max-w-[970px]
            min-h-[417px]
            items-center justify-center
            overflow-hidden

            rounded-[7px]
            bg-[#010001]

            lg:absolute
            lg:left-[calc(var(--u)*116)]
            lg:top-[calc(var(--u)*193)]
            lg:h-[calc(var(--u)*417)]
            lg:w-[calc(var(--u)*970)]

            lg:max-w-none
            lg:min-h-0
            lg:rounded-[calc(var(--u)*7)]
          "
        >
          {/* ================================================== */}
          {/* PANEL BACKGROUND                                   */}
          {/* ================================================== */}

          <div
            data-px="final-cta.panel.background"
            aria-hidden="true"
            className="
              pointer-events-none
              absolute inset-0
              bg-[#010001]
            "
          >
            {/* BLUE FIELD */}

            <div
              data-motion="final-cta-blue-field"
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 51.5% 144% at 5.9% -12%, " +
                  "rgb(69,146,241) 0%, " +
                  "rgb(66,141,234) 16%, " +
                  "rgb(60,127,209) 24%, " +
                  "rgb(47,95,161) 32%, " +
                  "rgb(33,60,108) 40%, " +
                  "rgb(23,37,68) 48%, " +
                  "rgb(14,21,40) 56%, " +
                  "rgb(8,11,21) 64%, " +
                  "rgb(4,4,10) 72%, " +
                  "rgba(2,1,3,0.82) 86%, " +
                  "rgba(1,0,1,0) 100%)",
              }}
            />

            {/* PURPLE FIELD */}

            <div
              data-motion="final-cta-purple-field"
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 31% 49% at 95% 109%, " +
                  "rgb(95,62,82) 0%, " +
                  "rgb(65,42,56) 30%, " +
                  "rgb(37,23,32) 40%, " +
                  "rgb(17,10,15) 50%, " +
                  "rgb(6,3,5) 60%, " +
                  "rgba(1,0,1,0) 72%)",
              }}
            />
          </div>

          {/* ================================================== */}
          {/* CONTENT                                            */}
          {/* ================================================== */}

          <div
            data-px="final-cta.content"
            className="
              relative z-10
              flex w-full flex-col
              items-center
              px-6 py-14
              text-center

              lg:absolute
              lg:left-[calc(var(--u)*484)]
              lg:top-[calc(var(--u)*65)]
              lg:w-[calc(var(--u)*620)]
              lg:-translate-x-1/2
              lg:p-0
            "
          >
            {/* ================================================= */}
            {/* TITLE                                             */}
            {/* ================================================= */}

            <h2
              data-px="final-cta.title"
              className="
                max-w-[650px]
                text-[42px]
                font-black
                leading-[0.99]
                tracking-[-0.045em]
                text-white

                sm:text-[52px]

                lg:relative
                lg:left-[calc(var(--u)*20)]
                lg:top-[calc(var(--u)*-1)]

                lg:w-[calc(var(--u)*600)]
                lg:max-w-none

                lg:text-[calc(var(--u)*58)]
                lg:leading-[calc(var(--u)*60)]
                lg:tracking-[-0.055em]
              "
            >
              {ACCESS_ONBOARDING_OPEN ? "Start with one" : "Start with the"}
              <br />
              {ACCESS_ONBOARDING_OPEN ? "ForexLAB account." : "track records."}
            </h2>

            {/* ================================================= */}
            {/* DESCRIPTION — ALREADY PASS                        */}
            {/* ================================================= */}

            <p
              data-px="final-cta.description"
              className="
                mt-7
                max-w-[540px]

                text-[13px]
                leading-[20px]
                text-white/95

                lg:mt-[calc(var(--u)*26)]
                lg:w-[calc(var(--u)*520)]
                lg:max-w-none

                lg:text-[calc(var(--u)*13)]
                lg:leading-[calc(var(--u)*20)]
                lg:tracking-[0.005em]
              "
            >
              {ACCESS_ONBOARDING_OPEN
                ? "Create your account, link an eligible partner account and choose an advisor."
                : "Compare the advisors, their track records and the source of every figure."}{" "}
              <br className="hidden lg:block" />
              Spreads and commissions stay the same; Access accounts earn no cashback.{" "}
              <br className="hidden lg:block" />
              Trading involves risk of loss; past or simulated results never guarantee returns.
            </p>

            {/* ================================================= */}
            {/* BUTTON — ALREADY PASS                             */}
            {/* ================================================= */}

            {ACCESS_ONBOARDING_OPEN ? (
            <OnboardingAction
              dataPx="final-cta.button"
              href={links.register}
              analytics={{ placement: "final_cta", destination: "register" }}
              className={BUTTON}
            >
              Get Access <span aria-hidden="true" className="fx-btn-arrow">→</span>
            </OnboardingAction>
            ) : (
              // Client access is closed: the site is for reading, so the last step is the catalog.
              <Link data-px="final-cta.button" href="/advisors" {...ctaAttributes("final_cta", "catalog")} className={BUTTON}>
                Explore Advisors <span aria-hidden="true" className="fx-btn-arrow">→</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
