import { useState } from 'react';
import { MapPin, Clock, Navigation, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';

function buildGoogleMapsUrl(facility) {
  const query = `${facility.name}, ${facility.villageArea}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function FacilityList({ facilities, copy, prioritize24x7 = false }) {
  const [showAll, setShowAll] = useState(false);

  const sorted = [...facilities].sort((a, b) => {
    if (prioritize24x7 && a.emergency24x7 !== b.emergency24x7) {
      return a.emergency24x7 ? -1 : 1;
    }
    return a.distanceKm - b.distanceKm;
  });

  const primary = sorted[0];
  const others = sorted.slice(1);

  return (
    <section
      aria-label={copy.nearestFacilityTitle}
      className="w-full rounded-2xl border-2 border-emerald-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-emerald-950">
          <MapPin className="h-5 w-5 shrink-0 text-emerald-700" />
          <span>{copy.nearestFacilityTitle}</span>
        </h2>
      </div>

      {primary && (
        <div className="rounded-xl border-2 border-emerald-600 bg-emerald-50/70 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-emerald-800 px-2 py-0.5 text-xs font-bold text-white">
                  {primary.type}
                </span>
                {primary.emergency24x7 && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800">
                    <ShieldCheck className="h-3.5 w-3.5" /> 24x7
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 text-lg font-extrabold text-emerald-950">
                {primary.name}
              </h3>
              <p className="text-sm font-medium text-emerald-800">{primary.villageArea}</p>
            </div>
            <div className="shrink-0 rounded-xl bg-white px-2.5 py-1.5 text-right shadow-xs ring-1 ring-emerald-200">
              <div className="text-base font-black text-emerald-800">
                {primary.distanceKm.toFixed(1)} km
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
            <Clock className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{primary.openHours}</span>
          </div>

          <a
            href={buildGoogleMapsUrl(primary)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3.5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.99]"
          >
            <Navigation className="h-5 w-5" />
            <span>{copy.directions}</span>
          </a>
        </div>
      )}

      {others.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-bold text-emerald-900 transition hover:bg-emerald-100"
          >
            <span>
              {copy.otherFacilities} ({others.length})
            </span>
            {showAll ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showAll && (
            <ul className="mt-2 space-y-2">
              {others.map((fac) => (
                <li
                  key={fac.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-white p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-bold text-emerald-900">
                        {fac.type}
                      </span>
                      <span className="truncate text-sm font-bold text-emerald-950">
                        {fac.name}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-emerald-800">
                      {fac.distanceKm.toFixed(1)} km • {fac.openHours}
                    </p>
                  </div>
                  <a
                    href={buildGoogleMapsUrl(fac)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>{copy.directions}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
