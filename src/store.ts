// Frontend-only MVP: everything lives in this browser's localStorage, so the
// apply, find and admin pages share data without a backend. A real version
// would store applicants in a database and documents in private file storage.
import { useEffect, useState } from "react";

export type Role = "Nanny" | "Caregiver";
export type Status = "pending" | "approved" | "rejected";
export const AREAS = ["Cosmo City", "Randburg", "Soweto", "Sandton", "Midrand", "Roodepoort", "Pretoria", "Other"];
export const AVAILABILITY = ["Full-time", "Part-time", "Live-in", "Once-off / sleep-over"];
export const LANGUAGES = ["English", "isiZulu", "isiXhosa", "Sesotho", "Setswana", "Afrikaans", "Sepedi", "Xitsonga"];
export const DOC_TYPES = [
  { key: "id", label: "ID or passport copy", required: true },
  { key: "police", label: "Police clearance certificate", required: true },
  { key: "references", label: "CV or reference letters", required: true },
  { key: "firstaid", label: "First aid certificate", required: false },
] as const;

export interface Doc {
  key: string;
  label: string;
  fileName: string;
  mime: string;
  dataUrl: string;
}

export interface Applicant {
  id: string;
  fullName: string;
  role: Role;
  area: string;
  phone: string;
  email: string;
  experienceYears: number;
  ratePerHour: number;
  availability: string[];
  languages: string[];
  bio: string;
  photo?: string;
  docs: Doc[];
  status: Status;
  submittedAt: string;
  reviewNote?: string;
}

const KEY = "carenest.applicants.v1";

/** A placeholder "scanned document" for the demo profiles. */
function sampleDoc(key: string, label: string, name: string): Doc {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#fafaf9"/><rect x="30" y="30" width="540" height="740" fill="none" stroke="#a8a29e" stroke-width="2" stroke-dasharray="8 6"/><text x="300" y="360" font-family="Arial" font-size="30" text-anchor="middle" fill="#57534e">${label}</text><text x="300" y="410" font-family="Arial" font-size="22" text-anchor="middle" fill="#78716c">${name}</text><text x="300" y="460" font-family="Arial" font-size="18" text-anchor="middle" fill="#a8a29e">SAMPLE DOCUMENT (demo data)</text></svg>`;
  return { key, label, fileName: `${key}-sample.svg`, mime: "image/svg+xml", dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}` };
}

function seed(): Applicant[] {
  const people: [string, Role, string, number, number, string[], string[], string, Status][] = [
    ["Nomsa Khumalo", "Nanny", "Cosmo City", 8, 65, ["Full-time", "Live-in"], ["English", "isiZulu"], "Loving nanny with 8 years caring for babies and toddlers. Helps with homework, meals and school runs.", "approved"],
    ["Thabo Mokoena", "Caregiver", "Soweto", 5, 80, ["Part-time"], ["English", "Sesotho", "isiZulu"], "Home-based caregiver for elderly clients. Experience with dementia care, medication reminders and mobility support.", "approved"],
    ["Lerato Dube", "Nanny", "Randburg", 3, 55, ["Part-time", "Once-off / sleep-over"], ["English", "Setswana"], "Energetic and patient. Great with school-age children, crafts and outdoor play. First aid trained.", "approved"],
    ["Maria van Wyk", "Caregiver", "Roodepoort", 12, 95, ["Full-time", "Live-in"], ["Afrikaans", "English"], "Former frail-care assistant. Personal care, wound dressing and companionship for the elderly.", "approved"],
    ["Zanele Ngcobo", "Nanny", "Midrand", 2, 50, ["Full-time"], ["English", "isiZulu", "isiXhosa"], "Early childhood development certificate. Calm, organised and great at routines for little ones.", "pending"],
    ["Sipho Mahlangu", "Caregiver", "Pretoria", 4, 75, ["Part-time", "Once-off / sleep-over"], ["English", "Sepedi"], "Caring and reliable. Assists with daily living, outings and doctor's visits.", "pending"],
  ];
  return people.map(([fullName, role, area, experienceYears, ratePerHour, availability, languages, bio, status], i) => ({
    id: `seed-${i + 1}`,
    fullName,
    role,
    area,
    phone: `07${i}1234${String(560 + i)}`,
    email: `${fullName.split(" ")[0].toLowerCase()}@example.com`,
    experienceYears,
    ratePerHour,
    availability,
    languages,
    bio,
    docs: DOC_TYPES.filter((d) => d.required || i % 2 === 0).map((d) => sampleDoc(d.key, d.label, fullName)),
    status,
    submittedAt: new Date(Date.now() - (i + 1) * 86400000 * 2).toISOString(),
  }));
}

export function loadAll(): Applicant[] {
  const raw = localStorage.getItem(KEY);
  if (raw) return JSON.parse(raw) as Applicant[];
  const initial = seed();
  localStorage.setItem(KEY, JSON.stringify(initial));
  return initial;
}

function saveAll(list: Applicant[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("carenest-change"));
}

export function addApplicant(a: Omit<Applicant, "id" | "status" | "submittedAt">): Applicant {
  const full: Applicant = { ...a, id: crypto.randomUUID(), status: "pending", submittedAt: new Date().toISOString() };
  saveAll([full, ...loadAll()]);
  return full;
}

export function setStatus(id: string, status: Status, reviewNote?: string) {
  saveAll(loadAll().map((a) => (a.id === id ? { ...a, status, reviewNote } : a)));
}

export function resetDemo() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("carenest-change"));
}

/** Live list: updates when this tab or another tab (e.g. admin approving) changes the data. */
export function useApplicants(): Applicant[] {
  const [list, setList] = useState<Applicant[]>(loadAll);
  useEffect(() => {
    const refresh = () => setList(loadAll());
    window.addEventListener("carenest-change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("carenest-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return list;
}

export function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

export function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}
