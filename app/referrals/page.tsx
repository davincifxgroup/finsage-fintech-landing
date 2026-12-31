import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AnalyticsPage } from "@/components/analytics/AnalyticsPage";
import { DotLabel, SubpageBackdrop, SubpageHeader } from "@/components/catalog/SubpageHeader";
import { Footer } from "@/components/shared/Footer";
import { OnboardingAction } from "@/components/shared/OnboardingAction";
import {
  REFERRAL_HIGHER_AFTER, REFERRAL_HIGHER_RATE, REFERRAL_MONTHS, REFERRAL_RATE, REFERRALS_OPEN,
} from "@/lib/referrals";
import { links, REFERRALS_TITLE } from "@/lib/site";

const DESCRIPTION = `Refer traders to ForexLAB Access and receive ${REFERRAL_RATE}% of the broker commission from each client for ${REFERRAL_MONTHS} months.`;

export const metadata: Metadata = {
  title: REFERRALS_TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/referrals" },
  openGraph: { title: REFERRALS_TITLE, description: DESCRIPTION, url: "/referrals" },
};

const terms = [
  { value: `${REFERRAL_RATE}%`, label: `from each of your first ${REFERRAL_HIGHER_AFTER} clients` },
  { value: `${REFERRAL_HIGHER_RATE}%`, label: "from every client after that" },
  { value: `${REFERRAL_MONTHS} months`, label: "of rewards for each client" },
];

const steps = [
  { title: "Share your link", text: "Every client has a personal link and code in the dashboard, under Referrals." },
  { title: "Your friend starts with Access", text: "They sign up with your code, choose an Expert Advisor and receive an active license." },
  { title: "You receive your share", text: "Each confirmed broker commission from their Access trading adds to your rewards." },
];

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const examples = [100, 500, 1000];

const questions = [
  { question: "Does the person I invite pay more?", answer: "No. Your reward comes from ForexLAB’s part of the broker commission. Their license terms do not change." },
  { question: "When does a client count?", answer: "On the day their first Access license is activated. Registration alone does not count. The rate and the 12 months are fixed for that client on that day." },
  { question: "When can I withdraw?", answer: "After the broker has paid ForexLAB. Your dashboard shows what is available, the minimum amount and the request dates." },
  { question: "Can I use my own code?", answer: "No. Referrals to yourself, including through a second account, receive no rewards. The program has one level, so you are not paid for people your clients invite." },
];

export default function ReferralsPage() {
  if (!REFERRALS_OPEN) notFound();

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-white [font-family:Lato,Arial,sans-serif]">
      <SubpageBackdrop />
      <SubpageHeader />
      <AnalyticsPage route="referrals" catalogMode="live" title={REFERRALS_TITLE} />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-24 sm:px-8 lg:px-[60px]">
        <div className="mt-14 max-w-[820px] lg:mt-20">
          <DotLabel>Referral Program</DotLabel>
          <h1 className="mt-6 text-[44px] font-black leading-[0.98] tracking-[-0.045em] sm:text-[58px] lg:text-[72px]">
            Invite a Trader. Share the Commission.
          </h1>
          <p className="mt-6 max-w-[680px] text-[16px] leading-[26px] text-[#444]">
            When someone you invite trades with ForexLAB Access, their broker pays ForexLAB a commission. You receive a share of it.
            It depends on trading volume, not on profit or loss.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <OnboardingAction href={links.referrals} className="fx-btn fx-btn--primary">
              Get Your Link
            </OnboardingAction>
            <OnboardingAction href={links.register} className="fx-btn fx-btn--secondary">
              Create Account
            </OnboardingAction>
          </div>
        </div>

        <dl className="mt-14 grid gap-4 sm:grid-cols-3 lg:mt-16">
          {terms.map((term) => (
            <div key={term.label} className="flex flex-col-reverse justify-end rounded-[14px] border border-[#dfe5f1] bg-white/80 p-6">
              <dt className="mt-3 text-[14px] leading-[21px] text-[#555]">{term.label}</dt>
              <dd className="text-[44px] font-black leading-none tracking-[-0.04em]">{term.value}</dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-20 text-[28px] font-black leading-none tracking-[-0.035em]">How it works</h2>
        <ol className="mt-7 grid gap-8 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-black text-[13px] font-bold text-white">{index + 1}</span>
              <h3 className="mt-4 text-[17px] font-bold">{step.title}</h3>
              <p className="mt-2 text-[14px] leading-[22px] text-[#555]">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-20 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <section aria-labelledby="referral-example">
            <h2 id="referral-example" className="text-[28px] font-black leading-none tracking-[-0.035em]">Example</h2>
            <table className="mt-7 w-full border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-black/15 text-[12px] text-[#555]">
                  <th scope="col" className="py-3 pr-3 font-bold">Broker commission</th>
                  <th scope="col" className="py-3 pr-3 font-bold">You, at {REFERRAL_RATE}%</th>
                  <th scope="col" className="py-3 font-bold">You, at {REFERRAL_HIGHER_RATE}%</th>
                </tr>
              </thead>
              <tbody>
                {examples.map((amount) => (
                  <tr key={amount} className="border-b border-black/10">
                    <th scope="row" className="py-4 pr-3 font-normal">{usd.format(amount)}</th>
                    <td className="py-4 pr-3 font-bold">{usd.format((amount * REFERRAL_RATE) / 100)}</td>
                    <td className="py-4 font-bold">{usd.format((amount * REFERRAL_HIGHER_RATE) / 100)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-[12px] leading-[19px] text-[#5f6775]">
              This shows how the share is calculated. It is not a forecast: the commission depends on how much each client trades.
            </p>
          </section>

          <section aria-labelledby="referral-questions">
            <h2 id="referral-questions" className="text-[28px] font-black leading-none tracking-[-0.035em]">Questions</h2>
            <dl className="mt-4">
              {questions.map((item) => (
                <div key={item.question} className="border-b border-black/10 py-4">
                  <dt className="text-[15px] font-bold">{item.question}</dt>
                  <dd className="mt-2 text-[14px] leading-[22px] text-[#555]">{item.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <p className="mt-12 max-w-[760px] text-[12px] leading-[19px] text-[#5f6775]">
          The program covers ForexLAB Access only, not ForexLAB Rebate cashback accounts. When you share your link, say that you
          receive a reward, and do not promise profits. Forex trading involves risk of capital loss.
        </p>
      </div>

      <Footer anchorBase="/" />
    </main>
  );
}
