"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowUpRight, CalendarDots, CaretDown, CaretLeft, CaretRight, Check, CurrencyCircleDollar, Globe, Plus, Shield, Warning, X,
} from "@phosphor-icons/react";
import { useLeaveGuard } from "@/components/Shell";
import { Checkbox, CloseButton, Modal, cx } from "@/components/ui";
import { DEFAULT_DAYS, RECOMMENDED, useStore, type Availability, type Day, type Off, type Slot } from "@/lib/store";

const fmt = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "AM" : "PM"}`;
const range = ([a, b]: Slot) => (a < 720 === b < 720 ? `${fmt(a).slice(0, -3)} – ${fmt(b)}` : `${fmt(a)} – ${fmt(b)}`);
const TIMES = Array.from({ length: 35 }, (_, i) => 360 + i * 30); // 6:00 AM – 11:00 PM
const same = (a: Slot[], b: Slot[]) => JSON.stringify(a) === JSON.stringify(b);
const card = "rounded-[14px] border border-line bg-white";
const outline = "rounded-[10px] border border-line bg-white font-semibold hover:bg-soft";

/** Closes a floating panel on outside click or Escape. */
function useDismiss(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && onClose();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  });
  return ref;
}

function TimeSelect({ value, onChange, taken, label, startOpen }: { value: number; onChange: (v: number) => void; taken: (t: number) => boolean; label: string; startOpen?: boolean }) {
  const [open, setOpen] = useState(!!startOpen);
  const ref = useDismiss(() => setOpen(false));
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>("[aria-selected=true]");
    if (el) list.current!.scrollTop = el.offsetTop - 66;
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}
        className={cx("flex h-[34px] w-[92px] max-sm:w-[84px] max-sm:!px-2 items-center justify-between rounded-[10px] bg-white px-2.5 text-[13px] font-medium", open ? "border-2 border-ink" : "border border-line")}>
        {fmt(value)}<CaretDown size={10} />
      </button>
      {open && (
        <div className="anim-pop absolute top-[78px] left-0 z-30 w-[189px] rounded-xl border border-line bg-white p-1.5 shadow-[0_8px_24px_rgb(0_0_0/0.14)] max-sm:top-10">
          <ul ref={list} role="listbox" aria-label={label} className="relative max-h-[198px] overflow-y-auto">
            {TIMES.map((t) => (
              <li key={t} role="option" aria-selected={t === value} aria-disabled={taken(t)}>
                <button type="button" disabled={taken(t)} onClick={() => { onChange(t); setOpen(false); }}
                  className={cx("flex h-[33px] w-full items-center justify-between rounded-lg px-2.5 text-[13px]", t === value ? "bg-warm font-semibold" : "hover:bg-soft", taken(t) && "text-[#bebdc4]")}>
                  {fmt(t)}{t === value ? <Check size={11} /> : taken(t) && <span className="text-[10px]">In use</span>}
                </button>
              </li>
            ))}
          </ul>
          <p className="border-t border-line pt-1 text-[11px] leading-[14px] text-faint">Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  );
}

type Edit = { day: number; index: number; start: number; end: number; openList?: boolean };

function CopyMenu({ days, from, first, onClose, onApply }: { days: Day[]; from: number; first?: boolean; onClose: () => void; onApply: (targets: number[]) => void }) {
  const source = days[from];
  const identical = (d: Day) => d.on && same(d.slots, source.slots);
  // preselect weekdays that differ; if they all match already, offer the remaining working days
  const [picked, setPicked] = useState(() => {
    const differing = days.flatMap((d, i) => (i !== from && d.on && !identical(d) ? [i] : []));
    const weekdays = differing.filter((i) => i < 5);
    return weekdays.length ? weekdays : differing;
  });
  const ref = useDismiss(onClose);
  const sameNames = days.flatMap((d, i) => (i !== from && identical(d) ? [d.name.slice(0, 3)] : []));
  return (
    <div ref={ref} role="dialog" aria-label={`Copy ${source.name}’s hours`}
      className={cx("anim-pop absolute right-0 z-30 w-[279px] rounded-xl border border-line bg-white p-4 text-left shadow-[0_10px_32px_rgb(0_0_0/0.16)] xl:right-auto xl:left-[387px]", first ? "top-[73px]" : "top-[85px]")}>
      <h3 className="text-sm font-semibold">Copy {source.name}’s hours to</h3>
      <p className="mt-2 text-xs text-mute">{source.slots.map(range).join(", ")}</p>
      {sameNames.length > 0 && (
        <p className="mt-2 rounded-lg bg-warm px-2.5 py-2 text-xs leading-4 text-ink-2">
          {sameNames.length > 1 ? `${sameNames.slice(0, -1).join(", ")} and ${sameNames.at(-1)} already have` : `${sameNames[0]} already has`} these hours — nothing to copy there.
        </p>
      )}
      <ul className="mt-[6px]">
        {days.map((d, i) => i !== from && (
          <li key={d.name} className="flex h-9 items-center gap-2.5 text-[13px]">
            <Checkbox label={d.name} checked={picked.includes(i)} disabled={identical(d)}
              onChange={() => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i])} />
            <span className={cx(identical(d) && "text-faint")}>{d.name}</span>
            <span className="ml-auto text-[11px] text-faint">{identical(d) ? "Same hours" : !d.on && "Turns it on"}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[11px] text-faint">Replaces the hours on the days you pick.</p>
      <div className="mt-2 flex justify-end gap-2 text-[13px]">
        <button onClick={onClose} className={cx(outline, "h-[35px] px-3.5")}>Cancel</button>
        <button disabled={!picked.length} onClick={() => onApply(picked)} className="h-[33px] self-center rounded-[10px] bg-ink px-3.5 font-semibold text-white disabled:opacity-40">
          {picked.length === 1 ? `Copy to ${days[picked[0]].name}` : `Copy to ${picked.length} days`}
        </button>
      </div>
    </div>
  );
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = (m: number) => MONTHS[m].slice(0, 3);
const YEAR = 2026;
const BOOKED = [{ who: "Ananya Rao", month: 9, day: 21, when: "Wed, Oct 21 · 6:00 PM · Voice" }, { who: "Mamaearth", month: 9, day: 22, when: "Thu, Oct 22 · 2:00 PM · Video" }];
const FIRST_BOOKABLE = new Date(YEAR, 9, 12);
const dayName = (m: number, d: number) => new Date(YEAR, m, d).toLocaleDateString("en-US", { weekday: "short" });

function OffModal({ off, preset, onClose, onAdd }: { off: Off[]; preset?: boolean; onClose: () => void; onAdd: (o: Off) => void }) {
  const [month, setMonth] = useState(9);
  const [sel, setSel] = useState<{ month: number; from: number; to?: number } | null>(preset ? { month: 9, from: 20, to: 22 } : null);
  const [note, setNote] = useState(preset ? "Goa shoot" : "");
  const lead = (new Date(YEAR, month, 1).getDay() + 6) % 7;
  const count = new Date(YEAR, month + 1, 0).getDate();
  const blocked = (d: number) => off.find((o) => o.month === month && d >= o.from && d <= o.to);
  const pick = (d: number) => {
    const extend = sel && sel.month === month && sel.to === undefined && d >= sel.from && !off.some((o) => o.month === month && o.from >= sel.from && o.from <= d);
    setSel(extend ? { ...sel, to: d } : { month, from: d });
  };
  const to = sel ? sel.to ?? sel.from : 0;
  const clashes = sel ? BOOKED.filter((b) => b.month === sel.month && b.day >= sel.from && b.day <= to) : [];
  const n = sel ? to - sel.from + 1 : 0;

  return (
    <Modal label="Add unavailable days" onClose={onClose} className="!mt-[clamp(0px,calc(100dvh-964px),44px)] max-w-[560px] p-7">
      <div className="flex justify-between gap-3">
        <div><h2 className="mt-px text-lg leading-6 font-semibold">Add unavailable days</h2><p className="mt-1 text-[13px] text-mute">Pick the days you’re not available. No one can book you on these days.</p></div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="mt-4 rounded-xl border border-line px-4 pt-[15px] pb-[14px]">
        <div className="flex items-center justify-between">
          <button aria-label="Previous month" disabled={month <= 9} onClick={() => setMonth(month - 1)} className="disabled:opacity-60"><CaretLeft size={12} /></button>
          <p className="text-sm font-semibold" aria-live="polite">{MONTHS[month]} {YEAR}</p>
          <button aria-label="Next month" disabled={month >= 11} onClick={() => setMonth(month + 1)} className="disabled:opacity-30"><CaretRight size={12} /></button>
        </div>
        <div className="mt-[10px] grid grid-cols-7 text-center text-[11px] text-faint">{["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d}>{d}</span>)}</div>
        <div className="mt-[10px] grid grid-cols-7 gap-y-1.5">
          {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}
          {Array.from({ length: count }, (_, i) => i + 1).map((d) => {
            const disabled = new Date(YEAR, month, d) < FIRST_BOOKABLE || !!blocked(d);
            const inSel = sel && sel.month === month && d >= sel.from && d <= to;
            const edge = inSel && (d === sel.from || d === to);
            return (
              <button key={d} disabled={disabled} aria-pressed={!!inSel} aria-label={`${MONTHS[month]} ${d}`} onClick={() => pick(d)}
                className={cx("h-9 text-[13px]", disabled ? "text-[#bebdc4]" : !inSel && "rounded-lg hover:bg-soft", inSel && "font-semibold", inSel && !edge && "bg-line",
                  edge && "bg-ink text-white", edge && d === sel!.from && "rounded-l-lg", edge && d === to && "rounded-r-lg")}>{d}</button>
            );
          })}
        </div>
        <p className="mt-1 text-[11px] text-faint">{off.filter((o) => o.month === month).map((o) => `${SHORT(o.month)} ${o.from}–${o.to} is already unavailable (${o.note})`).join(". ")}</p>
      </div>
      <p className="mt-[18px] flex h-[37px] items-center gap-2 rounded-[10px] bg-warm px-3 text-[13px] font-semibold">
        <CalendarDots size={13} />
        {sel ? `${dayName(sel.month, sel.from)}, ${SHORT(sel.month)} ${sel.from}${n > 1 ? ` – ${dayName(sel.month, to)}, ${SHORT(sel.month)} ${to}` : ""} · ${n} day${n > 1 ? "s" : ""} unavailable` : "Pick a start date, then an end date"}
      </p>
      <label className="mt-[18px] block text-xs font-semibold">Note for yourself (optional)
        <input value={note} onChange={(e) => setNote(e.target.value)} className="mt-[5px] block h-10 w-full rounded-[10px] border border-line px-3 text-[13px] font-normal outline-none focus:border-ink" />
      </label>
      {clashes.length > 0 && (
        <div role="alert" className="mt-[18px] rounded-xl bg-[#fff4e5] px-4 pt-[15px] pb-[14px] text-[13px]">
          <p className="flex items-center gap-2 font-semibold text-amber"><Warning size={14} />{clashes.length} booked call{clashes.length > 1 ? "s fall" : " falls"} on these days</p>
          {clashes.map((c, k) => <p key={c.who} className={k ? "mt-2" : "mt-1.5"}><b className="font-semibold">{c.who}</b><span className="ml-2 text-xs text-mute">{c.when}</span></p>)}
          <p className="mt-[9px] leading-[19px] text-amber">These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</p>
        </div>
      )}
      <div className="mt-[18px] flex justify-end gap-2.5 text-[13px]">
        <button onClick={onClose} className={cx(outline, "h-10 px-5")}>Cancel</button>
        <button disabled={!sel} onClick={() => onAdd({ id: String(Date.now()), month: sel!.month, from: sel!.from, to, note: note || "Unavailable" })}
          className="h-10 rounded-[10px] bg-ink px-[23px] font-semibold text-white disabled:opacity-40">Add unavailable days</button>
      </div>
    </Modal>
  );
}

function RuleSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <label className="mt-[14px] flex items-center justify-between gap-3 text-[13px] font-medium">
      {label}
      <span className="relative">
        <select value={value} onChange={(e) => onChange(e.target.value)} className="h-[31px] appearance-none rounded-[10px] bg-soft pr-[27px] pl-2.5 text-[13px] font-medium [field-sizing:content]">
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <CaretDown size={10} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2" />
      </span>
    </label>
  );
}

function Editor() {
  const demo = useSearchParams().get("demo");
  const router = useRouter();
  const guard = useLeaveGuard();
  const { state, update, showToast, toast } = useStore();
  const saved = state.availability;

  const [draft, setDraft] = useState<Availability>(() => {
    const base = structuredClone(saved);
    if (demo === "copy1") base.days = structuredClone(DEFAULT_DAYS);
    if (demo === "copy2") for (let i = 0; i < 5; i++) base.days[i].slots = [[600, 780], [900, 1080]];
    return base;
  });
  const [edit, setEdit] = useState<Edit | null>(demo === "add" ? { day: 0, index: -1, start: 1140, end: 1260, openList: true } : null);
  const [copy, setCopy] = useState<number | null>(demo === "copy1" ? 0 : demo === "copy2" ? 1 : null);
  const [adding, setAdding] = useState(demo === "unavailable");
  const [tab, setTab] = useState<"availability" | "pricing">("availability");
  const [leaving, setLeaving] = useState<string | null>(demo === "leave" ? "/bookings" : demo === "switch" ? "pricing" : null);
  const [saving, setSaving] = useState(demo === "saving");
  // design-state links start "edited" without altering any value shown
  const [forced, setForced] = useState(["add", "copy1", "copy2", "unavailable", "leave", "switch", "saving"].includes(demo ?? ""));

  const tabbed = state.setUp || ["leave", "switch", "unavailable"].includes(demo ?? "");
  const dirty = forced || JSON.stringify(draft) !== JSON.stringify(saved);

  useEffect(() => {
    guard.current = dirty ? (href) => { setLeaving(href); return true; } : null;
    const warn = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => { guard.current = null; window.removeEventListener("beforeunload", warn); };
  }, [dirty, guard]);
  useEffect(() => {
    if (demo === "saved") showToast({ text: "Availability saved · Your booked calls stay as they are" });
  }, [demo, showToast]);

  const days = (fn: (d: Day[]) => void) => setDraft((a) => { const next = structuredClone(a); fn(next.days); return next; });
  const save = (after?: () => void) => {
    setSaving(true); setLeaving(null); setEdit(null); setCopy(null);
    setTimeout(() => {
      update({ availability: draft, setUp: true });
      setSaving(false); setForced(false);
      showToast({ text: "Availability saved · Your booked calls stay as they are" });
      after?.();
    }, 900);
  };
  const proceed = (target: string) => (target === "pricing" ? setTab("pricing") : router.push(target));

  const taken = (day: number, index: number) => (t: number) => draft.days[day].slots.some(([a, b], i) => i !== index && t >= a && t <= b);
  const overlaps = edit && draft.days[edit.day].slots.some(([a, b], i) => i !== edit.index && edit.start < b && edit.end > a);
  const invalid = edit && (edit.end <= edit.start || overlaps);

  const startAdd = (day: number) => {
    const busy = taken(day, -1);
    const lastEnd = Math.max(510, ...draft.days[day].slots.map((s) => s[1]));
    const start = TIMES.find((t) => t > lastEnd && !busy(t)) ?? TIMES.find((t) => !busy(t))!;
    setEdit({ day, index: -1, start, end: Math.min(start + 120, 1380) });
  };
  const commit = () => {
    if (!edit || invalid) return;
    days((d) => {
      const slots = d[edit.day].slots;
      if (edit.index < 0) slots.push([edit.start, edit.end]); else slots[edit.index] = [edit.start, edit.end];
      slots.sort((a, b) => a[0] - b[0]);
    });
    setEdit(null);
  };

  const editor = edit && (
    <div className="mt-1 flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-xl bg-warm p-1.5">
      <TimeSelect label="Start time" startOpen={edit.openList} value={edit.start} taken={taken(edit.day, edit.index)} onChange={(v) => setEdit({ ...edit, start: v, end: Math.max(edit.end, v + 30), openList: false })} />
      <span className="text-mute">–</span>
      <TimeSelect label="End time" value={edit.end} taken={(t) => t <= edit.start || taken(edit.day, edit.index)(t)} onChange={(v) => setEdit({ ...edit, end: v })} />
      <button aria-label="Confirm hours" disabled={!!invalid} onClick={commit} className="grid size-7 place-items-center rounded-lg bg-ink text-white disabled:opacity-40"><Check size={12} /></button>
      <button aria-label={edit.index < 0 ? "Cancel" : "Remove hours"} className="grid size-7 place-items-center rounded-lg border border-line text-mute"
        onClick={() => { if (edit.index >= 0) days((d) => { d[edit.day].slots.splice(edit.index, 1); if (!d[edit.day].slots.length) d[edit.day].on = false; }); setEdit(null); }}><X size={11} /></button>
      {overlaps && <p role="alert" className="w-full px-1 text-xs text-danger">These hours overlap with another slot.</p>}
    </div>
  );

  return (
    <main className="px-4 pt-[26px] pb-28 sm:px-[34px] lg:pr-10">
      <Link href="/bookings" onClick={(e) => guard.current?.("/bookings") && e.preventDefault()} className="inline-flex items-center gap-2 text-[13px] text-mute hover:text-ink"><ArrowLeft size={12} />Bookings</Link>
      <div className="mt-[21px] flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl leading-7 font-semibold">{tabbed ? "Availability & pricing" : "Availability"}</h1>
          <p className="mt-[6px] text-sm text-mute">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex flex-wrap gap-3 pt-[6px]">
          <span className="relative">
            <Globe size={14} className="pointer-events-none absolute top-1/2 left-[15px] -translate-y-1/2" />
            <select aria-label="Time zone" value={draft.zone} onChange={(e) => setDraft({ ...draft, zone: e.target.value })} className={cx(outline, "h-[39px] w-[180px] appearance-none pl-9 text-[13px] !font-medium")}>
              {["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Europe/London (BST)", "America/New_York (ET)"].map((z) => <option key={z}>{z}</option>)}
            </select>
            <CaretDown size={10} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
          </span>
          <button disabled={!dirty || saving} onClick={() => save()}
            className={cx("h-10 min-w-[146px] rounded-[10px] px-4 text-sm font-semibold", saving ? "bg-ink-2 text-white" : "bg-ink text-white hover:bg-black disabled:bg-[#ebeae6] disabled:text-faint")}>
            {saving ? "Saving..." : "Save availability"}
          </button>
        </div>
      </div>

      {tabbed && (
        <div role="tablist" className="mt-[25px] inline-flex gap-2 rounded-xl border border-line p-1 text-sm font-semibold">
          {([["availability", CalendarDots, "Availability"], ["pricing", CurrencyCircleDollar, "Pricing"]] as const).map(([id, Icon, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => (id === "pricing" && dirty ? setLeaving("pricing") : setTab(id))}
              className={cx("flex h-9 items-center gap-2.5 rounded-lg px-[19px]", tab === id ? "bg-ink text-white" : "text-mute")}><Icon size={14} />{label}</button>
          ))}
        </div>
      )}

      {tab === "pricing" ? (
        <p className={cx(card, "mt-6 max-w-[715px] p-6 text-sm text-mute")}>The Pricing tab has no screen in the Figma file.</p>
      ) : (
        <div className={cx("mt-[24px] grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]", tabbed && "!mt-6")}>
          <section className={cx(card, "p-4 sm:p-6 sm:pt-[23px]")}>
            <h2 className="text-base font-semibold">Weekly hours</h2>
            <p className="mt-[3px] max-w-[660px] text-[13px] leading-[18px] text-mute">Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
            <ul className="mt-[28px]">
              {draft.days.map((d, i) => (
                <li key={d.name} className="relative flex items-start gap-3 border-b border-line py-[12px] first:pt-0 last:border-0 sm:items-center sm:gap-4">
                  <Checkbox label={`Available on ${d.name}`} checked={d.on} onChange={() => { setEdit(null); days((x) => { x[i].on = !d.on; if (!d.on && !x[i].slots.length) x[i].slots = [[600, 1020]]; }); }} />
                  <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center">
                    <span className={cx("w-[116px] shrink-0 text-sm font-semibold max-sm:mb-2", !d.on && "font-normal text-faint")}>{d.name}</span>
                    <div className="min-w-0">
                      {d.on ? (
                        <>
                          <div className="flex min-h-[33px] flex-wrap items-center gap-2">
                            {d.slots.map((s, j) => edit?.day === i && edit.index === j ? null : (
                              <button key={j} aria-label={`Edit ${d.name} ${range(s)}`} onClick={() => setEdit({ day: i, index: j, start: s[0], end: s[1] })}
                                className="h-[33px] rounded-lg border border-line-warm px-3 text-[13px] font-medium hover:bg-soft">{range(s)}</button>
                            ))}
                            {edit?.day !== i && <button aria-label={`Add hours on ${d.name}`} onClick={() => startAdd(i)} className="grid size-[30px] place-items-center rounded-lg border border-line hover:bg-soft"><Plus size={11} weight="bold" /></button>}
                          </div>
                          {edit?.day === i && editor}
                        </>
                      ) : <span className="block text-[13px] leading-[22px] text-faint">Unavailable</span>}
                    </div>
                  </div>
                  <button disabled={!d.on} onClick={() => setCopy(copy === i ? null : i)} className={cx("shrink-0 text-xs", copy === i ? "font-semibold text-ink" : "text-faint enabled:hover:text-ink")}>Copy</button>
                  {copy === i && <CopyMenu days={draft.days} from={i} first={i === 0} onClose={() => setCopy(null)}
                    onApply={(t) => { days((x) => t.forEach((k) => { x[k].on = true; x[k].slots = structuredClone(x[i].slots); })); setCopy(null); }} />}
                </li>
              ))}
            </ul>
            <p className="mt-[10px] flex gap-2.5 rounded-[10px] bg-warm px-[15px] py-[12px] text-xs leading-[18px] text-ink-2">
              <Shield size={13} className="mt-0.5 shrink-0" />Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.
            </p>
          </section>

          <div className="space-y-[18px]">
            <section className={cx(card, "px-5 pt-4 pb-5")}>
              <h2 className="pt-0.5 text-sm font-semibold">Unavailable days</h2>
              <p className="mt-[13px] text-xs leading-4 text-mute">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
              <ul>
                {draft.off.map((o) => (
                  <li key={o.id} className="mt-3 flex items-center gap-3.5 rounded-[10px] bg-soft px-3 py-2">
                    <div className="min-w-[42px] text-center"><p className="text-[10px] font-semibold text-faint">{SHORT(o.month).toUpperCase()}</p><p className="text-sm font-semibold">{o.from === o.to ? o.from : `${o.from}–${o.to}`}</p></div>
                    <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold">{o.note}</p><p className="text-xs text-mute">Unavailable all day</p></div>
                    <button aria-label={`Remove ${o.note}`} onClick={() => setDraft({ ...draft, off: draft.off.filter((x) => x.id !== o.id) })} className="text-faint hover:text-ink"><X size={12} /></button>
                  </li>
                ))}
              </ul>
              <button onClick={() => setAdding(true)} className={cx(outline, "mt-[13px] h-[35px] w-full text-[13px]")}>Add unavailable days</button>
            </section>

            <section className={cx(card, "px-5 pt-[17px] pb-[18px]")}>
              <h2 className="pt-0.5 text-sm font-semibold">Booking rules</h2>
              <p className="mt-[14px] mb-4 text-xs text-mute">Recommended settings — most creators keep these.</p>
              <RuleSelect label="Break between calls" value={draft.rules.gap} options={["No break", "5 min", "10 min", "15 min", "30 min"]} onChange={(gap) => setDraft({ ...draft, rules: { ...draft.rules, gap } })} />
              <RuleSelect label="Notice before a booking" value={draft.rules.notice} options={["2 hours", "12 hours", "24 hours", "48 hours"]} onChange={(notice) => setDraft({ ...draft, rules: { ...draft.rules, notice } })} />
              <RuleSelect label="Book up to" value={draft.rules.ahead} options={["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"]} onChange={(ahead) => setDraft({ ...draft, rules: { ...draft.rules, ahead } })} />
              <button onClick={() => setDraft({ ...draft, rules: RECOMMENDED })} className="mt-[17px] block text-xs font-semibold">{demo === "copy2" ? "Reset" : "Reset to recommended"}</button>
            </section>

            {!state.setUp && !demo && !dirty && (
              <section className={cx(card, "p-5")}>
                <h2 className="pt-0.5 text-sm font-semibold">Barter collaborations</h2>
                <p className="mt-2.5 text-xs leading-4 text-mute">Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
                <p className="mt-2 flex items-start gap-2 text-[13px] font-semibold"><span className="mt-[5px] size-2 shrink-0 rounded-full bg-ink" />Available to you — under 10,000 Instagram followers</p>
                <p className="mt-2 text-xs leading-4 text-mute">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
              </section>
            )}
          </div>
        </div>
      )}

      {!toast && <BookingPill />}

      {adding && <OffModal off={draft.off} preset={demo === "unavailable"} onClose={() => setAdding(false)} onAdd={(o) => { setDraft({ ...draft, off: [...draft.off, o] }); setAdding(false); }} />}

      {leaving && (
        <Modal label="Save changes to availability?" onClose={() => setLeaving(null)} className="max-w-[440px] px-6 pt-6 pb-5">
          <h2 className="text-lg font-semibold">Save changes to availability?</h2>
          <p className="mt-3 text-sm leading-[21px] text-mute">
            {leaving === "pricing" ? "You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost." : "You changed your weekly hours. If you leave now, these changes won’t be saved."}
          </p>
          <div className="mt-[14px] grid grid-cols-[192px_1fr] gap-2.5 text-sm font-semibold max-sm:grid-cols-2">
            <button className={cx(outline, "h-[42px]")} onClick={() => { setDraft(structuredClone(saved)); setForced(false); guard.current = null; const t = leaving; setLeaving(null); proceed(t); }}>Discard</button>
            <button className="h-10 rounded-[10px] bg-ink text-white" onClick={() => { const t = leaving; guard.current = null; save(() => proceed(t)); }}>{leaving === "pricing" ? "Save availability" : "Save and leave"}</button>
          </div>
          <button onClick={() => setLeaving(null)} className="mt-3.5 w-full text-[13px] font-semibold">{leaving === "pricing" ? "Stay on Availability" : "Keep editing"}</button>
        </Modal>
      )}
    </main>
  );
}

function BookingPill() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="fixed right-4 bottom-6 z-20 flex h-[53px] items-center gap-2.5 rounded-full border border-line bg-white pr-2 pl-[17px] shadow-[0_8px_24px_rgb(0_0_0/0.1)] sm:right-8">
      <Globe size={14} />
      <p className="mr-0 text-[11px] leading-[14px] text-mute">Your booking page<b className="block text-[13px] leading-4 font-semibold text-ink">creator.link/aisha</b></p>
      <button onClick={() => { navigator.clipboard?.writeText("https://creator.link/aisha"); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="h-[35px] w-[63px] rounded-full border border-line text-[13px] font-semibold hover:bg-soft">{copied ? "Copied" : "Copy"}</button>
      <Link href="/website" className="flex h-[33px] items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-semibold text-white"><ArrowUpRight size={12} />Open</Link>
    </div>
  );
}

function Gate() {
  const { ready } = useStore();
  const demo = useSearchParams().get("demo");
  return ready ? <Editor key={demo} /> : null;
}
export default function Page() {
  return <Suspense><Gate /></Suspense>;
}
