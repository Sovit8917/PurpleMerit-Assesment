"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CaretDown, CreditCard, Image as ImageIcon, LinkSimple, PaperPlaneTilt, PushPin, SealCheck } from "@phosphor-icons/react";
import { cx } from "@/components/ui";
import { useStore } from "@/lib/store";

const COLORS = [["Purple", "#592eff"], ["Charcoal", "#000000"], ["Orange", "#ff4d00"], ["Red", "#e82920"]];
const FONTS = [["Geist", "Geist Variable"], ["Figtree", "Figtree Variable"], ["DM Sans", "DM Sans Variable"], ["Urbanist", "Urbanist Variable"]];

export default function Page() {
  const router = useRouter();
  const { state } = useStore();
  const [color, setColor] = useState(COLORS[0][1]);
  const [font, setFont] = useState(FONTS[0][1]);
  const [published, setPublished] = useState(false);
  const card = "rounded-2xl border border-line bg-white shadow-[0_4px_16px_rgb(0_0_0/0.05)]";

  return (
    <main className="min-h-dvh bg-white px-4 pt-10 pb-24 font-inter lg:px-12">
      <div className="mx-auto max-w-[1336px]">
        <h1 className="text-center text-[30px] leading-9 font-bold text-ink-2">Here&apos;s your website</h1>
        <p className="mt-0.5 text-center text-[15px] text-mute">Preview and customize the look — you can always change this later.</p>
        <div className="mt-[41px] grid items-start gap-6 lg:grid-cols-[minmax(0,800fr)_minmax(320px,512fr)]">
          <Preview color={color} font={font} username={state.profile.username} />
          <div className="space-y-[13px]">
            <section className={cx(card, "px-7 pt-7 pb-[76px]")}>
              <h2 className="text-xl font-semibold text-ink-2">Make it yours</h2>
              <p className="mt-6 text-[13px] text-mute">Pick a look for your site. You can change this anytime.</p>
              <h3 className="mt-5 text-[13px] text-mute">Color</h3>
              <div role="radiogroup" aria-label="Color" className="mt-5 flex gap-4">
                {COLORS.map(([name, value]) => (
                  <button key={name} role="radio" aria-checked={color === value} onClick={() => setColor(value)} className="w-12 text-center">
                    <span className={cx("mx-auto grid size-12 place-items-center rounded-full border-2", color === value ? "border-ink" : "border-transparent")}>
                      <span className="size-9 rounded-full" style={{ background: value }} />
                    </span>
                    <span className="mt-1.5 block text-[11px] text-mute">{name}</span>
                  </button>
                ))}
              </div>
              <h3 className="mt-[21px] text-[13px] text-mute">Font</h3>
              <div role="radiogroup" aria-label="Font" className="mt-6 space-y-2.5">
                {FONTS.map(([name, value]) => (
                  <button key={name} role="radio" aria-checked={font === value} onClick={() => setFont(value)} style={{ fontFamily: value }}
                    className={cx("flex w-full items-center gap-3 rounded-lg bg-warm px-[15px] text-left text-ink-2", font === value ? "h-[46px] border-2 border-ink" : "h-11 border border-line")}>
                    <span className="text-lg">Aa</span><span className="text-[13px]">{name}</span>
                  </button>
                ))}
              </div>
            </section>
            <ul className={cx(card, "space-y-[21px] px-7 py-[27px] text-base text-mute")}>
              <li className="flex items-center gap-3"><ImageIcon size={19} />Post exclusive content for your subscribers</li>
              <li className="flex items-center gap-3"><CreditCard size={19} />Sell memberships &amp; one-off unlocks</li>
              <li className="flex items-center gap-3"><LinkSimple size={19} />Replace every other bio link with this one</li>
            </ul>
          </div>
        </div>
        <div className="mt-[42px] flex flex-wrap gap-[17px]">
          <button onClick={() => { setPublished(true); setTimeout(() => router.push("/dashboard"), 900); }}
            className="h-16 w-[278px] rounded-lg text-base font-medium text-white hover:brightness-110" style={{ background: color }}>
            {published ? "Building your website…" : "Complete Building the Website"}
          </button>
          <button onClick={() => router.push("/dashboard")} className="h-16 w-[217px] rounded-lg border border-line bg-[#fafaf8] text-base text-ink-2 hover:bg-warm">Skip to Dashboard</button>
        </div>
      </div>
    </main>
  );
}

