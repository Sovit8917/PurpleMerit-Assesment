"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen, CalendarDots, CaretDown, CaretRight, CaretUp, ChartBar, ChatCircleDots, Check, Handshake, House, Images, Lightning, List,
  VideoCamera, Wallet, X,
} from "@phosphor-icons/react";
import { cx } from "./ui";
import { useStore } from "@/lib/store";

/** A page with unsaved work registers a guard; it returns true when it takes over navigation. */
type Guard = ((href: string) => boolean) | null;
const GuardContext = createContext<React.RefObject<Guard>>(null!);
export const useLeaveGuard = () => useContext(GuardContext);

const NAV = [
  { title: "OVERVIEW", items: [["Home", "/dashboard", House], ["Bookings", "/bookings", CalendarDots], ["Messages", "/messages", ChatCircleDots], ["Analytics", "/analytics", ChartBar]] },
  { title: "MAIN", items: [["Brands & Work", "/brands", Handshake], ["DM Automation", "/automation", Lightning], ["Scheduling Posts", "/posts", Images]] },
  { title: "MORE", items: [["Wallet & Earnings", "/wallet", Wallet], ["Learn & Earn", "/learn", BookOpen]] },
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const guard = useRef<Guard>(null);
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState(false);
  const { state, reset, toast, showToast } = useStore();
  useEffect(() => setOpen(false), [path]);

  const nav = (href: string) => (e: React.MouseEvent) => {
    if (guard.current?.(href)) e.preventDefault();
    else setOpen(false);
  };

  return (
    <GuardContext.Provider value={guard}>
      <div className="min-h-dvh lg:pl-[266px]">
        <header className="flex items-center gap-3 border-b border-line bg-soft px-4 py-3 lg:hidden">
          <button aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><List size={22} /></button>
          <span className="size-6 rounded-md bg-ink" /><span className="font-semibold text-ink-2">Creators.app</span>
        </header>
        {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
        <aside className={cx("fixed inset-y-0 left-0 z-40 flex w-[266px] flex-col overflow-y-auto border border-[#bebdc4] bg-soft px-5 pt-[25px] pb-6 transition-transform duration-200 lg:visible lg:translate-x-0",
          !open && "invisible -translate-x-full")}>
          <div className="flex items-center gap-2">
            <span className="size-6 rounded-md bg-ink" />
            <span className="text-base font-semibold text-ink-2">Creators.app</span>
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="ml-auto lg:hidden"><X size={18} /></button>
          </div>
          <p className="mt-[24px] text-xs leading-4 text-mute-2">YOUR WEBSITE</p>
          <Link href="/website" onClick={nav("/website")} className="mt-[13px] flex h-14 shrink-0 items-center gap-2.5 rounded-[10px] border border-line bg-white px-[11px] hover:bg-warm">
            <Avatar text="AK" /><span className="truncate text-sm text-ink-2">creators.app/{state.profile.username}</span><CaretRight size={14} className="ml-auto shrink-0 text-mute" />
          </Link>
          <nav aria-label="Main">
            {NAV.map((g, i) => (
              <div key={g.title} className={i ? "mt-[19px]" : "mt-[24px]"}>
                <p className="px-2.5 text-xs leading-4 text-mute-2">{g.title}</p>
                <ul className="mt-[8px]">
                  {g.items.map(([label, href, Icon]) => {
                    const active = path.startsWith(href);
                    return (
                      <li key={label} className="mb-[0.67px]">
                        <Link href={href} onClick={nav(href)} aria-current={active ? "page" : undefined}
                          className={cx("flex h-11 items-center gap-2.5 rounded-lg border px-[9px] text-base text-ink-2", active ? "border-line bg-white" : "border-transparent hover:bg-white/70")}>
                          <Icon size={16} />{label}
                          {label === "Brands & Work" && <span className="ml-auto grid size-[18px] place-items-center rounded-full bg-[#e5484d] text-[11px] text-white">3</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
          <div className="relative mt-auto pt-6">
            {account && (
              <div className="anim-pop absolute inset-x-0 bottom-[68px] rounded-[10px] border border-line bg-white p-1 text-sm shadow-lg">
                <button className="w-full rounded-md px-3 py-2 text-left hover:bg-soft" onClick={() => { reset(); router.push("/"); }}>Log out</button>
              </div>
            )}
            <button onClick={() => setAccount(!account)} aria-expanded={account} className="flex h-[63px] w-full items-center gap-3 rounded-[10px] border border-line bg-white px-[10px] text-left">
              <Avatar text="KD" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink-2">Karina Dang</span>
                <span className="block overflow-hidden text-[11px] whitespace-nowrap text-mute-2">karinadang.design@gmai</span>
              </span>
              <span className="text-mute"><CaretUp size={14} /><CaretDown size={14} className="mt-1" /></span>
            </button>
          </div>
        </aside>
        {children}
        {!path.startsWith("/bookings") && <CallNotice />}
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-8 z-[60] flex justify-center px-4 lg:pl-[266px]">
          {toast && (
            <div className="anim-pop pointer-events-auto flex min-h-[41px] items-center gap-3 rounded-[10px] bg-ok px-4 py-2 text-[13px] text-white shadow-[0_8px_24px_rgb(0_0_0/0.2)]">
              <Check size={16} />{toast.text}
              {toast.undo && <button className="ml-0 font-semibold underline" onClick={() => { toast.undo!(); showToast(null); }}>Undo</button>}
            </div>
          )}
        </div>
      </div>
    </GuardContext.Provider>
  );
}

export function Avatar({ text, className }: { text: string; className?: string }) {
  return <span className={cx("grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-xs text-white", className)}>{text}</span>;
}

function CallNotice() {
  const { state, update } = useStore();
  const router = useRouter();
  const [snoozed, setSnoozed] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const live = state.callState === "live";
  if (state.callState === "later" || snoozed === state.callState) return null;
  const dismiss = () => update({ callState: "later" });
  const snooze = () => {
    setSnoozed(state.callState);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSnoozed(null), 5 * 60 * 1000);
  };
  const join = () => { dismiss(); router.push("/call"); };
  return (
    <div role="alertdialog" aria-label="Upcoming call" className="anim-pop fixed top-6 right-4 z-40 w-[359px] max-w-[calc(100vw-32px)] rounded-2xl border border-line bg-white p-4 shadow-[0_12px_32px_rgb(0_0_0/0.14)] sm:right-6">
      <div className="flex gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-sm font-semibold">K</span>
        <div className="min-w-0 flex-1">
          <p className={cx("text-[11px] leading-4 font-semibold", live ? "text-alert" : "text-mute")}>{live ? "● LIVE NOW" : "STARTS IN 10 MIN"}</p>
          <p className="text-[15px] leading-5 font-semibold">{live ? "Kabir is waiting — your call has started" : "Your call with Kabir is coming up"}</p>
          <p className="mt-0.5 text-xs text-mute">Kabir Singh · Video · 30 min</p>
        </div>
        <button aria-label="Close" onClick={dismiss} className="self-start text-faint"><X size={14} /></button>
      </div>
      <div className="mt-3 grid grid-cols-[160px_1fr] gap-2 text-[13px] font-semibold">
        <button onClick={live ? dismiss : snooze} className="rounded-lg border border-line py-[7px] hover:bg-soft">{live ? "Dismiss" : "Remind me in 5 min"}</button>
        <button onClick={join} className={cx("flex items-center justify-center gap-2 rounded-lg text-white hover:brightness-110", live ? "bg-alert" : "bg-ink")}>
          <VideoCamera size={15} />{live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </div>
  );
}
