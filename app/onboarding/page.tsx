"use client";
import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Image as ImageIcon, Plus, User, Warning } from "@phosphor-icons/react";
import { Backdrop } from "@/components/Landing";
import { cx, useDialog } from "@/components/ui";
import { useStore } from "@/lib/store";

const TAKEN = ["admin", "maya", "creator"];
type PhotoError = "" | "required" | "size" | "type";
const MESSAGES = {
  required: "A profile photo is required",
  size: "This file is too large. Please use a PNG or JPG under 5MB.",
  type: "Unsupported file. Please use a PNG or JPG under 5MB.",
};
const BOX = 376; // crop preview size in the design
const CIRCLE = 280;

function Onboarding() {
  const router = useRouter();
  const q = useSearchParams();
  const view = q.get("view");
  const preset = view && view !== "empty";
  const { update } = useStore();
  const [first, setFirst] = useState(preset ? "Aanya" : "");
  const [last, setLast] = useState(preset ? "Kapoor" : "");
  const [username, setUsername] = useState(preset ? "aanya" : "");
  const [photo, setPhoto] = useState(view === "done" ? "/img/live.png" : "");
  const [source, setSource] = useState(view === "crop" ? "/img/live.png" : "");
  const [failed, setFailed] = useState(view === "failed");
  const [photoError, setPhotoError] = useState<PhotoError>(view === "required" || view === "size" ? view : "");
  const [taken, setTaken] = useState(view === "taken");
  const file = useRef<HTMLInputElement>(null);
  const lastFile = useRef<File | null>(null);

  const read = (f: File) => {
    lastFile.current = f;
    const reader = new FileReader();
    const fail = () => setFailed(true);
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => { setSource(reader.result as string); setFailed(false); };
      img.onerror = fail;
      img.src = reader.result as string;
    };
    reader.onerror = fail;
    reader.readAsDataURL(f);
  };
  const pick = (f?: File) => {
    if (!f) return;
    if (!/^image\/(png|jpe?g)$/.test(f.type)) return setPhotoError("type");
    if (f.size > 5 * 1024 * 1024) return setPhotoError("size");
    setPhotoError("");
    if (!navigator.onLine) { lastFile.current = f; return setFailed(true); }
    read(f);
  };

  const complete = first.trim() && last.trim() && username.trim();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photo) return setPhotoError("required");
    if (TAKEN.includes(username) || taken) return setTaken(true);
    update({ profile: { first, last, username, photo } });
    router.push("/website");
  };
  const blocked = photoError === "required" || photoError === "size";
  const input = "h-14 w-full rounded-lg border border-line bg-white px-[15px] text-base text-ink-2 outline-none placeholder:text-mute-2 focus:border-ink";
  const label = "mb-1 block text-[13px] leading-[18px] font-medium text-mute";

  return (
    <Backdrop fade={0.5} top={222}>
      <form onSubmit={submit} className="w-full max-w-[439px] shrink-0 rounded-2xl border border-line bg-white px-6 pt-[49px] pb-[47px] font-inter shadow-[0_4px_16px_rgb(0_0_0/0.08)] sm:px-10">
        <h1 className="text-center text-[28px] leading-[34px] font-bold text-ink-2">Complete your profile</h1>
        <p className="mt-6 text-center text-sm leading-[17px] text-mute">This is how fans will see you.</p>
        <div className="mt-[24px] text-center">
          <input ref={file} type="file" accept="image/png,image/jpeg" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
          <button type="button" aria-label={photo ? "Replace photo" : "Add profile photo"} onClick={() => file.current?.click()} className="relative mx-auto block size-[90px]">
            {photo ? <img src={photo} alt="Your profile" className="size-full rounded-full object-cover object-top" /> : (
              <>
                <span className={cx("grid size-full place-items-center rounded-full bg-[#d9d9d9] text-[#757575]", blocked && "border-2 border-danger")}><User size={44} weight="bold" /></span>
                <span className="absolute right-0 bottom-0 grid size-[22px] place-items-center rounded-full bg-ink-2 text-white"><Plus size={11} weight="bold" /></span>
              </>
            )}
          </button>
          {photo && <button type="button" onClick={() => file.current?.click()} className="mt-4 text-[13px] font-medium text-mute underline">Replace Photo</button>}
          {photoError && <p role="alert" className="mt-4 flex items-center justify-center gap-1.5 text-xs text-danger"><Warning size={14} className="shrink-0" />{MESSAGES[photoError]}</p>}
        </div>
        <div className={cx("grid grid-cols-2 gap-3", photoError ? "mt-5" : "mt-[24px]")}>
          <label><span className={label}>First Name</span><input className={input} autoComplete="given-name" placeholder="First name" value={first} onChange={(e) => setFirst(e.target.value)} /></label>
          <label><span className={label}>Last Name</span><input className={input} autoComplete="family-name" placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} /></label>
        </div>
        <label className="mt-[24px] block"><span className={label}>Username</span>
          <input className={cx(input, taken && "!border-danger")} autoComplete="username" placeholder="Choose a username" value={username} aria-invalid={taken}
            onChange={(e) => { setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, "")); setTaken(false); }} />
        </label>
        {taken && (
          <div role="alert" className="mt-1.5 text-xs">
            <p className="flex items-center gap-1 text-danger"><Warning size={14} />This username is already taken.</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-mute">
              Try:
              {[`${username}.${(last || "kapoor").toLowerCase()}`, `${username}_${(last || "kapoor")[0].toLowerCase()}`, `its${username}`].map((s) => (
                <button key={s} type="button" onClick={() => { setUsername(s); setTaken(false); }} className="rounded-full bg-warm px-2.5 py-0.5 text-[11px] text-ink-2 hover:bg-line">{s}</button>
              ))}
            </div>
          </div>
        )}
        <p className="mt-6 text-center text-xs leading-4 break-all text-mute">creators.app/{username || "username"}</p>
        <button disabled={!complete} className={cx("mt-[23px] h-12 w-full rounded-lg text-base font-medium text-white disabled:bg-[#e6e6e8] disabled:text-[#a6a6ad]",
          blocked ? "bg-[#8a8a96]" : view === "done" ? "bg-brand hover:brightness-110" : "bg-ink hover:bg-black")}>Continue</button>
      </form>

      {failed && (
        <PhotoModal title="Upload failed" hint="Check your connection and try again." onClose={() => setFailed(false)}
          action="Try Again" onAction={() => (lastFile.current ? navigator.onLine && read(lastFile.current) : (setFailed(false), file.current?.click()))}>
          <div className="mt-5 grid aspect-square place-content-center justify-items-center rounded-xl bg-warm">
            <span className="grid size-14 place-items-center rounded-full bg-white text-ink-2"><Warning size={28} /></span>
            <p className="mt-4 text-sm font-medium text-ink-2">Upload failed</p>
          </div>
        </PhotoModal>
      )}
      {source && !failed && <Cropper src={source} onCancel={() => setSource("")} onSave={(p) => { setPhoto(p); setSource(""); setPhotoError(""); }} />}
    </Backdrop>
  );
}

