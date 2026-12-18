"use client";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useStore, type CallState } from "@/lib/store";

function Home() {
  const { ready, update, state } = useStore();
  const call = useSearchParams().get("call") as CallState | null;
  useEffect(() => { if (ready && call) update({ callState: call }); }, [ready, call, update]);
  const bar = (w: number, c = "bg-line") => <div className={`h-2.5 max-w-full rounded-full ${c}`} style={{ width: w }} />;

  return (
    <main className="px-4 pt-[34px] pb-10 sm:px-[34px] lg:pr-10">
      <h1 className="text-2xl leading-7 font-semibold">Good afternoon, {state.profile.first}</h1>
      <p className="mt-[20px] text-sm text-mute">Here’s what’s happening with your page today.</p>
      <div className="mt-[23px] grid grid-cols-2 gap-4 xl:grid-cols-4" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[110px] rounded-[14px] border border-line p-5">
            {bar(90, "bg-line-warm")}<div className="mt-2.5 h-[22px] w-[60px] rounded-md bg-line" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2" aria-hidden>
        {[0, 1].map((i) => (
          <div key={i} className="h-[380px] space-y-3 rounded-[14px] border border-line p-5">
            {bar(320, "bg-line-warm")}{bar(220)}{bar(320)}{bar(220)}{bar(320)}{bar(220)}
          </div>
        ))}
      </div>
    </main>
  );
}
export default function Page() {
  return <Suspense><Home /></Suspense>;
}
