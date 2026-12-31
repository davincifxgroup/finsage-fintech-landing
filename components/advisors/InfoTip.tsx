"use client";

import { useEffect, useId, useRef, useState } from "react";

const WIDTH = 260;

/** A small "i" next to a figure's name. The explanation opens on hover, tap or keyboard and
 *  closes on Escape, on leaving it or on a tap elsewhere. */
export function InfoTip({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [shift, setShift] = useState(0);
  const root = useRef<HTMLSpanElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const show = () => {
    // It opens upwards, so the value below the name stays visible. Keep the text inside the list of figures, whichever column the figure is in.
    const left = root.current?.getBoundingClientRect().left ?? 0;
    const right = root.current?.closest("dl")?.getBoundingClientRect().right ?? window.innerWidth;
    setShift(Math.min(0, right - left - WIDTH));
    setOpen(true);
  };

  return (
    <span
      ref={root}
      className="relative inline-flex"
      onPointerEnter={(event) => event.pointerType === "mouse" && show()}
      onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
      onBlur={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        // The mouse has already opened it by hovering; a tap or a key switches it.
        onClick={(event) => ((event.nativeEvent as PointerEvent).pointerType === "mouse" || !open ? show() : setOpen(false))}
        className="relative inline-flex h-[15px] w-[15px] cursor-help items-center justify-center rounded-full border border-[#9aa3b5] text-[10px] font-bold leading-none text-[#5f6775] transition-colors after:absolute after:-inset-[14px] after:content-[''] hover:border-[#2563eb] hover:text-[#1d4fd7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]"
      >
        <span aria-hidden="true">i</span>
      </button>
      <span id={id} role="status" className="absolute bottom-full z-20 pb-2" style={{ left: shift, width: WIDTH }} hidden={!open}>
        {open ? (
          <span className="block rounded-[10px] border border-[#d5dce9] bg-white p-3 text-[12px] font-normal leading-[18px] text-[#333] shadow-[0_8px_24px_rgba(20,30,60,0.14)]">{children}</span>
        ) : null}
      </span>
    </span>
  );
}