function PhotoModal({ title, hint, action, onAction, onClose, children }: {
  title: string; hint: string; action: string; onAction: () => void; onClose: () => void; children: React.ReactNode;
}) {
  const ref = useDialog(onClose);
  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-white/10 p-4 pb-20">
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className="anim-pop mx-auto mt-[clamp(0px,calc(100dvh-800px),144px)] mb-auto w-full max-w-[440px] rounded-[20px] bg-white p-8 text-center font-inter shadow-[0_8px_40px_rgb(0_0_0/0.22)] outline-none">
        <h2 className="text-[22px] leading-7 font-bold text-ink-2">{title}</h2>
        <p className="mt-5 text-[13px] leading-4 text-mute">{hint}</p>
        {children}
        <div className="mt-5 grid grid-cols-[1fr_206px] gap-3">
          <button type="button" onClick={onClose} className="h-12 rounded-lg text-sm font-medium text-mute hover:bg-soft">Cancel</button>
          <button type="button" onClick={onAction} className="h-12 rounded-lg bg-ink text-base font-medium text-white hover:bg-black">{action}</button>
        </div>
      </div>
    </div>
  );
}

function Cropper({ src, onCancel, onSave }: { src: string; onCancel: () => void; onSave: (data: string) => void }) {
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ w: 1, h: 1 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  // "cover" size of the image inside the square preview, in percent of the preview
  const cover = Math.max(BOX / size.w, BOX / size.h);
  // smallest zoom that still lets the image fill the crop circle (the design starts the slider near 27%)
  const minZoom = Math.min(1, CIRCLE / (Math.min(size.w, size.h) * cover));
  const z = Math.max(zoom, minZoom);
  const w = size.w * cover * z, hgt = size.h * cover * z;
  const clamp = (v: number, len: number) => Math.max(-(len - CIRCLE) / 2, Math.min((len - CIRCLE) / 2, v));
  const x = clamp(pos.x, w), y = clamp(pos.y, hgt);
  const move = (dx: number, dy: number) => setPos({ x: clamp(x + dx, w), y: clamp(y + dy, hgt) });

  const save = () => {
    const c = document.createElement("canvas");
    c.width = c.height = 320;
    const k = 320 / CIRCLE;
    c.getContext("2d")!.drawImage(img.current!, (CIRCLE / 2 - w / 2 + x) * k, (CIRCLE / 2 - hgt / 2 + y) * k, w * k, hgt * k);
    onSave(c.toDataURL("image/jpeg", 0.9));
  };

  return (
    <PhotoModal title="Crop your photo" hint="For best results, use a PNG or JPG image at least 300 × 300px." onClose={onCancel} action="Save Photo" onAction={save}>
      <div ref={box} tabIndex={0} aria-label="Drag or use arrow keys to position your photo"
        className="relative mt-5 aspect-square cursor-move touch-none overflow-hidden rounded-xl bg-ink select-none"
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const k = BOX / box.current!.clientWidth;
          move((e.clientX - drag.current.x) * k, (e.clientY - drag.current.y) * k);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
        onKeyDown={(e) => {
          const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
          if (d) { e.preventDefault(); move(d[0], d[1]); }
        }}>
        <img ref={(el) => { img.current = el; if (el?.complete && el.naturalWidth && size.w === 1) setSize({ w: el.naturalWidth, h: el.naturalHeight }); }}
          src={src} alt="" draggable={false} onLoad={(e) => setSize({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          className="pointer-events-none absolute max-w-none -translate-x-1/2 -translate-y-1/2"
          style={{ width: `${(w / BOX) * 100}%`, left: `${50 + (x / BOX) * 100}%`, top: `${50 + (y / BOX) * 100}%` }} />
        <div className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[74.5%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_400px_rgb(0_0_0/0.3)]" />
      </div>
      <div className="mt-5 flex items-center gap-3 text-ink-2">
        <ImageIcon size={16} />
        <input type="range" aria-label="Zoom" min={minZoom} max={1.75} step={0.01} value={Math.max(zoom, minZoom)} onChange={(e) => setZoom(+e.target.value)}
          className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-line [&::-moz-range-thumb]:size-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#d9d9d9] [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#d9d9d9]" />
        <ImageIcon size={20} />
      </div>
    </PhotoModal>
  );
}

export default function Page() {
  return <Suspense><Onboarding /></Suspense>;
}
