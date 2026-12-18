"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpRight, Bell, Broadcast, CalendarDots, CaretRight, Check, Clock, DotsThree, Handshake, LinkSimple, Phone, Sparkle, TrendUp,
  VideoCamera, Wallet,
} from "@phosphor-icons/react";
import { FirstTime } from "@/components/Hero";
import { Checkbox, CloseButton, Modal, cx, useDialog } from "@/components/ui";
import { CALLS, REQUESTS, useStore, type Call, type Request } from "@/lib/store";

const PHOTOS = ["priya", "rohan", "kabir", "ananya", "meera"];
function Face({ id, name, photo, className }: { id: string; name: string; photo: boolean; className?: string }) {
  return photo && PHOTOS.includes(id)
    ? <img src={`/img/${id}.png`} alt="" className={cx("size-6 shrink-0 rounded-full", className)} />
    : <span className={cx("grid size-6 shrink-0 place-items-center rounded-full bg-soft text-xs font-semibold text-ink-2", className)}>{name[0]}</span>;
}
const outline = "rounded-[10px] border border-line bg-white text-[13px] font-semibold hover:bg-soft";
const solid = "rounded-[10px] bg-ink text-[13px] font-semibold text-white hover:bg-black";
const KindIcon = ({ kind, size = 13 }: { kind: string; size?: number }) => (kind === "Video" ? <VideoCamera size={size} /> : <Phone size={size} />);
const Respond = ({ t }: { t: string }) => <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-[#fff4e5] px-2.5 text-[11px] font-medium text-amber"><Clock size={11} />Respond in {t}</span>;

function Bookings() {
  const q = useSearchParams();
  const view = q.get("state");
  const { state, ready, update, showToast } = useStore();
  const [detail, setDetail] = useState<string | null>(null);
  const [declining, setDeclining] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<string | null>(null);
  const fans = view === "fans" || view === "details" || view === "decline";
  const photos = !view || view === "default";
  const compact = fans || view === "cancel"; // design variants without the stat cards

  // deep links used by /screens to open a specific design state
  useEffect(() => {
    if (!ready || !view) return;
    if (view === "first") return update({ setUp: false });
    update({ setUp: true, requests: view === "declined" ? REQUESTS.slice(1) : REQUESTS, calls: CALLS, declined: view === "declined",
      callState: view === "soon" || view === "live" ? view : "later" });
    if (view === "details") setDetail("priya");
    if (view === "decline") setDeclining("priya");
    if (view === "declined") showToast({ text: "Request declined · Priya is refunded ₹1,500", undo: () => update({ requests: REQUESTS, declined: false }) });
  }, [ready, view, update, showToast]);

  if (!ready) return null;
  if (!state.setUp) return <FirstTime />;

  const accept = (r: Request) => {
    setAccepted(r.id); setDetail(null);
    setTimeout(() => {
      const dow = r.when.split(",")[0];
      const call: Call = { id: r.id, name: r.name, dow: dow.toUpperCase(), date: r.when.split(" ")[2], time: r.when.split(" · ")[1], kind: r.kind, mins: r.mins, price: r.price };
      update((s) => ({ requests: s.requests.filter((x) => x.id !== r.id), calls: [...s.calls, call].sort((a, b) => +a.date - +b.date) }));
      showToast({ text: `Call confirmed with ${r.name}`, undo: () => update((s) => ({ requests: [r, ...s.requests], calls: s.calls.filter((c) => c.id !== r.id) })) });
      setAccepted(null);
    }, 600);
  };
  const decline = (r: Request, _message: string) => {
    const before = state.requests;
    update({ requests: before.filter((x) => x.id !== r.id), declined: true });
    setDeclining(null); setDetail(null);
    showToast({ text: `Request declined · ${r.name.split(" ")[0]} is refunded ${r.price}`, undo: () => update({ requests: before, declined: false }) });
  };
  const detailReq = state.requests.find((r) => r.id === detail);
  const declineReq = state.requests.find((r) => r.id === declining);
  const next = state.calls.find((c) => c.dow === "TODAY");

  return (
    <main className="px-4 pt-[34px] pb-24 sm:px-[34px] lg:pr-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl leading-7 font-semibold">Bookings</h1>
          <p className="mt-[6px] text-sm text-mute">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <div className="flex flex-wrap gap-3 pt-0.5">
          <Link href="/bookings/availability" className={cx(outline, "flex h-[42px] items-center gap-2.5 px-[19px]")}><CalendarDots size={14} />Manage availability &amp; Pricing</Link>
          {fans && <Link href="/brands" className={cx(solid, "flex h-[40px] items-center gap-2 px-[18px]")}><Handshake size={15} />Schedule a brand call</Link>}
        </div>
      </div>

      {!compact && (
        <>
          <ul className="mt-[32px] grid grid-cols-1 gap-[25px] pr-0 sm:grid-cols-2 xl:grid-cols-4 xl:pr-[7px]">
            {["Total live streams", "Total video calls", "Total audio calls", "Total bookings"].map((label) => (
              <li key={label} className="rounded-lg border border-[#ededed] p-2.5 pb-[14px]">
                <div className="flex h-16 gap-1.5 rounded bg-[#f5f5f5] px-1.5 pt-2">
                  <span className="grid size-[18px] place-items-center rounded bg-[#e5deeb] text-[#613584]"><Broadcast size={13} /></span>
                  <div><p className="text-sm leading-[18px] text-[#757575]">{label}</p><p className="text-lg leading-6 font-semibold text-black">1,000</p></div>
                </div>
                <p className="mt-[19px] flex items-center gap-1.5 text-base text-[#929292]"><TrendUp size={16} className="text-[#339933]" /><b className="font-medium text-[#339933]">+12</b> from last week</p>
              </li>
            ))}
          </ul>
          <hr className="mt-[23px] border-[#ededed] xl:mr-[7px]" />
        </>
      )}

      <div className={cx("grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]", fans ? "mt-[41px]" : compact ? "mt-5" : "mt-[32px]")}>
        <div className="min-w-0">
          <div className={cx("flex items-center gap-4", fans ? "-mt-2 justify-between" : "justify-end")}>
            {fans && (
              <div className="flex rounded-xl border border-line p-1 text-sm font-semibold">
                <Link href="/brands" className="px-[18px] py-[6px] text-mute">Brands</Link>
                <span className="rounded-lg bg-ink px-[18px] py-[6px] text-white">Fans</span>
              </div>
            )}
            <button className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-2" onClick={() => showToast({ text: "No past calls yet" })}>Past calls <CaretRight size={11} /></button>
          </div>

          <div className="mt-[21px] flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.6px] text-mute">NEEDS YOUR RESPONSE <Count n={state.requests.length} /></h2>
            <p className="text-xs text-faint">Unanswered requests expire after 48h, or 2h before the call</p>
          </div>
          <div className="mt-[11px] space-y-3">
            {state.requests.map((r) => (
              <article key={r.id} className={cx("rounded-[14px] p-5", detail === r.id ? "border-2 border-ink !p-[19px]" : "border border-line")}>
                <div className="flex justify-between gap-3">
                  <div className="flex gap-2">
                    <Face id={r.id} name={r.name} photo={photos} className="mt-0.5" />
                    <div>
                      <p className="flex flex-wrap items-center gap-x-[18px]">
                        <b className="text-base font-semibold">{r.name}</b>
                        <span className="flex items-center gap-1.5 text-xs text-ink-2"><KindIcon kind={r.kind} />{r.kind} · {r.mins} min</span>
                      </p>
                      <p className="mt-0.5 text-[13px] text-mute">{r.handle} · {r.note}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right"><p className="text-base leading-5 font-semibold">{r.price}</p><div className="mt-[6px]"><Respond t={r.respond} /></div></div>
                </div>
                <p className="mt-[11px] flex items-center gap-2 text-[13px] text-ink-2"><CalendarDots size={13} />{r.when}</p>
                {r.contested && <p className="mt-[8px] inline-flex min-h-[22px] items-center gap-1.5 rounded-md bg-soft px-2 text-[11px] font-medium text-ink-2"><Clock size={11} />1 other request for this time · the first one you accept gets the slot</p>}
                {(fans || view === "declined") && <p className={cx("text-[13px] text-mute", r.contested ? "mt-2" : "mt-[8px]")}>&quot;{r.message}&quot;</p>}
                <div className="mt-[18px] flex flex-wrap items-center justify-between gap-3">
                  <button onClick={() => setDetail(r.id)} className="flex items-center gap-1.5 text-[13px] font-semibold text-ink-2">View details <CaretRight size={11} /></button>
                  <div className="flex gap-2.5">
                    <button onClick={() => setDeclining(r.id)} className={cx(outline, "h-[35px] px-[15px]")}>Decline</button>
                    <button onClick={() => accept(r)} disabled={accepted === r.id} className={cx(solid, "flex h-[33px] items-center gap-2 self-center px-[14px]")}>
                      {(accepted === r.id || fans || view === "declined") && <Check size={13} />}{accepted === r.id ? "Accepted" : "Accept"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
            {!state.requests.length && <p className="rounded-[14px] border border-line p-5 text-center text-[13px] text-mute">You’re all caught up. New requests show up here.</p>}
          </div>

          <h2 className="mt-[27px] flex items-center gap-2 text-[11px] font-semibold tracking-[0.6px] text-mute">UPCOMING <Count n={state.calls.length} /></h2>
          <Upcoming photos={photos} />
        </div>

        <aside className="space-y-4">
          {(state.declined || view === "declined") && !fans && (
            <>
              <div className="-mt-4 grid grid-cols-2 gap-4">
                {[[Bell, "Needs your response", "03", "2 from fans · 2 from brands"], [CalendarDots, "Upcoming this week", "05", "Next: Today, 4:00 PM"]].map(([Icon, t, n, d]: any) => (
                  <div key={t} className="rounded-[14px] border border-line p-3">
                    <p className="flex items-center gap-2.5 text-[13px] leading-[17px] text-mute"><Icon size={14} className="shrink-0" />{t}</p>
                    <p className="mt-3 text-2xl font-semibold">{n}</p><p className="mt-2 text-xs text-faint">{d}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-[14px] border border-line p-[21px]">
                <p className="flex items-center gap-2 text-[13px] text-mute"><Wallet size={15} />Earned from calls · Oct</p>
                <p className="mt-2.5 text-2xl font-semibold">₹24,300</p><p className="mt-1.5 text-xs text-faint">+18% vs September</p>
              </div>
            </>
          )}
          {next && <NextCall />}
          <div className="flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-[13px] font-semibold">
            <Sparkle size={16} className="shrink-0" /><p className="flex-1 leading-[17px]">Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <Link href="/brands" className="flex shrink-0 items-center gap-1.5">View all <CaretRight size={11} /></Link>
          </div>
          {fans && <BookingLink />}
        </aside>
      </div>

      {detailReq && !declineReq && <Details r={detailReq} onClose={() => setDetail(null)} onAccept={() => accept(detailReq)} onDecline={() => setDeclining(detailReq.id)} />}
      {declineReq && <Decline r={declineReq} onClose={() => setDeclining(null)} onConfirm={(m) => decline(declineReq, m)} />}
    </main>
  );
}

const Count = ({ n }: { n: number }) => <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] text-ink">{n}</span>;

function NextCall() {
  const { state } = useStore();
  const router = useRouter();
  const s = state.callState;
  return (
    <section className="rounded-2xl bg-ink p-5 text-white">
      <div className="flex items-center justify-between text-xs">
        <span className="rounded-full bg-[#2e2d34] px-2.5 py-1 text-[11px] text-[#c8c7d0]">{s === "live" ? "Live now" : "Next call"}</span>
        <span className="text-[#c8c7d0]">{s === "live" ? "Started 2 min ago" : s === "soon" ? "in 8 min" : "in 2h 15m"}</span>
      </div>
      <div className="mt-[11px] flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-[#2e2d34] text-sm">K</span>
        <div><p className="text-[15px] leading-5 font-semibold">Kabir Singh</p><p className="text-xs text-[#c8c7d0]">Today · 4:00 PM · Video · 30 min</p></div>
      </div>
      <button disabled={s === "later"} onClick={() => router.push("/call")}
        className={cx("mt-[14px] h-[33px] w-full rounded-[10px] text-[13px] font-semibold", s === "later" ? "bg-[#2e2d34] text-[#c8c7d0]" : s === "live" ? "bg-alert text-white" : "bg-white text-ink")}>
        {s === "later" ? "Opens at 3:50 PM" : s === "live" ? "Join now" : "Join call"}
      </button>
      <p className="mt-[14px] text-[11px] text-faint">
        {s === "later" ? "You can join 10 minutes before the call." : s === "live" ? "Kabir is waiting for you." : "Check your camera and mic in the lobby before Kabir joins."}
      </p>
    </section>
  );
}

function Upcoming({ photos }: { photos: boolean }) {
  const { state, update, showToast } = useStore();
  const router = useRouter();
  const [menu, setMenu] = useState<string | null>(null);
  const [open, setOpen] = useState<Call | null>(null);
  const [confirm, setConfirm] = useState(false);
  const all = useSearchParams().get("state") === "cancel";
  const cancel = (ids: string[]) => {
    const before = state.calls;
    update({ calls: before.filter((c) => !ids.includes(c.id)) });
    setMenu(null); setOpen(null); setConfirm(false);
    showToast({ text: ids.length > 1 ? "All upcoming calls cancelled" : "Call cancelled", undo: () => update({ calls: before }) });
  };
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as Element).closest("[data-menu]")) setMenu(null); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [menu]);

  return (
    <>
      <ul className="mt-[11px] rounded-[14px] border border-line">
        {state.calls.map((c) => {
          const today = c.dow === "TODAY", s = today ? state.callState : "later";
          return (
            <li key={c.id} className="flex min-h-[87px] items-center gap-2 border-t border-line px-3 py-3 first:border-0 sm:gap-4 sm:px-5">
              <div className={cx("grid size-[54px] shrink-0 place-content-center rounded-[10px] text-center", today ? "bg-ink text-white" : "bg-soft")}>
                <span className={cx("text-[10px] leading-3 font-semibold", !today && "text-faint")}>{c.dow}</span><span className="text-lg leading-6 font-semibold">{c.date}</span>
              </div>
              <div className="flex min-w-0 flex-1 gap-2">
                <Face id={c.id} name={c.name} photo={photos} />
                <div>
                  <p className="text-sm font-semibold">{c.name}</p>
                  <p className="flex items-center gap-2 text-[13px] text-mute"><span className="shrink-0"><KindIcon kind={c.kind} /></span>{c.time} · {c.kind} · {c.mins} min · {c.price}</p>
                </div>
              </div>
              {today ? (
                <>
                  <span className={cx("hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium sm:flex",
                    s === "soon" ? "bg-[#e9f8ef] text-[#2e9260]" : s === "live" ? "bg-[#fdecec] text-alert" : "text-ink-2")}>
                    {s === "live" ? <>● Live</> : <><Clock size={12} />Starts in {s === "soon" ? "8 min" : "2h 15m"}</>}
                  </span>
                  {s !== "later" && <button onClick={() => router.push("/call")} className={cx("flex h-[33px] items-center gap-2 rounded-[10px] px-[15px] text-[13px] font-semibold text-white", s === "live" ? "bg-alert" : "bg-ink")}><VideoCamera size={14} />{s === "live" ? "Join now" : "Join"}</button>}
                </>
              ) : <button onClick={() => setOpen(c)} className={cx(outline, "h-[35px] px-[14px]")}>Details</button>}
              <div className="relative" data-menu>
                <button aria-label={`More options for ${c.name}`} aria-expanded={menu === c.id} onClick={() => setMenu(menu === c.id ? null : c.id)} className="grid size-8 place-items-center rounded-md sm:ml-1.5 hover:bg-soft"><DotsThree size={16} weight="bold" /></button>
                {menu === c.id && (
                  <div className="anim-pop absolute top-9 right-0 z-20 w-52 rounded-xl border border-line bg-white p-1 text-[13px] shadow-lg">
                    <button className="w-full rounded-lg px-3 py-2 text-left hover:bg-soft" onClick={() => { setMenu(null); setOpen(c); }}>View details</button>
                    <button className="w-full rounded-lg px-3 py-2 text-left text-danger hover:bg-soft" onClick={() => cancel([c.id])}>Cancel this call</button>
                    <button className="w-full rounded-lg px-3 py-2 text-left text-danger hover:bg-soft" onClick={() => { setMenu(null); setConfirm(true); }}>Cancel all upcoming calls</button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
        {!state.calls.length && <li className="p-5 text-center text-[13px] text-mute">No upcoming calls.</li>}
      </ul>
      {(all || confirm) && state.calls.length > 0 && (
        <div className="mt-[22px] text-center">
          <button onClick={() => cancel(state.calls.map((c) => c.id))} className="h-[39px] rounded-[10px] bg-alert px-[17px] text-[13px] text-white hover:brightness-110">Cancel all upcoming calls</button>
          {confirm && <button onClick={() => setConfirm(false)} className="ml-3 text-[13px] font-semibold text-mute">Keep them</button>}
        </div>
      )}
      {open && (
        <Modal label={`Call with ${open.name}`} onClose={() => setOpen(null)} className="max-w-[420px] p-7">
          <div className="flex justify-between"><h2 className="text-lg font-semibold">{open.name}</h2><CloseButton onClick={() => setOpen(null)} /></div>
          <p className="mt-1 text-[13px] text-mute">{open.dow} {open.date} · {open.time}</p>
          <p className="text-[13px] text-mute">{open.kind} call · {open.mins} min · {open.price}</p>
          <div className="mt-6 flex justify-end gap-2.5">
            <button onClick={() => setOpen(null)} className={cx(outline, "h-10 px-4")}>Close</button>
            <button onClick={() => cancel([open.id])} className="h-10 rounded-[10px] bg-alert px-4 text-[13px] font-semibold text-white">Cancel call</button>
          </div>
        </Modal>
      )}
    </>
  );
}

function BookingLink() {
  const [copied, setCopied] = useState(false);
  return (
    <section className="rounded-[14px] border border-line p-5">
      <h2 className="text-sm font-semibold">Your booking link</h2>
      <p className="mt-2.5 text-xs leading-[17px] text-mute">One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and tell us who they are when booking.</p>
      <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-soft py-[5px] pr-[5px] pl-3 text-[13px] font-semibold">
        <LinkSimple size={13} /><span className="flex-1">creator.link/aisha</span>
        <button className={cx(outline, "h-[35px] px-3.5")} onClick={() => { navigator.clipboard?.writeText("https://creator.link/aisha"); setCopied(true); }}>{copied ? "Copied" : "Copy"}</button>
      </div>
      <Link href="/website" className="mt-3.5 flex items-center gap-1.5 text-xs font-semibold"><ArrowUpRight size={11} />Preview booking page</Link>
    </section>
  );
}

function Details({ r, onClose, onAccept, onDecline }: { r: Request; onClose: () => void; onAccept: () => void; onDecline: () => void }) {
  const ref = useDialog(onClose);
  const first = r.name.split(" ")[0];
  const row = (Icon: typeof Clock, label: string, value: string, hint?: string) => (
    <div className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-soft"><Icon size={16} /></span>
      <div><p className="text-xs leading-4 text-mute">{label}</p><p className="text-sm font-semibold">{value}</p>{hint && <p className="mt-0.5 text-xs leading-[17px] text-faint">{hint}</p>}</div>
    </div>
  );
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/20" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`Request from ${r.name}`} className="anim-slide flex h-full w-full max-w-[500px] flex-col rounded-l-2xl bg-white shadow-2xl outline-none">
        <div className="flex-1 overflow-y-auto px-7 pt-7">
          <div className="flex gap-3.5">
            <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-soft text-lg font-semibold">{r.name[0]}</span>
            <div className="flex-1">
              <h2 className="text-lg leading-6 font-semibold">{r.name}</h2>
              <p className="text-[13px] text-mute">{r.handle} · Fan since Aug 2026</p>
              <p className="mt-1.5 flex flex-wrap gap-1.5"><span className="inline-flex h-[22px] items-center rounded-full bg-soft px-2.5 text-[11px] font-medium">{r.note}</span><Respond t={r.respond} /></p>
            </div>
            <CloseButton onClick={onClose} />
          </div>
          <hr className="mt-5 border-line" />
          <div className="mt-5 space-y-4">
            {row(VideoCamera, "Call", `${r.kind} call · ${r.mins} min`)}
            {row(CalendarDots, "When", `${r.when} IST`, r.contested ? "1 other request for this time — the first one you accept gets the slot" : undefined)}
            {row(Wallet, "Payment", `${r.price} paid`, `Held safely until you accept. Refunded to ${first} automatically if you decline.`)}
          </div>
          <div className="mt-5 rounded-xl bg-soft p-4">
            <p className="text-xs font-semibold text-mute">Message from {first}</p>
            <p className="mt-1.5 text-sm leading-[21px] text-ink-2">“{r.message}{r.id === "priya" && " I’d love tips on building a morning habit."}”</p>
          </div>
        </div>
        <div className="mx-7 flex justify-end gap-2.5 border-t border-line pt-[17px] pb-7">
          <button onClick={onDecline} className="h-[41px] rounded-[10px] border border-alert px-[18px] text-[13px] font-semibold text-alert">Decline</button>
          <button onClick={onAccept} className={cx(solid, "h-10 px-[18px]")}>Accept</button>
        </div>
      </div>
    </div>
  );
}

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
function Decline({ r, onClose, onConfirm }: { r: Request; onClose: () => void; onConfirm: (message: string) => void }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [link, setLink] = useState(true);
  const first = r.name.split(" ")[0];
  return (
    <Modal label={`Decline ${first}’s request`} onClose={onClose} className="max-w-[560px] p-7">
      <div className="flex justify-between gap-3">
        <div><h2 className="text-lg leading-6 font-semibold">Decline {first}’s request?</h2><p className="text-[13px] text-mute">{r.when.split(" – ")[0]} PM · {r.kind} · {r.mins} min · {r.price}</p></div>
        <CloseButton onClick={onClose} className="self-center" />
      </div>
      <p className="mt-[18px] text-[13px] font-semibold">Reason</p>
      <div role="radiogroup" aria-label="Reason" className="mt-2 flex flex-wrap gap-2">
        {REASONS.map((x) => (
          <button key={x} role="radio" aria-checked={reason === x} onClick={() => setReason(x)}
            className={cx("h-[33px] rounded-full border px-3 text-[13px] font-medium", reason === x ? "border-ink bg-ink text-white" : "border-line")}>{x}</button>
        ))}
      </div>
      <label className="mt-[18px] block">
        <span className="text-[13px] font-semibold">Message for {first} <span className="ml-1 font-normal text-faint">(optional)</span></span>
        <span className="mt-1 block text-xs text-mute">{first} will see this. A short note on why helps.</span>
        <span className="relative mt-1.5 block">
          <textarea autoFocus maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
            className="block h-[91px] w-full resize-none rounded-xl border border-line px-[15px] pt-3 pb-6 text-sm leading-[21px] outline-none placeholder:text-faint focus:border-2 focus:border-ink" />
          <span className="absolute right-4 bottom-2.5 text-[11px] text-faint">{message.length} / 300</span>
        </span>
      </label>
      <div className="mt-[18px] flex gap-2.5">
        <Checkbox checked={link} onChange={() => setLink(!link)} label="Send my booking link" />
        <p className="text-sm font-semibold">Send my booking link so {first} can pick another time<span className="block text-xs font-normal text-mute">They’ll see your open times for the next 30 days.</span></p>
      </div>
      <p className="mt-[18px] flex items-center gap-2 rounded-[10px] bg-soft px-3 py-2.5 text-xs text-ink-2"><Wallet size={13} className="shrink-0" />{first} gets her {r.price} back automatically. The slot opens up for others.</p>
      <div className="mt-[18px] flex justify-end gap-2.5">
        <button onClick={onClose} className={cx(outline, "h-[42px] px-[18px] !text-sm")}>Cancel</button>
        <button onClick={() => onConfirm(message)} className="h-10 rounded-[10px] bg-alert px-[18px] text-sm font-semibold text-white hover:brightness-110">Decline request</button>
      </div>
    </Modal>
  );
}

export default function Page() {
  return <Suspense><Bookings /></Suspense>;
}
