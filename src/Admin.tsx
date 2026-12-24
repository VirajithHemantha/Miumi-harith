import React, { useEffect, useState } from "react";
import { INVITATION, PREFIXES, type Prefix, buildDisplayName, buildInviteUrl, buildMessage } from "./invitation";

interface HistoryItem {
  id: string;
  displayName: string;
  url: string;
  createdAt: string;
}

const HISTORY_KEY = "generatedInviteLinks";

function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: HistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable — history just won't persist */
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older mobile browsers / non-secure contexts
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

const fieldClass =
  "w-full bg-[#F7FAF6] border border-[#DCE6D6] rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#5F7D5A]/20 focus:border-[#5F7D5A] transition-all";

export default function Admin() {
  const [prefix, setPrefix] = useState<Prefix>("Mr.");
  const [guestName, setGuestName] = useState("");
  const [generated, setGenerated] = useState<{ displayName: string; url: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => setHistory(loadHistory()), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  const liveDisplayName = buildDisplayName(prefix, guestName);
  const message = generated ? buildMessage(generated.displayName, generated.url) : "";

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveDisplayName) return;
    const url = buildInviteUrl(window.location.origin, liveDisplayName);
    setGenerated({ displayName: liveDisplayName, url });

    const item: HistoryItem = {
      id: crypto.randomUUID?.() ?? String(Date.now()),
      displayName: liveDisplayName,
      url,
      createdAt: new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const next = [item, ...history.filter((h) => h.url !== url)].slice(0, 200);
    setHistory(next);
    saveHistory(next);
  };

  const copy = async (text: string, label: string) => {
    setToast((await copyText(text)) ? label : "Copy failed — please copy manually");
  };

  const removeHistory = (id: string) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    saveHistory(next);
  };

  const { brideEn, groomEn } = INVITATION.couple;

  return (
    <div className="h-[100dvh] overflow-y-auto bg-[#FBF1F3] py-10 px-4 font-numeric">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-[#C47A88]">Invitation Link Generator</p>
          <h1 className="mt-1 text-2xl font-bold text-[#3E5539]">
            {brideEn} &amp; {groomEn}
          </h1>
        </header>

        {/* Form */}
        <form
          onSubmit={handleGenerate}
          className="bg-white rounded-2xl shadow-sm border border-[#F2C2CB]/60 p-6 md:p-8 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-600">Select Prefix</label>
              <select value={prefix} onChange={(e) => setPrefix(e.target.value as Prefix)} className={fieldClass}>
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-600">Guest Name</label>
              <input
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className={`${fieldClass} placeholder:text-slate-400`}
                required
              />
            </div>
          </div>

          {liveDisplayName && (
            <div className="rounded-xl bg-[#F7FAF6] border border-[#DCE6D6] px-4 py-3 text-sm text-[#3E5539] space-y-1">
              <p>
                <span className="font-semibold">Greeting:</span> Dear {liveDisplayName} ❤️
              </p>
              <p>
                <span className="font-semibold">On the website:</span> We cordially invite {liveDisplayName} to
                celebrate our special day with us.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="submit"
              className="bg-[#5F7D5A] hover:bg-[#46613F] text-white font-semibold py-3.5 rounded-xl transition-colors shadow-sm active:scale-[0.99]"
            >
              Generate Link
            </button>
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && copy(generated.url, "Link copied!")}
              className="border border-[#5F7D5A] bg-white hover:bg-[#F7FAF6] text-[#46613F] font-semibold py-3.5 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Copy Link Only
            </button>
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && copy(message, "Message copied!")}
              className="bg-[#C47A88] hover:bg-[#A85A68] text-white font-semibold py-3.5 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Copy Full Message
            </button>
          </div>
        </form>

        {/* Result */}
        {generated && (
          <div className="bg-white rounded-2xl shadow-sm border border-[#F2C2CB]/60 p-6 md:p-8 space-y-4">
            <div>
              <p className="text-sm font-semibold text-slate-600 mb-2">Generated Link</p>
              <a
                href={generated.url}
                target="_blank"
                rel="noreferrer"
                className="block break-all rounded-xl bg-[#F7FAF6] border border-[#DCE6D6] px-4 py-3 text-[#46613F] hover:underline text-sm"
              >
                {generated.url}
              </a>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-600 mb-2">Message Preview</p>
              <pre
                className="whitespace-pre-wrap break-words rounded-xl bg-[#F7FAF6] border border-[#DCE6D6] px-4 py-4 text-sm text-slate-800 leading-relaxed"
                style={{ fontFamily: "'Montserrat', sans-serif" }}
              >
                {message}
              </pre>
            </div>
          </div>
        )}

        {/* History */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#F2C2CB]/60 p-6 md:p-8">
          <h2 className="text-lg font-bold text-[#3E5539] mb-4">Recently Generated</h2>
          {history.length === 0 ? (
            <p className="text-center py-6 text-slate-400 text-sm">No links generated yet.</p>
          ) : (
            <ul className="space-y-3">
              {history.map((h) => (
                <li
                  key={h.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-[#DCE6D6] bg-[#F7FAF6]/60"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 truncate">{h.displayName}</p>
                    <p className="text-xs text-slate-500 mt-1">{h.createdAt}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => copy(h.url, "Link copied!")}
                      className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm rounded-lg"
                    >
                      Copy Link
                    </button>
                    <button
                      onClick={() => copy(buildMessage(h.displayName, h.url), "Message copied!")}
                      className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm rounded-lg"
                    >
                      Copy Message
                    </button>
                    <button
                      onClick={() => removeHistory(h.id)}
                      className="px-3 py-2 text-slate-400 hover:text-red-500 hover:bg-red-50 text-sm rounded-lg"
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#3E5539] text-white text-sm px-5 py-2.5 shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
