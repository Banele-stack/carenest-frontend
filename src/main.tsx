import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from "react-router";
import "./index.css";
import Apply from "./pages/Apply";
import Find from "./pages/Find";
import Admin from "./pages/Admin";
import InstallPrompt from "./InstallPrompt";

const NAV = [
  { to: "/find", label: "Find care", icon: "M21 21l-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z" },
  { to: "/apply", label: "Apply", icon: "M12 5v14M5 12h14" },
  { to: "/admin", label: "Admin", icon: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" },
];

function Shell({ children }: { children: React.ReactNode }) {
  const top = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-2 text-sm font-medium ${isActive ? "bg-brand text-white" : "text-stone-600 hover:bg-stone-200"}`;
  const bottom = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium ${isActive ? "text-brand" : "text-stone-500"}`;
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <Link to="/find" className="flex items-center gap-2 text-lg font-bold text-brand">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">C</span>
            CareNest
          </Link>
          <div className="hidden gap-1 sm:flex">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} className={top}>{n.label}</NavLink>)}
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-4 pb-28 sm:pt-8 sm:pb-12">{children}</main>
      {/* Phones: app-style tab bar within thumb reach. */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-stone-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} className={bottom}>
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={n.icon} /></svg>
            {n.label}
          </NavLink>
        ))}
      </nav>
      <InstallPrompt />
      <footer className="hidden py-8 text-center text-xs text-stone-400 sm:block">CareNest frontend MVP · demo data is stored in this browser only</footer>
    </>
  );
}

// Only in the built app: a service worker in dev would cache files and fight hot reload.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js"));
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Navigate to="/find" replace />} />
          <Route path="/find" element={<Find />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  </StrictMode>,
);
