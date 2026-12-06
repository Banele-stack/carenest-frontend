import { useMemo, useState } from "react";
import { AREAS, AVAILABILITY, type Applicant, initials, useApplicants } from "../store";

export function Avatar({ a, size = "h-14 w-14" }: { a: Applicant; size?: string }) {
  return a.photo ? (
    <img src={a.photo} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${size} grid shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand-dark`}>{initials(a.fullName)}</span>
  );
}

export default function Find() {
  const all = useApplicants();
  const [role, setRole] = useState("All");
  const [area, setArea] = useState("All");
  const [avail, setAvail] = useState("All");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Applicant | null>(null);

  const list = useMemo(
    () =>
      all.filter(
        (a) =>
          a.status === "approved" &&
          (role === "All" || a.role === role) &&
          (area === "All" || a.area === area) &&
          (avail === "All" || a.availability.includes(avail)) &&
          (q === "" || `${a.fullName} ${a.bio} ${a.languages.join(" ")}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [all, role, area, avail, q],
  );

  return (
    <div>
      <section className="rounded-3xl bg-gradient-to-br from-brand to-brand-dark px-5 py-7 text-white sm:px-10 sm:py-10">
        <h1 className="text-[26px] leading-tight font-extrabold sm:text-4xl">Find a trusted nanny or caregiver</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-brand-soft sm:text-base">
          Every profile is checked by our team: ID, police clearance and references are reviewed before anyone is listed.
        </p>
      </section>

      <div className="mt-4 space-y-2 sm:card sm:mt-6 sm:grid sm:grid-cols-4 sm:gap-3 sm:space-y-0 sm:p-4">
        <input className="input" type="search" placeholder="Search name, skill or language" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Type of care">
          <option value="All">Nannies and caregivers</option>
          <option value="Nanny">Nannies</option>
          <option value="Caregiver">Caregivers (elderly care)</option>
        </select>
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <select className="input" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Area">
            <option value="All">All areas</option>
            {AREAS.map((x) => <option key={x}>{x}</option>)}
          </select>
          <select className="input" value={avail} onChange={(e) => setAvail(e.target.value)} aria-label="Availability">
            <option value="All">Any availability</option>
            {AVAILABILITY.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
      </div>

      <p className="mt-5 text-sm text-stone-500">{list.length} verified {list.length === 1 ? "profile" : "profiles"}</p>
      <ul className="mt-2 grid gap-3 sm:mt-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {list.map((a) => (
          <li key={a.id}>
            <button onClick={() => setOpen(a)} className="card flex h-full w-full flex-col p-4 text-left transition active:scale-[0.99] sm:p-5 sm:hover:border-brand">
              <span className="flex w-full items-center gap-3">
                <Avatar a={a} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[17px] font-bold">{a.fullName}</span>
                  <span className="block text-sm text-stone-500">{a.role} · {a.area}</span>
                </span>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">✓ Verified</span>
              </span>
              <span className="mt-3 line-clamp-2 text-[15px] leading-snug text-stone-600 sm:line-clamp-3 sm:text-sm">{a.bio}</span>
              <span className="mt-3 flex flex-wrap gap-1.5">
                {a.availability.map((x) => <span key={x} className="rounded-full bg-stone-100 px-2.5 py-1 text-xs">{x}</span>)}
              </span>
              <span className="mt-auto flex w-full items-center justify-between pt-4">
                <span className="text-sm text-stone-500">
                  <span className="text-lg font-bold text-stone-800">R{a.ratePerHour}</span>/hour · {a.experienceYears} yrs
                </span>
                <span className="text-sm font-semibold text-brand">View profile →</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="card mt-3 p-8 text-center text-stone-500">No verified profiles match these filters yet.</p>}

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={open.fullName} onClick={(e) => e.stopPropagation()}>
            <span className="mx-auto mb-4 block h-1.5 w-10 rounded-full bg-stone-300 sm:hidden" aria-hidden="true" />
            <div className="flex items-center gap-4">
              <Avatar a={open} size="h-16 w-16 sm:h-20 sm:w-20" />
              <div className="min-w-0">
                <p className="text-xl font-bold">{open.fullName}</p>
                <p className="text-sm text-stone-500 sm:text-base">{open.role} · {open.area} · {open.experienceYears} years</p>
              </div>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-stone-700">{open.bio}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-stone-500">Rate</dt><dd className="font-semibold">R{open.ratePerHour} per hour</dd></div>
              <div><dt className="text-stone-500">Languages</dt><dd className="font-semibold">{open.languages.join(", ")}</dd></div>
              <div className="col-span-2"><dt className="text-stone-500">Availability</dt><dd className="font-semibold">{open.availability.join(", ")}</dd></div>
              <div className="col-span-2"><dt className="text-stone-500">Checked by CareNest</dt><dd className="font-semibold">{open.docs.map((d) => d.label).join(" · ")}</dd></div>
            </dl>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <a className="btn flex-1" href={`https://wa.me/27${open.phone.replace(/^0/, "")}?text=${encodeURIComponent(`Hi ${open.fullName.split(" ")[0]}, I found you on CareNest.`)}`} target="_blank" rel="noreferrer">
                WhatsApp {open.fullName.split(" ")[0]}
              </a>
              <button className="btn-ghost" onClick={() => setOpen(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
