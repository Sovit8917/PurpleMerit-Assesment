import Link from "next/link";

const GROUPS: [string, [string, string][]][] = [
  ["Login", [
    ["Landing", "/"], ["Sign in (email)", "/login"], ["Email filled", "/login?filled=1"], ["Mobile number", "/login?step=phone"], ["Mobile filled", "/login?step=phone&filled=1"],
    ["Password", "/login?step=password"], ["Password filled", "/login?step=password&filled=1"], ["Create password", "/login?step=create"], ["Create password filled", "/login?step=create&filled=1"],
    ["Forgot password", "/login?step=forgot"], ["Check your inbox", "/login?step=sent"], ["Verification code", "/login?step=otp"], ["Code filled", "/login?step=otp&filled=1"],
    ["Error: invalid email", "/login?error=1"], ["Error: incorrect password", "/login?step=password&error=1"], ["Error: weak password", "/login?step=create&error=1"], ["Error: incorrect code", "/login?step=otp&error=1"],
  ]],
  ["Profile and website", [
    ["Complete profile (empty)", "/onboarding"], ["Profile filled", "/onboarding?view=filled"], ["Profile with photo", "/onboarding?view=done"], ["Crop photo", "/onboarding?view=crop"],
    ["Photo required", "/onboarding?view=required"], ["Image too large", "/onboarding?view=size"], ["Upload failed", "/onboarding?view=failed"], ["Username taken", "/onboarding?view=taken"],
    ["Website preview", "/website"],
  ]],
  ["Booking", [
    ["First-time landing", "/bookings?state=first"], ["Requests and upcoming calls", "/bookings?state=default"], ["Call starting soon", "/bookings?state=soon"], ["Call live now", "/bookings?state=live"],
    ["Fans view", "/bookings?state=fans"], ["Request side panel", "/bookings?state=details"], ["Decline dialog", "/bookings?state=decline"], ["Declined and refunded", "/bookings?state=declined"], ["Cancel all calls", "/bookings?state=cancel"],
    ["Availability", "/bookings/availability"], ["Add hours", "/bookings/availability?demo=add"], ["Copy hours", "/bookings/availability?demo=copy1"], ["Copy days", "/bookings/availability?demo=copy2"],
    ["Unavailable days", "/bookings/availability?demo=unavailable"], ["Saving", "/bookings/availability?demo=saving"], ["Saved", "/bookings/availability?demo=saved"],
    ["Unsaved changes", "/bookings/availability?demo=leave"], ["Unsaved changes (tab switch)", "/bookings/availability?demo=switch"],
    ["Upcoming call notification", "/dashboard?call=soon"], ["Ongoing call notification", "/dashboard?call=live"],
  ]],
];

export default function Page() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold">All design screens</h1>
      <p className="mt-2 text-sm text-mute">A review index, not part of the design. Each link opens one state.</p>
      <div className="mt-8 grid gap-8 sm:grid-cols-3">
        {GROUPS.map(([title, links]) => (
          <section key={title}>
            <h2 className="font-semibold">{title}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {links.map(([label, href]) => <li key={href}><Link href={href} prefetch={false} className="text-brand hover:underline">{label}</Link></li>)}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
