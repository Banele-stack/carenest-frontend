import { useState } from "react";
import Select from "../Select";
import { AREAS, AVAILABILITY, DOC_TYPES, LANGUAGES, type Doc, type Role, addApplicant, readFile, useApplicants } from "../store";

// localStorage holds about 5 MB in total, so the demo keeps each upload small.
const MAX_BYTES = 1_500_000;

function Chips({ options, value, onChange }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button type="button" key={o} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={`min-h-10 rounded-full border px-3.5 py-1.5 text-sm ${on ? "border-brand bg-brand-soft text-brand-dark" : "border-stone-300 bg-white"}`}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

function StatusCheck() {
  const all = useApplicants();
  const [email, setEmail] = useState("");
  const found = email ? all.find((a) => a.email.toLowerCase() === email.trim().toLowerCase()) : undefined;
  const label = { pending: "Under review", approved: "Approved, your profile is live", rejected: "Not approved" };
  return (
    <div className="card p-5">
      <p className="font-semibold">Already applied? Check your status</p>
      <input className="input mt-3" type="email" placeholder="The email you applied with" value={email} onChange={(e) => setEmail(e.target.value)} />
      {email && (
        <p className="mt-3 text-sm">
          {found ? <><b>{label[found.status]}</b>{found.reviewNote ? ` · ${found.reviewNote}` : ""}</> : "No application found for this email."}
        </p>
      )}
    </div>
  );
}

export default function Apply() {
  const [role, setRole] = useState<Role>("Nanny");
  const [form, setForm] = useState({ fullName: "", area: AREAS[0], phone: "", email: "", experienceYears: "", ratePerHour: "", bio: "" });
  const [availability, setAvailability] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(["English"]);
  const [photo, setPhoto] = useState<string>();
  const [docs, setDocs] = useState<Record<string, Doc>>({});
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function pickDoc(key: string, label: string, file?: File) {
    if (!file) return;
    if (file.size > MAX_BYTES) return setError(`${file.name} is too big for this demo (max 1.5 MB).`);
    setError("");
    setDocs({ ...docs, [key]: { key, label, fileName: file.name, mime: file.type, dataUrl: await readFile(file) } });
  }

  async function pickPhoto(file?: File) {
    if (!file) return;
    if (file.size > MAX_BYTES) return setError("The photo is too big for this demo (max 1.5 MB).");
    setPhoto(await readFile(file));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const missing = DOC_TYPES.filter((d) => d.required && !docs[d.key]).map((d) => d.label);
    if (availability.length === 0) return setError("Choose at least one availability option.");
    if (missing.length) return setError(`Please upload: ${missing.join(", ")}.`);
    if (!consent) return setError("Please agree to the document check.");
    try {
      addApplicant({
        ...form, role, availability, languages, photo,
        experienceYears: Number(form.experienceYears), ratePerHour: Number(form.ratePerHour),
        docs: Object.values(docs),
      });
      setDone(true);
      window.scrollTo(0, 0);
    } catch {
      setError("This browser's demo storage is full. Use smaller files, or reset the demo on the Admin page.");
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="card p-6 text-center sm:p-8">
          <p className="text-4xl">✓</p>
          <h1 className="mt-2 text-2xl font-bold">Application received</h1>
          <p className="mt-2 text-stone-600">Our team will check your documents. Once you're approved, families can find your profile. Check your status below with your email.</p>
        </div>
        <div className="mt-4"><StatusCheck /></div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={submit} className="card space-y-6 p-4 sm:p-6">
        <div>
          <h1 className="text-[22px] leading-tight font-bold sm:text-2xl">Apply to work with families</h1>
          <p className="mt-1.5 text-[15px] text-stone-600 sm:text-base">Create your profile and upload your documents. Profiles go live after our team checks them.</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(["Nanny", "Caregiver"] as Role[]).map((r) => (
            <button type="button" key={r} onClick={() => setRole(r)}
              className={`rounded-xl border-2 p-3 text-left sm:p-4 ${role === r ? "border-brand bg-brand-soft/40" : "border-stone-200"}`}>
              <p className="font-bold">{r}</p>
              <p className="mt-0.5 text-xs leading-snug text-stone-500 sm:text-sm">{r === "Nanny" ? "Babies, toddlers and children" : "Elderly or frail-care at home"}</p>
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="label">Full name<input required className="input mt-1" value={form.fullName} onChange={set("fullName")} /></label>
          <div className="label">Area<div className="mt-1 font-normal"><Select label="Area" inlineLabel={false} value={form.area} onChange={(v) => setForm({ ...form, area: v })} options={AREAS.map((x) => ({ value: x, label: x }))} /></div></div>
          <label className="label">Cellphone<input required className="input mt-1" inputMode="tel" pattern="0[0-9]{9}" title="10 digits, starting with 0" placeholder="0712345678" value={form.phone} onChange={set("phone")} /></label>
          <label className="label">Email<input required type="email" className="input mt-1" value={form.email} onChange={set("email")} /></label>
          <label className="label">Years of experience<input required type="number" min={0} max={60} className="input mt-1" value={form.experienceYears} onChange={set("experienceYears")} /></label>
          <label className="label">Rate per hour (R)<input required type="number" min={20} max={1000} className="input mt-1" value={form.ratePerHour} onChange={set("ratePerHour")} /></label>
        </div>

        <div><p className="mb-2 text-sm font-medium">Availability</p><Chips options={AVAILABILITY} value={availability} onChange={setAvailability} /></div>
        <div><p className="mb-2 text-sm font-medium">Languages</p><Chips options={LANGUAGES} value={languages} onChange={setLanguages} /></div>
        <label className="label">About you
          <textarea required rows={4} maxLength={500} className="input mt-1" placeholder="Your experience, skills and what families can expect" value={form.bio} onChange={set("bio")} />
        </label>

        <div>
          <p className="label">Profile photo (optional)</p>
          <div className="mt-2 flex items-center gap-3">
            {photo ? <img src={photo} alt="" className="h-14 w-14 rounded-full object-cover" /> : <span className="h-14 w-14 rounded-full bg-stone-200" />}
            <label className="btn-ghost cursor-pointer">{photo ? "Change photo" : "Add photo"}<input type="file" accept="image/*" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0])} /></label>
          </div>
        </div>

        <div>
          <p className="label">Documents</p>
          <p className="text-xs text-stone-500">PDF or photo, up to 1.5 MB each. Only the CareNest team sees these, never families.</p>
          <ul className="mt-3 space-y-2">
            {DOC_TYPES.map((d) => (
              <li key={d.key} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 p-3">
                <span className="min-w-0 text-[15px] leading-snug sm:text-sm">{d.label} {d.required ? <span className="text-red-600">*</span> : <span className="text-stone-400">(optional)</span>}
                  {docs[d.key] && <span className="mt-0.5 block truncate text-xs text-emerald-700">✓ {docs[d.key].fileName}</span>}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <label className="btn-ghost cursor-pointer px-3">
                    {docs[d.key] ? "Replace" : "Upload"}
                    <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => pickDoc(d.key, d.label, e.target.files?.[0])} />
                  </label>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-brand" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          I agree that CareNest may check these documents to verify my identity and background, as described in the privacy policy (POPIA).
        </label>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button className="btn min-h-12 w-full text-base">Submit application</button>
      </form>

      <aside className="space-y-4">
        <div className="card p-5 text-sm">
          <p className="font-semibold">How it works</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-stone-600">
            <li>Fill in your profile and upload documents</li>
            <li>Our team checks your ID, police clearance and references</li>
            <li>Once approved, families can find and contact you</li>
          </ol>
        </div>
        <StatusCheck />
      </aside>
    </div>
  );
}
