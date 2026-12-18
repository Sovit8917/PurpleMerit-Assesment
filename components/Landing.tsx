import Link from "next/link";

export function Landing({ inert }: { inert?: boolean }) {
  return (
    <div className="min-h-dvh bg-[#fafafa] font-inter" inert={inert} aria-hidden={inert || undefined}>
      <header className="relative flex h-[65px] items-center justify-between gap-3 bg-[#f5f5f5] px-4 sm:px-6">
        <div className="h-6 w-20 shrink-0 bg-[#bfbfbf] sm:w-[110px]" role="img" aria-label="Logo placeholder" />
        <nav className="absolute left-[417px] hidden items-center gap-8 text-sm text-[#757575] xl:left-[calc(50%-303px)] lg:flex">
          {[1, 2, 3, 4].map((n) => <a key={n} href="#" className="bg-white leading-[18px] hover:text-ink">Nav {n}</a>)}
        </nav>
        <div className="flex items-center gap-3 text-sm sm:gap-6">
          <Link href="/login" className={inert ? "invisible" : "whitespace-nowrap text-black hover:underline"}>Sign In</Link>
          <Link href="/login" className="rounded bg-[#1f1f1f] px-[17px] py-[6.5px] leading-5 whitespace-nowrap text-white hover:bg-black">Join as a Creator</Link>
        </div>
      </header>
      <main className="px-4 pt-[96px] pb-24 text-center">
        <p className="text-xs leading-[15px] tracking-[1.3px] text-[#929292]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mx-auto mt-[20px] max-w-[680px] text-4xl leading-[1.2] font-bold text-[#333] sm:text-5xl sm:leading-[58px]">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="mx-auto mt-[21px] max-w-[560px] text-base leading-[22px] text-[#757575] sm:text-lg">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className="mt-[19px] flex justify-center gap-3 text-sm">
          <Link href="/login" className="h-[41px] w-[126px] rounded bg-[#4d4d4d] leading-[41px] text-white hover:bg-[#333]">Get Started</Link>
          <a href="#preview" className="h-[43px] w-[126px] rounded border border-[#b3b3b3] bg-white leading-[41px] text-[#4d4d4d] hover:bg-soft">Learn More</a>
        </div>
        <div id="preview" className="mx-auto mt-5 grid aspect-[1000/460] max-w-[1000px] place-items-center bg-[#d9d9d9] text-sm text-[#929292]">IMAGE PLACEHOLDER</div>
      </main>
      <div className="h-[380px]" />
    </div>
  );
}

/** The landing page sitting behind the auth / profile cards, faded as in the design. */
export function Backdrop({ fade, top, children }: { fade: number; top: number; children: React.ReactNode }) {
  return (
    <div className="relative h-dvh overflow-hidden">
      <div className="-mt-[26px]"><Landing inert /></div>
      <div className="absolute inset-0 overflow-y-auto" style={{ background: `rgb(255 255 255 / ${fade})`, backdropFilter: "blur(1px)" }}>
        <div className="flex min-h-full flex-col items-center px-4 pb-4" style={{ paddingTop: `clamp(16px, calc((100dvh - 960px) / 2 + ${top}px), ${top + 120}px)` }}>
          {children}
        </div>
      </div>
    </div>
  );
}
