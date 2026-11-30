import { useState } from 'react';
import { PhoneCall, WifiOff, ChevronDown, ChevronUp } from 'lucide-react';

export default function LowInternetBanner({ copy }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full rounded-2xl border border-emerald-300 bg-emerald-50/90 text-emerald-950 shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white">
            <WifiOff className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold uppercase tracking-wide text-emerald-900">
              {copy.lowInternetTitle}
            </div>
            <div className="truncate text-xs font-medium text-emerald-800">
              {copy.lowInternetShort}
            </div>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-emerald-800" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-emerald-800" />
        )}
      </button>

      {open && (
        <div className="border-t border-emerald-200 bg-white px-3.5 py-3 rounded-b-2xl">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-emerald-950">
              {copy.lowInternetCardTitle}
            </h3>
            <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
              {copy.lowInternetBadge}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed font-medium text-emerald-900">
            {copy.lowInternetCardBody}
          </p>
          <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
            <PhoneCall className="h-4 w-4 shrink-0 text-emerald-700" />
            <span className="text-sm font-black tracking-wide text-emerald-950">
              1800-110-108 (Missed Call IVR Demo)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
