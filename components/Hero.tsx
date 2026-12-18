import Link from "next/link";
import { ArrowUpRight, CalendarDots, Handshake } from "@phosphor-icons/react";

export function FirstTime() {
  return (
    <main className="px-4 pt-[43px] pb-10 sm:px-10">
      <h1 className="text-[28px] leading-8 font-semibold">Bookings</h1>
      <p className="mt-1 text-sm text-mute">Get booked for 1:1 calls by fans and brands.</p>

      <section className="relative mt-[19px] min-h-[404px] overflow-hidden rounded-3xl bg-ink px-6 pt-[57px] pb-10 text-white sm:px-14">
        <p className="text-xs leading-4 font-semibold tracking-[1.6px] text-[#a6a6ad]">BOOKINGS · 1:1 CALLS</p>
        <h2 className="mt-[18px] text-[28px] leading-[1.22] font-semibold sm:text-[38px] sm:leading-[46px]">Get paid for your time,<br className="hidden sm:block" /> and let brands come to you</h2>
        <p className="mt-[20px] max-w-[540px] text-base leading-[25px] text-[#c8c7d0]">Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
        <Link href="/bookings/availability" className="mt-[18px] inline-flex h-12 items-center gap-2.5 rounded-xl bg-white px-[22px] text-sm font-semibold text-ink hover:bg-warm">
          Set up bookings <ArrowUpRight size={15} />
        </Link>
        <p className="mt-[18px] text-[13px] text-faint">Takes about 3 minutes. Nothing goes live until you share your link.</p>

        <div aria-hidden className="pointer-events-none absolute top-0 right-0 hidden h-full w-[400px] xl:block">
          {[90, 149, 210].map((r) => <span key={r} className="absolute rounded-full border border-white/10" style={{ width: r * 2, height: r * 2, left: 214 - r, top: 202 - r }} />)}
          <div className="absolute top-[128px] left-[21px] h-[109px] w-[261px] rotate-3 rounded-xl bg-white p-[15px] text-ink shadow-2xl">
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-soft text-[9px] font-semibold">P</span>
              <span className="flex-1"><b className="block text-[13px] leading-4 font-semibold">Priya Sharma</b><span className="text-[11px] text-mute">Video · 30 min · Thu 4:00 PM</span></span>
              <b className="text-[13px] font-semibold">₹1,500</b>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-center text-[13px] font-semibold">
              <span className="rounded-lg border border-line py-[6px]">Decline</span><span className="rounded-lg bg-ink py-[7px] text-white">Accept</span>
            </div>
          </div>
          <p className="absolute top-[262px] left-[134px] flex h-[26px] items-center gap-1.5 rounded-full bg-white px-2.5 text-[11px] font-semibold text-ink"><Handshake size={12} />Nike wants a collab call</p>
        </div>
      </section>

      <section className="mt-5 rounded-[20px] border border-line px-7 pt-[18px] pb-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <h2 className="font-semibold tracking-[1.6px] text-mute">GET STARTED · 2 STEPS + 2 s OPTIONAL</h2>
          <p className="flex items-center gap-1 text-mute"><span className="h-1 w-7 rounded-full bg-line" /><span className="mr-1.5 h-1 w-7 rounded-full bg-line" />0 of 2 done</p>
        </div>
        <div className="mt-[43px] grid gap-8 md:grid-cols-2">
          <div>
            <span className="grid size-[30px] place-items-center rounded-lg bg-soft text-[13px] font-semibold">1</span>
            <h3 className="mt-[10px] text-base font-semibold">Set your hours &amp; prices</h3>
            <p className="mt-1.5 text-sm leading-[21px] text-mute">Pick when people can book you and what each call costs — all on one page.</p>
            <Link href="/bookings/availability" className="mt-[24px] inline-flex h-[33px] items-center gap-2 rounded-[10px] bg-ink px-[15px] text-[13px] font-semibold text-white hover:bg-black">
              <CalendarDots size={13} />Set hours &amp; prices
            </Link>
          </div>
          <div>
            <span className="grid size-[30px] place-items-center rounded-lg bg-soft text-[13px] font-semibold">2</span>
            <h3 className="mt-[10px] flex items-center gap-2.5 text-base font-semibold">Let AI take brand calls <span className="rounded-full bg-soft px-2.5 py-0.5 text-[11px] font-normal text-ink-2">Optional</span></h3>
            <p className="mt-1.5 text-sm leading-[21px] text-mute">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