/** The mini website is drawn at its design size (800px) and scaled to fit. */
function Preview({ color, font, username }: { color: string; font: string; username: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / 800)));
    ro.observe(wrap.current!);
    return () => ro.disconnect();
  }, []);
  const tile = (cls: string) => <div className={cx("grid place-items-center bg-[#d0cecb] text-ink-2", cls)}><ImageIcon size={11} /></div>;
  const btn = "rounded-md text-center text-[8px] font-semibold text-white";

  return (
    <div ref={wrap} className="min-w-0" style={{ height: 763 * scale }}>
      <div className="relative h-[763px] w-[800px] origin-top-left overflow-hidden rounded-2xl border border-line bg-white shadow-[0_4px_20px_rgb(0_0_0/0.07)]" style={{ transform: `scale(${scale})` }}>
        <div className="flex h-[43px] items-center gap-2 bg-warm px-[15px]">
          {[0, 1, 2].map((i) => <span key={i} className="size-2 rounded-full bg-[#d0cecb]" />)}
          <span className="ml-1 rounded-full bg-white px-3 py-1 text-xs text-mute">creators.app/{username}</span>
        </div>
        <div className="absolute inset-x-0 top-[43px] bottom-0 overflow-y-auto" style={{ fontFamily: font }}>
          <div className="relative h-[40px] border-b border-line text-[9px] font-semibold text-ink-2">
            <span className="absolute top-[14px] left-5 border-b border-ink pb-1">Home</span>
            <span className="absolute top-[14px] left-[63px] text-mute">Exclusive</span>
            <span className="absolute top-[18px] left-[656px]">Log In</span>
            <span className={cx(btn, "absolute top-2 left-[694px] w-[46px] leading-[27px]")} style={{ background: color }}>Join</span>
            <PaperPlaneTilt size={10} className="absolute top-[14px] left-[753px]" />
          </div>
          <div className="relative h-[720px]">
            <div className="absolute top-[27px] left-[43px] w-[211px] overflow-hidden rounded-xl bg-warm">
              <img src="/img/yoga.jpg" alt="Yoga pose at sunset" className="h-[220px] w-full object-cover" />
              <img src="/img/maya.jpg" alt="Maya Chen" className="absolute top-[190px] left-[76px] size-[59px] rounded-full border-2 object-cover" style={{ borderColor: color }} />
              <div className="px-3 pt-[34px] pb-0 text-center">
                <p className="flex items-center justify-center gap-1 text-[12px] font-semibold">Maya Chen <SealCheck size={9} /></p>
                <p className="mt-2 text-[7px] leading-[10px] text-mute">Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that feels good, one mindful step at a time <b style={{ color }}>see more</b></p>
                <div className="mt-1.5 flex gap-1.5 pb-0.5">
                  <span className={cx(btn, "h-[26px] flex-1 leading-[26px]")} style={{ background: color }}>Send Enquiry</span>
                  <span className="flex h-[26px] flex-1 items-center justify-center gap-1 rounded-md border border-line bg-white text-[8px] font-semibold">Connect <CaretDown size={7} /></span>
                </div>
              </div>
            </div>
            <div className="absolute top-[382px] left-[43px] h-[79px] w-[211px] overflow-hidden rounded-xl bg-warm p-[7px]">
              <p className="text-[9px] font-semibold">Highlights</p>
              <div className="mt-2 flex gap-[7px]">
                {["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map((t) => (
                  <span key={t} className="w-[30px] shrink-0 text-center text-[5px] text-mute"><img src="/img/logo.png" alt="" className="mb-1 size-[30px] rounded-full" />{t}</span>
                ))}
              </div>
            </div>
            <div className="absolute top-[27px] left-[266px] w-[303px] text-ink">
              <div className="flex gap-1.5 text-[7.5px] font-semibold">
                <span className="rounded-full bg-ink-2 px-[9px] py-[5px] text-white">All</span>
                {["Members Only", "Public"].map((t) => <span key={t} className="rounded-full border border-line px-[9px] py-1">{t}</span>)}
              </div>
              <p className="mt-2 text-[8px] font-semibold">Recent</p>
              <p className="mt-2.5 flex items-center gap-1 text-[6.5px] text-mute"><PushPin size={8} />Pinned · 1h ago</p>
              <div className="mt-1.5 grid h-[187px] grid-cols-[175px_1fr_1fr] grid-rows-2 gap-0.5 overflow-hidden rounded-lg">
                {tile("row-span-2")}{tile("")}{tile("")}{tile("")}<div className="grid place-items-center bg-[#545350] text-xs font-semibold text-white">+3</div>
              </div>
              <p className="mt-2 border-b border-[#ededed] pb-3 text-[8px]">Sunday market haul + what&apos;s in my studio bag this week</p>
              <p className="mt-2 text-[6.5px] text-mute">2h ago</p>
              <p className="mt-1.5 text-[8px] leading-[11px]">Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students&apos; bodies, rest is a practice not a reward, and the...</p>
              <p className="mt-1 border-b border-[#ededed] pb-3 text-[7px] font-semibold">see more</p>
              <p className="mt-2 text-[6.5px] text-mute">5h ago</p>
              <div className="mt-1.5 grid h-[187px] grid-cols-[175px_1fr] grid-rows-2 gap-0.5 overflow-hidden rounded-lg">{tile("row-span-2")}{tile("")}{tile("")}</div>
              <p className="mt-2 border-b border-[#ededed] pb-3 text-[8px]">Studio shoot</p>
              <p className="mt-2 text-[6.5px] text-mute">18h ago</p>
            </div>
            <div className="absolute top-[27px] left-[581px] w-[165px]">
              <div className="relative h-[154px] overflow-hidden rounded-xl p-[11px] text-white" style={{ background: `linear-gradient(150deg, ${color}, #1f1a2e 75%)` }}>
                <span className="absolute -top-10 -right-8 size-28 rounded-full bg-white/10" />
                <p className="inline-block rounded bg-white/15 px-1.5 py-0.5 text-[6px] font-semibold">● UPCOMING EVENT</p>
                <p className="mt-[61px] text-[10px] leading-[14px] font-semibold">Live Q&amp;A: Building a Slow Morning Routine</p>
                <span className="mt-[18px] inline-block rounded bg-white px-2 py-1 text-[6.5px] font-semibold text-ink">Set Reminder</span>
              </div>
              <div className="mt-[22px] flex items-center justify-between text-[9px] font-semibold"><span>Subscriptions</span><span className="text-[7px]">View all ›</span></div>
              {[["Community", "₹199", "Community posts & Lives"], ["Inner Circle", "₹599", "Everything + 1:1 access"]].map(([n, p, d]) => (
                <div key={n} className="mt-[7px] rounded-lg border border-line bg-warm p-[11px]">
                  <p className="text-[8px] font-semibold">{n}</p>
                  <p className="text-[11px] font-bold">{p} <span className="text-[6.5px] font-normal text-mute">/mo</span></p>
                  <p className="mt-1 text-[6.5px] text-mute">{d}</p>
                  <p className={cx(btn, "mt-1.5 leading-[27px]")} style={{ background: color }}>Subscribe</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
