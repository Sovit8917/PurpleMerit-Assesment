import Link from "next/link";
import { notFound } from "next/navigation";

const TITLES: Record<string, string> = {
  messages: "Messages", analytics: "Analytics", brands: "Brands & Work", automation: "DM Automation",
  posts: "Scheduling Posts", wallet: "Wallet & Earnings", learn: "Learn & Earn", call: "Call lobby",
};

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const title = TITLES[(await params).section];
  if (!title) notFound();
  return (
    <main className="px-4 pt-[34px] pb-10 sm:px-[34px]">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-mute">This screen isn’t part of the Figma file.</p>
      <Link href="/bookings" className="mt-6 inline-block rounded-[10px] bg-ink px-4 py-2.5 text-[13px] font-semibold text-white">Back to Bookings</Link>
    </main>
  );
}
