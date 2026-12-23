"use client";

import Link from "next/link";

/** The catalog could not be read: an honest temporary error, never "not found". */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center [font-family:Lato,Arial,sans-serif]">
      <h1 className="text-[34px] font-black leading-[1.05] tracking-[-0.035em]">This page is temporarily unavailable.</h1>
      <p className="mt-4 max-w-[460px] text-[15px] leading-[23px] text-[#555]">The advisor catalog could not be reached. Please try again in a few minutes.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="fx-btn fx-btn--primary">Try Again</button>
        <Link href="/" className="fx-btn fx-btn--secondary">ForexLAB Access Home</Link>
      </div>
    </main>
  );
}
