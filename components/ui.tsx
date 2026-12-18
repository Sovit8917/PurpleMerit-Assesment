"use client";
import { useEffect, useRef } from "react";
import { Check, X } from "@phosphor-icons/react";

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function Checkbox({ checked, onChange, label, disabled }: { checked: boolean; onChange?: () => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onChange}
      className={cx("grid size-5 shrink-0 place-items-center rounded-[5px] border-[1.5px]",
        disabled ? "border-line bg-warm text-faint" : checked ? "border-ink bg-ink text-white" : "border-line-warm bg-white")}>
      {(checked || disabled) && <Check size={12} weight="bold" />}
    </button>
  );
}

/** Escape closes, focus moves inside and is trapped, page scroll is locked. */
export function useDialog(onClose?: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const el = ref.current!;
    const before = document.activeElement as HTMLElement | null;
    const items = () => [...el.querySelectorAll<HTMLElement>("button,input,textarea,select,a[href]")].filter((n) => !n.hasAttribute("disabled"));
    if (!el.contains(document.activeElement)) el.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current?.();
      if (e.key !== "Tab") return;
      const list = items(), first = list[0], last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = overflow; before?.focus(); };
  }, []);
  return ref;
}

export function Modal({ onClose, label, className, children }: { onClose: () => void; label: string; className?: string; children: React.ReactNode }) {
  const ref = useDialog(onClose);
  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={label}
        className={cx("anim-pop m-auto w-full rounded-[18px] bg-white shadow-2xl outline-none", className)}>
        {children}
      </div>
    </div>
  );
}

export function CloseButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button type="button" aria-label="Close" onClick={onClick} className={cx("grid size-7 place-items-center rounded-md text-mute hover:bg-soft", className)}>
      <X size={16} />
    </button>
  );
}
