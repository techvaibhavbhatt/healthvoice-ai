import { useState } from 'react';
import { Mic, CheckCircle2, AlertTriangle, Users } from 'lucide-react';
import { DANGER_PATTERNS, evaluateTriage } from '../utils/triage';

export default function AshaQuickFlow({
  lang,
  copy,
  householdsCount,
  onStartVoice,
  onSubmitRapid,
}) {
  const [ageGroup, setAgeGroup] = useState('child'); // infant | child | adult | elder
  const [days, setDays] = useState(1);
  const [selectedDangers, setSelectedDangers] = useState([]);
  const [vomiting, setVomiting] = useState(false);

  const toggleDanger = (key) => {
    setSelectedDangers((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleEvaluate = () => {
    const ageMap = { infant: 0.5, child: 4, adult: 30, elder: 68 };
    const result = evaluateTriage({
      ageYears: ageMap[ageGroup],
      days,
      dangerSigns: selectedDangers,
      vomiting,
      hasBreathingOrFitsOrChestOrUnconscious: selectedDangers.length > 0,
    });
    onSubmitRapid(result, {
      ageGroup,
      days,
      dangerSigns: selectedDangers,
      vomiting,
    });
  };

  const ageLabels = {
    hi: [
      { id: 'infant', label: '< 1 Saal' },
      { id: 'child', label: '1-12 Saal' },
      { id: 'adult', label: 'Bada' },
      { id: 'elder', label: '65+ Buzurg' },
    ],
    en: [
      { id: 'infant', label: '< 1 Yr' },
      { id: 'child', label: '1-12 Yrs' },
      { id: 'adult', label: 'Adult' },
      { id: 'elder', label: '65+ Elder' },
    ],
    bho: [
      { id: 'infant', label: '< 1 Saal' },
      { id: 'child', label: '1-12 Saal' },
      { id: 'adult', label: 'Bada' },
      { id: 'elder', label: '65+ Bujurg' },
    ],
  }[lang];

  return (
    <div className="w-full space-y-3 rounded-2xl border-2 border-emerald-600 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2 border-b border-emerald-100 pb-2.5">
        <div>
          <h2 className="text-base font-extrabold text-emerald-950">{copy.ashaQuickTitle}</h2>
          <p className="text-xs font-semibold text-emerald-700">{copy.ashaOnHint}</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-emerald-100 px-2.5 py-1.5 text-xs font-extrabold text-emerald-900">
          <Users className="h-4 w-4" />
          <span>{householdsCount}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onStartVoice}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-base font-extrabold text-white shadow-xs transition hover:bg-emerald-800 active:scale-[0.99]"
      >
        <Mic className="h-5 w-5" />
        <span>{copy.micLabel}</span>
      </button>

      {/* Age group */}
      <div>
        <div className="mb-1.5 text-xs font-extrabold uppercase text-emerald-900">
          {lang === 'en' ? '1. Age Group' : '1. Mareez ki Umar'}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ageLabels.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setAgeGroup(item.id)}
              className={`rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition ${
                ageGroup === item.id
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-emerald-200 bg-emerald-50/50 text-emerald-950'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Days */}
      <div>
        <div className="mb-1.5 text-xs font-extrabold uppercase text-emerald-900">
          {lang === 'en' ? '2. How many days?' : '2. Kitne din se?'}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { val: 1, text: '1 Din' },
            { val: 2, text: '2 Din' },
            { val: 4, text: '3+ Din' },
          ].map((d) => (
            <button
              key={d.val}
              type="button"
              onClick={() => setDays(d.val)}
              className={`rounded-xl border-2 px-2 py-2.5 text-sm font-bold transition ${
                days === d.val
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-emerald-200 bg-emerald-50/50 text-emerald-950'
              }`}
            >
              {d.text}
            </button>
          ))}
        </div>
      </div>

      {/* Danger signs */}
      <div>
        <div className="mb-1.5 flex items-center gap-1 text-xs font-extrabold uppercase text-red-700">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>{lang === 'en' ? '3. Danger Signs (Red Flags)' : '3. Khatre ke Lakshan'}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {DANGER_PATTERNS.map((d) => {
            const active = selectedDangers.includes(d.key);
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => toggleDanger(d.key)}
                className={`rounded-xl border-2 px-2.5 py-2 text-left text-xs font-bold leading-tight transition ${
                  active
                    ? 'border-red-600 bg-red-600 text-white'
                    : 'border-emerald-200 bg-white text-emerald-950'
                }`}
              >
                {d.label[lang] || d.label.hi}
              </button>
            );
          })}
        </div>
      </div>

      {/* Vomiting toggle */}
      <button
        type="button"
        onClick={() => setVomiting((v) => !v)}
        className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition ${
          vomiting
            ? 'border-amber-600 bg-amber-100 text-amber-950'
            : 'border-emerald-200 bg-emerald-50/40 text-emerald-950'
        }`}
      >
        <span>{lang === 'en' ? 'Repeated vomiting?' : 'Lagatar ulti ho rahi hai?'}</span>
        <span>{vomiting ? 'Haan' : 'Nahi'}</span>
      </button>

      <button
        type="button"
        onClick={handleEvaluate}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3.5 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-900 active:scale-[0.99]"
      >
        <CheckCircle2 className="h-5 w-5" />
        <span>{copy.ashaQuickSubmit}</span>
      </button>
    </div>
  );
}
