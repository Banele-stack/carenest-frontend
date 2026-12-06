import { useEffect, useState } from "react";

// Chrome/Android fire this event when the app can be installed; we keep it to
// trigger the real install dialog from our own button.
interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED = "carenest.install-dismissed";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
}

/** "Install CareNest" card: a real install button on Android/Chrome, Share → Add to Home Screen steps on iPhone. */
export default function InstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [hidden, setHidden] = useState(() => isStandalone() || localStorage.getItem(DISMISSED) === "1");
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (hidden || (!event && !isIos)) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISSED, "1");
    setHidden(true);
  };

  return (
    <div className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-lg sm:inset-x-auto sm:right-4 sm:bottom-4 sm:max-w-sm">
      <img src="/icons/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 text-sm">
        <p className="font-semibold">Install CareNest</p>
        <p className="text-xs leading-snug text-stone-500">
          {event ? "Add it to your home screen. It opens like an app." : <>Tap <b>Share</b> then <b>Add to Home Screen</b>.</>}
        </p>
      </div>
      {event && (
        <button className="btn min-h-10 px-3" onClick={async () => { await event.prompt(); const r = await event.userChoice; if (r.outcome === "accepted") setHidden(true); setEvent(null); }}>
          Install
        </button>
      )}
      <button onClick={dismiss} aria-label="Not now" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl text-stone-400 hover:bg-stone-100">×</button>
    </div>
  );
}
