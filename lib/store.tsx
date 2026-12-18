"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Slot = [number, number]; // minutes from midnight
export type Day = { name: string; on: boolean; slots: Slot[] };
export type Request = {
  id: string; name: string; handle: string; note: string; kind: "Video" | "Voice"; mins: number;
  price: string; when: string; respond: string; message: string; contested?: boolean;
};
export type Call = {
  id: string; name: string; dow: string; date: string; time: string; kind: "Video" | "Voice"; mins: number; price: string;
};
export type Off = { id: string; month: number; from: number; to: number; note: string };
export type CallState = "later" | "soon" | "live";

const h = (a: number, b: number): Slot => [a * 60, b * 60];
export const DEFAULT_DAYS: Day[] = [
  { name: "Monday", on: true, slots: [h(10, 13), h(15, 18)] },
  { name: "Tuesday", on: true, slots: [h(10, 13), h(14, 18)] },
  { name: "Wednesday", on: true, slots: [h(10, 18)] },
  { name: "Thursday", on: true, slots: [h(11, 13), h(14, 18)] },
  { name: "Friday", on: true, slots: [h(10, 16)] },
  { name: "Saturday", on: true, slots: [h(11, 14)] },
  { name: "Sunday", on: false, slots: [] },
];
export const RECOMMENDED = { gap: "15 min", notice: "24 hours", ahead: "30 days ahead" };

export const REQUESTS: Request[] = [
  { id: "priya", name: "Priya Sharma", handle: "@priya.wellness", note: "First-time booking", kind: "Video", mins: 30, price: "₹1,500",
    when: "Thu, Oct 8 · 4:00 – 4:30 PM", respond: "22h", contested: true,
    message: "Excited to chat about my wellness routine — first time booking!" },
  { id: "rohan", name: "Rohan Mehta", handle: "@rohan.lifts", note: "Booked 2 calls before", kind: "Voice", mins: 15, price: "₹800",
    when: "Fri, Oct 9 · 11:00 – 11:15 AM", respond: "40h", message: "Quick fitness Q&A, following up on your last reel." },
];
export const CALLS: Call[] = [
  { id: "kabir", name: "Kabir Singh", dow: "TODAY", date: "5", time: "4:00 – 4:30 PM", kind: "Video", mins: 30, price: "₹1,500" },
  { id: "ananya", name: "Ananya Rao", dow: "WED", date: "7", time: "6:00 – 6:15 PM", kind: "Voice", mins: 15, price: "₹800" },
  { id: "meera", name: "Meera Iyer", dow: "SAT", date: "10", time: "12:00 – 12:30 PM", kind: "Video", mins: 30, price: "₹1,500" },
];

export type Availability = { days: Day[]; off: Off[]; rules: typeof RECOMMENDED; zone: string };
export type State = {
  setUp: boolean; availability: Availability; requests: Request[]; calls: Call[]; declined: boolean;
  callState: CallState; profile: { first: string; last: string; username: string; photo: string };
};
const INITIAL: State = {
  setUp: false,
  availability: { days: DEFAULT_DAYS, off: [{ id: "travel", month: 9, from: 15, to: 18, note: "Travelling" }], rules: RECOMMENDED, zone: "Asia/Kolkata (IST)" },
  requests: REQUESTS, calls: CALLS, declined: false, callState: "later",
  profile: { first: "Aanya", last: "Kapoor", username: "aanya", photo: "" },
};

export type ToastData = { text: string; undo?: () => void };
type Ctx = {
  state: State; ready: boolean; update: (patch: Partial<State> | ((s: State) => Partial<State>)) => void;
  reset: () => void; toast: ToastData | null; showToast: (t: ToastData | null) => void;
};
const StoreContext = createContext<Ctx>(null!);
export const useStore = () => useContext(StoreContext);
const KEY = "creators-app-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(INITIAL);
  const [ready, setReady] = useState(false);
  const [toast, showToast] = useState<ToastData | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setState((s) => ({ ...s, ...JSON.parse(saved) }));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state, ready]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => showToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const update = useCallback<Ctx["update"]>((patch) => setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })), []);
  const reset = useCallback(() => setState(INITIAL), []);

  return <StoreContext.Provider value={{ state, ready, update, reset, toast, showToast }}>{children}</StoreContext.Provider>;
}
