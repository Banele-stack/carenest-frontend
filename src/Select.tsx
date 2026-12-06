import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface Option {
  value: string;
  label: string;
  hint?: string;
}

/**
 * A styled dropdown. Phones get a bottom sheet with large tap rows; sm and up
 * get a small menu under the field. Replaces <select>, whose open list can't
 * be styled and looks different on every phone.
 */
export default function Select({ label, value, options, onChange, inlineLabel = true }: { label: string; value: string; options: Option[]; onChange: (v: string) => void; /** Show the label inside the field (filters) or leave it to an outside label (forms). */ inlineLabel?: boolean }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => wrap.current && !wrap.current.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    // Stop the page scrolling behind the phone sheet.
    const small = window.matchMedia("(max-width: 639px)").matches;
    if (small) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
      document.body.style.overflow = "";
    };
  }, [open]);

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
  };

  const list = (
    <ul role="listbox" id={id} aria-label={label} className="py-1">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <li key={o.value} role="option" aria-selected={selected}>
            <button type="button" onClick={() => pick(o.value)}
              className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left sm:min-h-10 ${selected ? "bg-brand-soft/60 text-brand-dark" : "hover:bg-stone-100"}`}>
              <span className="min-w-0 flex-1">
                <span className={`block text-base sm:text-sm ${selected ? "font-semibold" : ""}`}>{o.label}</span>
                {o.hint && <span className="block text-xs text-stone-500">{o.hint}</span>}
              </span>
              {selected && (
                <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div ref={wrap} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={inlineLabel ? undefined : label}
        className={`input flex items-center gap-2 text-left ${open ? "border-brand ring-2 ring-brand-soft" : ""}`}>
        <span className="min-w-0 flex-1">
          {inlineLabel && <span className="block text-[11px] leading-tight font-medium tracking-wide text-stone-500 uppercase">{label}</span>}
          <span className="block truncate leading-snug">{current.label}</span>
        </span>
        <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 text-stone-400 transition ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>

      {open && (
        <>
          {/* Phones: bottom sheet, portalled to <body> so the tab bar can't sit on top of it */}
          {createPortal(
            <div className="sheet-backdrop z-50 sm:hidden" onMouseDown={(e) => e.stopPropagation()} onClick={() => setOpen(false)}>
              <div className="sheet px-3" onClick={(e) => e.stopPropagation()}>
                <span className="mx-auto mb-3 block h-1.5 w-10 rounded-full bg-stone-300" aria-hidden="true" />
                <p className="px-3 pb-2 text-lg font-bold">{label}</p>
                {list}
              </div>
            </div>,
            document.body,
          )}
          {/* sm and up: menu under the field */}
          <div className="absolute inset-x-0 top-full z-30 mt-1.5 hidden max-h-72 overflow-y-auto rounded-xl border border-stone-200 bg-white p-1 shadow-lg sm:block">
            {list}
          </div>
        </>
      )}
    </div>
  );
}
