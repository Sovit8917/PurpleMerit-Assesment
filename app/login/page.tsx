"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppleLogo, ArrowLeft, DeviceMobile, Envelope, Eye, EyeSlash, Warning } from "@phosphor-icons/react";
import { Backdrop } from "@/components/Landing";
import { cx } from "@/components/ui";

type Step = "welcome" | "phone" | "password" | "create" | "forgot" | "sent" | "otp";
const EXISTING = ["aanya@example.com"];
const strong = (p: string) => p.length >= 8 && /[a-z]/i.test(p) && /\d/.test(p) && /[^a-z0-9]/i.test(p);
const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

const field = (error?: boolean) => cx("h-14 w-full rounded-lg border bg-white px-[15px] text-base text-ink-2 outline-none placeholder:text-mute-2",
  error ? "border-danger" : "border-line focus:border-ink");
const primary = "h-12 w-full rounded-lg bg-ink text-base font-semibold text-white hover:bg-black disabled:bg-[#e6e6e8] disabled:text-[#a6a6ad]";

function ErrorText({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="mt-4 flex items-start gap-1 text-xs text-danger"><Warning size={14} className="shrink-0" />{children}</p>;
}

function Login() {
  const router = useRouter();
  const q = useSearchParams();
  const demo = q.get("error") === "1";
  const filled = q.get("filled") === "1" || demo;
  const [step, setStep] = useState<Step>((q.get("step") as Step) || "welcome");
  const [email, setEmail] = useState(filled || (q.get("step") && !["welcome", "phone"].includes(q.get("step")!))
    ? (demo && !q.get("step") ? "aanya.kapoor" : q.get("step") === "create" ? "new.creator@example.com" : "aanya@example.com") : "");
  const [phone, setPhone] = useState(filled ? "+91 98765 43210" : "");
  const [password, setPassword] = useState(filled ? (q.get("step") === "create" ? (demo ? "weak123" : "Aanya@123") : "password") : "");
  const [show, setShow] = useState(demo && q.get("step") === "create");
  const [code, setCode] = useState<string[]>(filled ? ["4", "8", "2", "9", "1", "6"] : ["", "", "", "", "", ""]);
  const [error, setError] = useState(demo);
  const [seconds, setSeconds] = useState(30);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);

  const go = (s: Step) => { setStep(s); setError(false); setShow(false); setPassword(""); };
  useEffect(() => {
    if (step !== "otp" || seconds <= 0) return;
    const t = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(t);
  }, [step, seconds]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === "welcome") {
      if (!emailOk(email)) return setError(true);
      go(EXISTING.includes(email.toLowerCase()) ? "password" : "create");
    } else if (step === "phone") { setSeconds(30); setCode(["", "", "", "", "", ""]); go("otp"); }
    else if (step === "password") password === "wrongpass" ? setError(true) : router.push("/onboarding");
    else if (step === "create") strong(password) ? router.push("/onboarding") : setError(true);
    else if (step === "forgot") go("sent");
    else if (step === "sent") go("password");
    else if (step === "otp") code.join("") === "000000" ? setError(true) : router.push("/onboarding");
  };

  const setDigits = (i: number, raw: string) => {
    const digits = raw.replace(/\D/g, "");
    const next = [...code];
    if (!digits) next[i] = "";
    else [...digits.slice(digits.length > 1 && code[i] && digits.length === 2 ? 1 : 0)].slice(0, 6 - i).forEach((d, k) => (next[i + k] = d));
    setCode(next); setError(false);
    if (digits) boxes.current[Math.min(5, i + (digits.length > 2 ? digits.length : 1))]?.focus();
  };

  const welcome = step === "welcome" || step === "phone";
  const layout = { welcome: [0.8, error ? 174 : 223], phone: [0.8, 265], password: [0.5, 251], create: [0.5, 266], forgot: [0.5, 251], sent: [0.5, 251], otp: [0.5, 290] }[step];

  return (
    <Backdrop fade={layout[0]} top={layout[1]}>
      <form key={step} onSubmit={submit} noValidate
        className={cx("anim-pop w-full max-w-[559px] shrink-0 rounded-3xl border border-line bg-white shadow-[0_4px_16px_rgb(0_0_0/0.08)]",
          welcome ? "" : "p-6 sm:p-12")}>
        {welcome ? (
          <>
            <div className={cx("px-6 pt-12 sm:px-12", step === "welcome" ? "pb-8" : "pb-12")}>
              <img src="/img/logo.png" alt="" className="mx-auto size-[72px] rounded-full" />
              <h1 className="mt-[27px] text-center text-xl leading-6 font-semibold text-ink-2">Welcome to Creators.app</h1>
              <p className="mt-2 text-center text-base leading-5 text-mute">Please sign in or sign up below.</p>
              <div className="mt-[28px] flex items-center justify-between text-base">
                <label htmlFor="id" className="font-semibold text-ink-2">{step === "welcome" ? "Email" : "Mobile number"}</label>
                <button type="button" onClick={() => go(step === "welcome" ? "phone" : "welcome")} className="flex items-center gap-1.5 font-semibold text-mute hover:text-ink">
                  {step === "welcome" ? <><DeviceMobile size={16} /> Use Mobile Number</> : <><Envelope size={16} /> Use Email</>}
                </button>
              </div>
              {step === "welcome" ? (
                <>
                  <input id="id" type="email" autoComplete="email" placeholder="you@email.com" value={email} aria-invalid={error}
                    onChange={(e) => { setEmail(e.target.value); setError(false); }} className={cx(field(error), "mt-6")} />
                  {error && <ErrorText>Please enter a valid email address.</ErrorText>}
                  <button className={cx(primary, "mt-6")} disabled={!email}>Continue with Email</button>
                </>
              ) : (
                <>
                  <input id="id" type="tel" autoComplete="tel" placeholder="+91 00000 00000" value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^\d+ ]/g, ""))} className={cx(field(), "mt-6")} />
                  <button className={cx(primary, "mt-6")} disabled={phone.replace(/\D/g, "").length < 10}>Send Code</button>
                </>
              )}
            </div>
            {step === "welcome" && (
              <div className="space-y-3 border-t border-[#ededed] px-6 pt-8 pb-12 sm:px-12">
                {["Google", "Apple"].map((p) => (
                  <button key={p} type="button" onClick={() => router.push("/onboarding")}
                    className="flex h-[42px] w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-[#fafaf8] text-base font-semibold text-ink-2 hover:bg-warm">
                    {p === "Google" ? <img src="/img/google.png" alt="" className="size-5" /> : <AppleLogo size={20} weight="fill" className="text-black" />}
                    Sign in with {p}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <button type="button" aria-label="Back" onClick={() => go(step === "otp" ? "phone" : step === "forgot" || step === "sent" ? "password" : "welcome")}
              className="block text-mute hover:text-ink"><ArrowLeft size={16} /></button>
            {step !== "otp" && (
              <div className="mt-6 flex h-14 items-center justify-between gap-3 rounded-lg bg-warm px-4">
                <span className="truncate text-base text-ink-2">{email}</span>
                <button type="button" onClick={() => go("welcome")} className="text-base font-semibold hover:underline">Edit</button>
              </div>
            )}
            <h1 className="mt-7 text-lg leading-6 font-medium text-ink-2">
              {{ password: "Enter your password", create: "Create a password", forgot: "Reset your password", sent: "Check your inbox", otp: "Enter verification code" }[step as "otp"]}
            </h1>
            <p className="mt-1.5 text-base leading-[22px] text-mute">
              {step === "password" && "Welcome back! Enter your password to continue."}
              {step === "create" && "You’re creating a new Creators.app account."}
              {step === "forgot" && "We'll send a reset link to the email above."}
              {step === "sent" && `We've sent a password reset link to ${email}.`}
              {step === "otp" && `We sent a 6-digit code to ${phone || "+91 98765 43210"}.`}
            </p>

            {(step === "password" || step === "create") && (
              <>
                <div className="relative mt-6">
                  <input type={show ? "text" : "password"} aria-label="Password" aria-invalid={error} value={password}
                    autoComplete={step === "create" ? "new-password" : "current-password"}
                    placeholder={step === "create" ? "Create a password" : "Enter your password"}
                    onChange={(e) => { setPassword(e.target.value); setError(false); }} className={cx(field(error), "pr-12")} />
                  <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}
                    className="absolute top-1/2 right-4 -translate-y-1/2 text-ink-2">{show ? <EyeSlash size={18} /> : <Eye size={18} />}</button>
                </div>
                {step === "create" && (error
                  ? <ErrorText>Password must be 8+ characters and include a letter, a number, and a symbol.</ErrorText>
                  : <p className="mt-2 text-xs text-mute">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>)}
                {step === "password" && error && <ErrorText>Incorrect password. Try again or reset it.</ErrorText>}
                {step === "password" && (
                  <div className="mt-2 text-right">
                    <button type="button" onClick={() => go("forgot")} className="text-sm font-semibold hover:underline">Forgot password?</button>
                  </div>
                )}
              </>
            )}

            {step === "otp" && (
              <>
                <div className="mt-6 flex justify-between gap-2">
                  {code.map((d, i) => (
                    <input key={i} ref={(el) => { boxes.current[i] = el; }} value={d} inputMode="numeric" autoComplete={i ? "off" : "one-time-code"}
                      aria-label={`Digit ${i + 1}`} onChange={(e) => setDigits(i, e.target.value)}
                      onKeyDown={(e) => e.key === "Backspace" && !code[i] && boxes.current[i - 1]?.focus()}
                      className={cx("size-12 min-w-0 rounded-lg border bg-white text-center text-lg font-medium outline-none sm:size-14",
                        error ? "border-danger text-danger" : "border-line focus:border-ink")} />
                  ))}
                </div>
                {error && <ErrorText>That code didn&apos;t match. Try again.</ErrorText>}
                <p className="mt-6 text-center text-xs text-mute">
                  Didn&apos;t get a code?{" "}
                  {seconds > 0 ? <span className="text-ink-2">Resend in 00:{String(seconds).padStart(2, "0")}</span>
                    : <button type="button" onClick={() => setSeconds(30)} className="font-semibold text-ink underline">Resend code</button>}
                </p>
              </>
            )}

            <button className={cx(primary, step === "forgot" || step === "sent" ? "mt-6" : step === "password" ? "mt-4" : "mt-6")}
              disabled={(step === "password" && !password) || (step === "create" && (!password || error)) || (step === "otp" && code.some((c) => !c))}>
              {{ password: "Log In", create: "Create Account", forgot: "Send Reset Link", sent: "Back to Log In", otp: "Verify" }[step as "otp"]}
            </button>
            {step === "sent" && <Resend />}
          </>
        )}
      </form>
    </Backdrop>
  );
}

function Resend() {
  const [done, setDone] = useState(false);
  return (
    <p className="mt-6 text-sm text-mute" aria-live="polite">
      {done ? "Link sent again." : <>Didn&apos;t get it? <button type="button" onClick={() => setDone(true)} className="hover:underline">Resend link</button></>}
    </p>
  );
}

export default function Page() {
  return <Suspense><Login /></Suspense>;
}
