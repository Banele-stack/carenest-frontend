import { useEffect, useState } from "react";
import { type Doc, type Status, resetDemo, setStatus, useApplicants } from "../store";
import { Avatar } from "./Find";

const TABS: { key: Status; label: string }[] = [
  { key: "pending", label: "Waiting for review" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

function DocViewer({ doc, onClose }: { doc: Doc; onClose: () => void }) {
  const isPdf = doc.mime === "application/pdf";
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/80 pt-[env(safe-area-inset-top)] sm:p-4" onClick={onClose}>
      <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 p-3 text-white sm:px-0 sm:pt-0">
        <p className="min-w-0 truncate text-sm font-semibold sm:text-base">{doc.label} · <span className="font-normal opacity-80">{doc.fileName}</span></p>
        <button className="btn-ghost py-1" onClick={onClose}>Close</button>
      </div>
      <div className="mx-auto w-full max-w-4xl flex-1 overflow-auto bg-white sm:rounded-xl" onClick={(e) => e.stopPropagation()}>
        {isPdf ? <iframe title={doc.label} src={doc.dataUrl} className="h-full min-h-[75vh] w-full" /> : <img src={doc.dataUrl} alt={doc.label} className="mx-auto h-auto w-full max-w-2xl" />}
      </div>
    </div>
  );
}

export default function Admin() {
  const all = useApplicants();
  const [tab, setTab] = useState<Status>("pending");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Doc | null>(null);
  const [note, setNote] = useState("");

  const list = all.filter((a) => a.status === tab);
  const selected = all.find((a) => a.id === selectedId) ?? list[0];

  function decide(status: Status) {
    if (!selected) return;
    if (status === "rejected" && !note.trim()) return alertNote();
    setStatus(selected.id, status, note.trim() || undefined);
    setNote("");
    setSelectedId(null);
  }
  const [noteError, setNoteError] = useState(false);
  function alertNote() { setNoteError(true); }

  return (
    <div>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold sm:text-2xl">Applications</h1>
          <p className="mt-0.5 text-xs leading-snug text-amber-700 sm:text-sm">Demo: no login yet. A real version needs admin sign-in before showing documents.</p>
        </div>
        <button className="btn-ghost shrink-0 px-3 text-sm" onClick={() => { resetDemo(); setSelectedId(null); }}>Reset demo</button>
      </div>

      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => { setTab(t.key); setSelectedId(null); }}
            className={`min-h-10 shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ${tab === t.key ? "bg-stone-800 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200"}`}>
            {t.label} ({all.filter((a) => a.status === t.key).length})
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
        <ul className={`card divide-y divide-stone-100 self-start ${selectedId ? "hidden lg:block" : ""}`}>
          {list.map((a) => (
            <li key={a.id}>
              <button onClick={() => { setSelectedId(a.id); setNote(""); setNoteError(false); }}
                className={`flex min-h-16 w-full items-center gap-3 p-4 text-left ${selected?.id === a.id ? "lg:bg-brand-soft/40" : ""} hover:bg-stone-50`}>
                <Avatar a={a} size="h-10 w-10" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{a.fullName}</span>
                  <span className="text-xs text-stone-500">{a.role} · {a.area} · {new Date(a.submittedAt).toLocaleDateString("en-ZA")}</span>
                </span>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="p-6 text-center text-sm text-stone-500">Nothing here.</li>}
        </ul>

        {selected && (
          <section className={`card p-4 sm:p-6 ${selectedId ? "" : "hidden lg:block"}`}>
            <button className="mb-4 flex min-h-10 items-center gap-1 text-sm font-semibold text-brand lg:hidden" onClick={() => setSelectedId(null)}>← All applications</button>
            <div className="flex items-center gap-4">
              <Avatar a={selected} size="h-16 w-16" />
              <div className="min-w-0">
                <p className="text-xl font-bold">{selected.fullName}</p>
                <p className="text-sm text-stone-500 sm:text-base">{selected.role} · {selected.area} · {selected.experienceYears} yrs · R{selected.ratePerHour}/hour</p>
              </div>
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-stone-500">Cellphone</dt><dd className="font-medium">{selected.phone}</dd></div>
              <div><dt className="text-stone-500">Email</dt><dd className="font-medium break-all">{selected.email}</dd></div>
              <div><dt className="text-stone-500">Availability</dt><dd className="font-medium">{selected.availability.join(", ")}</dd></div>
              <div><dt className="text-stone-500">Languages</dt><dd className="font-medium">{selected.languages.join(", ")}</dd></div>
              <div className="sm:col-span-2"><dt className="text-stone-500">About</dt><dd>{selected.bio}</dd></div>
            </dl>

            <p className="mt-6 font-semibold">Documents ({selected.docs.length})</p>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {selected.docs.map((d) => (
                <li key={d.key}>
                  <button onClick={() => setViewing(d)} className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-stone-200 p-3 text-left hover:border-brand active:bg-stone-50">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-stone-100 text-xs font-bold text-stone-500">{d.mime === "application/pdf" ? "PDF" : "IMG"}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{d.label}</span>
                      <span className="block truncate text-xs text-stone-500">{d.fileName}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {selected.reviewNote && <p className="mt-4 rounded-lg bg-stone-100 p-3 text-sm">Review note: {selected.reviewNote}</p>}

            <div className="mt-6 border-t border-stone-100 pt-4">
              <textarea rows={2} className="input" placeholder={tab === "pending" ? "Note to the applicant (required when rejecting)" : "Note (optional)"}
                value={note} onChange={(e) => { setNote(e.target.value); setNoteError(false); }} />
              {noteError && <p className="mt-1 text-sm text-red-600">Add a note explaining why, so the applicant knows what to fix.</p>}
              <div className="mt-3 grid gap-2 sm:flex sm:flex-wrap">
                {selected.status !== "approved" && <button className="btn" onClick={() => decide("approved")}>Approve and list</button>}
                {selected.status !== "rejected" && <button className="btn-ghost text-red-700" onClick={() => decide("rejected")}>{selected.status === "approved" ? "Remove listing" : "Reject"}</button>}
                {selected.status !== "pending" && <button className="btn-ghost" onClick={() => decide("pending")}>Move back to review</button>}
              </div>
            </div>
          </section>
        )}
      </div>

      {viewing && <DocViewer doc={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
