import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  PhoneCall,
  Play,
  Square,
  RotateCcw,
  Volume2,
  HeartPulse,
  AlertOctagon,
  Clock,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import facilitiesData from './data/facilities.json';
import { COPY, FOOTER_DISCLAIMER, LANGUAGES } from './data/copy';
import {
  DANGER_PATTERNS,
  detectDangerSigns,
  detectVomiting,
  evaluateTriage,
  isAffirmative,
  isExplicitNo,
  isGreetingOnly,
  parseAgeInYears,
  parseDaysCount,
} from './utils/triage';
import {
  isSpeechRecognitionSupported,
  speakText,
  startListening,
  stopSpeaking,
} from './utils/speech';
import SwasthyaCompanion3D from './components/SwasthyaCompanion3D';
import FacilityList from './components/FacilityList';
import LowInternetBanner from './components/LowInternetBanner';
import AshaQuickFlow from './components/AshaQuickFlow';

const QUESTION_KEYS = ['age', 'days', 'danger', 'bleedingOrVomiting'];

const INITIAL_ANSWERS = {
  initialConcern: '',
  ageYears: null,
  days: null,
  dangerSigns: [],
  hasBreathingOrFitsOrChestOrUnconscious: false,
  hasHighFeverOrVomitingOrBleeding: false,
  vomiting: false,
  uncertain: false,
};

export default function App() {
  const [lang, setLang] = useState('hi');
  const [ashaMode, setAshaMode] = useState(false);
  const [householdsCount, setHouseholdsCount] = useState(0);

  const [stage, setStage] = useState('idle'); // 'idle' | 'question' | 'result'
  const [voiceStatus, setVoiceStatus] = useState('idle'); // 'idle' | 'listening' | 'speaking' | 'thinking' | 'result'
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState(INITIAL_ANSWERS);
  const [triageResult, setTriageResult] = useState(null);

  const [liveTranscript, setLiveTranscript] = useState('');
  const [lastHeard, setLastHeard] = useState('');
  const [assistantGreetingReply, setAssistantGreetingReply] = useState('');
  const [speechNotice, setSpeechNotice] = useState('');
  const [isDemoRunning, setIsDemoRunning] = useState(false);

  const recognitionRef = useRef(null);
  const demoRunIdRef = useRef(0);
  const answersRef = useRef(INITIAL_ANSWERS);
  const stageRef = useRef('idle');
  const qIndexRef = useRef(0);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    qIndexRef.current = questionIndex;
  }, [questionIndex]);

  const copy = COPY[lang];
  const langConfig = LANGUAGES.find((l) => l.id === lang) || LANGUAGES[0];
  const speechSupported = isSpeechRecognitionSupported();

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
  }, []);

  const cancelAllAudio = useCallback(() => {
    demoRunIdRef.current += 1;
    setIsDemoRunning(false);
    stopRecognition();
    stopSpeaking();
  }, [stopRecognition]);

  useEffect(() => {
    return () => {
      cancelAllAudio();
    };
  }, [cancelAllAudio]);

  const finishTriage = useCallback(
    async (finalAnswers, activeLang = lang, fromAsha = ashaMode) => {
      stopRecognition();
      setVoiceStatus('thinking');
      const evaluation = evaluateTriage(finalAnswers);
      setTriageResult(evaluation);
      setStage('result');
      setVoiceStatus('result');
      if (fromAsha) {
        setHouseholdsCount((c) => c + 1);
      }
      const resCopy = COPY[activeLang].results[evaluation.level];
      const spkLang = (LANGUAGES.find((l) => l.id === activeLang) || LANGUAGES[0]).speechLang;
      await speakText(resCopy.messageSpoken, spkLang);
    },
    [ashaMode, lang, stopRecognition]
  );

  const listenForCurrentStep = useCallback(
    (activeLang = lang) => {
      stopRecognition();
      setSpeechNotice('');
      setLiveTranscript('');
      const spkLang = (LANGUAGES.find((l) => l.id === activeLang) || LANGUAGES[0]).speechLang;

      if (!isSpeechRecognitionSupported()) {
        setVoiceStatus('idle');
        setSpeechNotice(COPY[activeLang].voiceNotSupported);
        return;
      }

      setVoiceStatus('listening');
      let captured = '';

      const rec = startListening({
        langCode: spkLang,
        onResult: (text, isFinal) => {
          captured = text;
          setLiveTranscript(text);
          if (isFinal && text.trim()) {
            stopRecognition();
            handleUserResponseRef.current(text.trim());
          }
        },
        onError: (err) => {
          recognitionRef.current = null;
          setVoiceStatus('idle');
          if (err === 'not-allowed' || err === 'service-not-allowed') {
            setSpeechNotice(COPY[activeLang].micDeniedHint);
          } else if (err === 'unsupported') {
            setSpeechNotice(COPY[activeLang].voiceNotSupported);
          } else if (err !== 'aborted') {
            setSpeechNotice(COPY[activeLang].didNotHear);
          }
        },
        onEnd: (finalText) => {
          recognitionRef.current = null;
          const resolved = (finalText || captured).trim();
          if (resolved) {
            handleUserResponseRef.current(resolved);
          } else {
            setVoiceStatus('idle');
            setSpeechNotice(COPY[activeLang].didNotHear);
          }
        },
      });

      recognitionRef.current = rec;
    },
    [lang, stopRecognition]
  );

  const askQuestionAt = useCallback(
    async (idx, activeLang = lang) => {
      const qKey = QUESTION_KEYS[idx];
      const qCopy = COPY[activeLang].questions[qKey];
      const spkLang = (LANGUAGES.find((l) => l.id === activeLang) || LANGUAGES[0]).speechLang;

      setStage('question');
      setQuestionIndex(idx);
      setLiveTranscript('');
      setSpeechNotice('');
      setVoiceStatus('speaking');

      await speakText(qCopy.spoken, spkLang);
      // After speaking the question, listen automatically if still on this question
      if (stageRef.current === 'question' && qIndexRef.current === idx) {
        listenForCurrentStep(activeLang);
      }
    },
    [lang, listenForCurrentStep]
  );

  const handleUserResponse = useCallback(
    async (spokenText) => {
      const cleanText = spokenText.trim();
      if (!cleanText) return;

      stopRecognition();
      stopSpeaking();
      setLastHeard(cleanText);
      setLiveTranscript('');
      setSpeechNotice('');

      const curStage = stageRef.current;
      const curAnswers = { ...answersRef.current };
      const immediateDangers = detectDangerSigns(cleanText);

      // Step 0: Initial greeting or health concern
      if (curStage === 'idle') {
        if (isGreetingOnly(cleanText)) {
          const activeCopy = COPY[lang];
          const spkLang = (LANGUAGES.find((l) => l.id === lang) || LANGUAGES[0]).speechLang;
          setAssistantGreetingReply(activeCopy.greetingReplyDisplay);
          setVoiceStatus('speaking');
          await speakText(activeCopy.greetingReplySpoken, spkLang);
          if (stageRef.current === 'idle') {
            listenForCurrentStep(lang);
          }
          return;
        }

        setAssistantGreetingReply('');
        const updated = {
          ...curAnswers,
          initialConcern: cleanText,
          dangerSigns: immediateDangers,
        };
        setAnswers(updated);
        answersRef.current = updated;

        // If severe danger sign already mentioned in initial statement, escalate immediately
        if (immediateDangers.length > 0) {
          await finishTriage(updated);
          return;
        }
        await askQuestionAt(0);
        return;
      }

      // Follow-up questions
      if (curStage === 'question') {
        const idx = qIndexRef.current;
        const qKey = QUESTION_KEYS[idx];
        const mergedDangers = Array.from(
          new Set([...curAnswers.dangerSigns, ...immediateDangers])
        );
        let updated = { ...curAnswers, dangerSigns: mergedDangers };

        if (qKey === 'age') {
          const parsedAge = parseAgeInYears(cleanText);
          updated.ageYears = parsedAge;
          if (parsedAge === null) updated.uncertain = true;
        } else if (qKey === 'days') {
          const parsedDays = parseDaysCount(cleanText);
          updated.days = parsedDays;
          if (parsedDays === null) updated.uncertain = true;
        } else if (qKey === 'danger') {
          const yesDanger = isAffirmative(cleanText) || immediateDangers.length > 0;
          updated.hasBreathingOrFitsOrChestOrUnconscious = yesDanger;
          if (yesDanger) {
            await finishTriage(updated);
            return;
          }
        } else if (qKey === 'bleedingOrVomiting') {
          const norm = cleanText.toLowerCase();
          const hasBleeding =
            immediateDangers.includes('heavy_bleeding') ||
            /(khoon|bleed|blood|rakt|खून)/i.test(norm);
          const hasVomiting = detectVomiting(cleanText);

          if (hasBleeding) {
            updated.dangerSigns = Array.from(
              new Set([...updated.dangerSigns, 'heavy_bleeding'])
            );
            updated.hasHighFeverOrVomitingOrBleeding = true;
          } else if (hasVomiting) {
            updated.vomiting = true;
          } else if (!isExplicitNo(cleanText)) {
            // Ambiguous affirmative on bleeding/vomiting check -> push safely toward care
            updated.hasHighFeverOrVomitingOrBleeding = true;
          }
        }

        setAnswers(updated);
        answersRef.current = updated;

        // If danger sign detected at any question, go straight to urgent result
        if (updated.dangerSigns.length > 0) {
          await finishTriage(updated);
          return;
        }

        if (idx + 1 < QUESTION_KEYS.length) {
          await askQuestionAt(idx + 1);
        } else {
          await finishTriage(updated);
        }
      }
    },
    [askQuestionAt, finishTriage, lang, listenForCurrentStep, stopRecognition]
  );

  const handleUserResponseRef = useRef(handleUserResponse);
  useEffect(() => {
    handleUserResponseRef.current = handleUserResponse;
  }, [handleUserResponse]);

  const handleReset = useCallback(() => {
    cancelAllAudio();
    setStage('idle');
    setVoiceStatus('idle');
    setQuestionIndex(0);
    setAnswers(INITIAL_ANSWERS);
    answersRef.current = INITIAL_ANSWERS;
    setTriageResult(null);
    setLiveTranscript('');
    setLastHeard('');
    setAssistantGreetingReply('');
    setSpeechNotice('');
  }, [cancelAllAudio]);

  const handleMicButtonClick = () => {
    if (isDemoRunning) return;
    if (voiceStatus === 'listening') {
      stopRecognition();
      setVoiceStatus('idle');
      return;
    }
    if (voiceStatus === 'speaking') {
      stopSpeaking();
    }
    listenForCurrentStep(lang);
  };

  const handleLanguageChange = (newLang) => {
    cancelAllAudio();
    setLang(newLang);
    setSpeechNotice('');
  };

  // Automated 25-30s Demo of Sunita's example for judges
  const runDemoFlow = async () => {
    if (isDemoRunning) {
      handleReset();
      return;
    }

    handleReset();
    const runId = demoRunIdRef.current + 1;
    demoRunIdRef.current = runId;
    setIsDemoRunning(true);
    setLang('hi');

    const isAborted = () => demoRunIdRef.current !== runId;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    // 1. Sunita speaks her problem
    setStage('idle');
    setVoiceStatus('listening');
    setLiveTranscript('Bachche ko bukhar hai...');
    await wait(1600);
    if (isAborted()) return;

    const demoInitial = 'Bachche ko bukhar hai';
    setLastHeard(demoInitial);
    setLiveTranscript('');
    const initAnswers = { ...INITIAL_ANSWERS, initialConcern: demoInitial };
    setAnswers(initAnswers);
    answersRef.current = initAnswers;

    // 2. Question 1: Age
    setStage('question');
    setQuestionIndex(0);
    setVoiceStatus('speaking');
    await speakText(COPY.hi.questions.age.spoken, 'hi-IN');
    if (isAborted()) return;

    setVoiceStatus('listening');
    setLiveTranscript('3 saal ka hai');
    await wait(1500);
    if (isAborted()) return;
    setLastHeard('3 saal ka hai');
    setLiveTranscript('');

    // 3. Question 2: Days
    setQuestionIndex(1);
    setVoiceStatus('speaking');
    await speakText(COPY.hi.questions.days.spoken, 'hi-IN');
    if (isAborted()) return;

    setVoiceStatus('listening');
    setLiveTranscript('Kal raat se, 1 din');
    await wait(1500);
    if (isAborted()) return;
    setLastHeard('Kal raat se, 1 din');
    setLiveTranscript('');

    // 4. Question 3: Red-flag check
    setQuestionIndex(2);
    setVoiceStatus('speaking');
    await speakText(COPY.hi.questions.danger.spoken, 'hi-IN');
    if (isAborted()) return;

    setVoiceStatus('listening');
    const dangerReply = 'Haan, bahut tez bukhar hai aur saans lene me dikkat ho rahi hai';
    setLiveTranscript(dangerReply);
    await wait(2000);
    if (isAborted()) return;
    setLastHeard(dangerReply);
    setLiveTranscript('');

    const finalAnswers = {
      ...initAnswers,
      ageYears: 3,
      days: 1,
      dangerSigns: detectDangerSigns(dangerReply),
      hasBreathingOrFitsOrChestOrUnconscious: true,
    };
    setAnswers(finalAnswers);
    answersRef.current = finalAnswers;

    await finishTriage(finalAnswers, 'hi', false);
    if (!isAborted()) {
      setIsDemoRunning(false);
    }
  };

  const handleAshaRapidSubmit = async (result) => {
    stopRecognition();
    setTriageResult(result);
    setStage('result');
    setVoiceStatus('result');
    setHouseholdsCount((c) => c + 1);
    const resCopy = copy.results[result.level];
    await speakText(resCopy.messageSpoken, langConfig.speechLang);
  };

  const currentQuestionKey = QUESTION_KEYS[questionIndex];
  const currentQuestion = copy.questions[currentQuestionKey];

  const dangerLabels =
    triageResult?.dangerSigns?.map((key) => {
      const found = DANGER_PATTERNS.find((d) => d.key === key);
      return found ? found.label[lang] || found.label.hi : key;
    }) || [];

  const resultCopy = triageResult ? copy.results[triageResult.level] : null;

  return (
    <div className="min-h-screen bg-[#E9F5EE] flex justify-center">
      {/* Mobile-first 360px+ app shell */}
      <div className="flex min-h-screen w-full max-w-[430px] flex-col bg-[#F6FBF8] shadow-xl ring-1 ring-emerald-200/80">
        {/* Top Bar: Brand + Demo + ASHA Mode */}
        <header className="sticky top-0 z-20 border-b border-emerald-200 bg-white/95 px-3.5 py-2.5 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-base font-black tracking-tight text-emerald-950">
                  HealthVoice AI
                </h1>
                {ashaMode && (
                  <p className="text-[11px] font-bold text-emerald-700">
                    {copy.householdsChecked}: {householdsCount}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={runDemoFlow}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-extrabold transition ${
                  isDemoRunning
                    ? 'bg-red-600 text-white'
                    : 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                }`}
                aria-label={isDemoRunning ? copy.stopDemo : copy.demoBtn}
              >
                {isDemoRunning ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    <span>{copy.stopDemo}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    <span>{copy.demoBtn}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  handleReset();
                  setAshaMode((prev) => !prev);
                }}
                aria-pressed={ashaMode}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-extrabold transition ${
                  ashaMode
                    ? 'border-emerald-800 bg-emerald-800 text-white'
                    : 'border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-50'
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>{copy.ashaMode}</span>
              </button>
            </div>
          </div>

          {/* Language Toggle: Hindi (default), English, Bhojpuri */}
          <div
            role="group"
            aria-label="Language selection"
            className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl bg-emerald-100/80 p-1"
          >
            {LANGUAGES.map((item) => {
              const active = lang === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLanguageChange(item.id)}
                  className={`rounded-lg py-2 text-xs font-extrabold transition ${
                    active
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-emerald-950 hover:bg-white/60'
                  }`}
                >
                  {item.short}
                </button>
              );
            })}
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex flex-1 flex-col items-center justify-between gap-4 px-4 py-4">
          {/* Demo Running Indicator */}
          {isDemoRunning && (
            <div className="w-full rounded-xl border border-emerald-400 bg-emerald-100 px-3 py-2 text-center text-xs font-extrabold text-emerald-950">
              {copy.demoPlaying} (Sunita Example)
            </div>
          )}

          {/* 3D Interactive Voice Companion */}
          <SwasthyaCompanion3D
            mode={voiceStatus}
            triageLevel={triageResult?.level || null}
            compact={stage === 'result' || ashaMode}
            onTap={stage === 'result' ? undefined : handleMicButtonClick}
          />

          {/* STAGE: ASHA MODE RAPID CHECK (when idle in ASHA mode) */}
          {stage === 'idle' && ashaMode && (
            <AshaQuickFlow
              lang={lang}
              copy={copy}
              householdsCount={householdsCount}
              onStartVoice={() => listenForCurrentStep(lang)}
              onSubmitRapid={handleAshaRapidSubmit}
            />
          )}

          {/* STAGE: CORE VOICE HOME SCREEN */}
          {stage === 'idle' && !ashaMode && (
            <section className="flex w-full flex-1 flex-col items-center justify-center gap-5 py-2">
              <p className="text-center text-base font-bold text-emerald-900">
                {copy.subtitle}
              </p>

              {/* Huge Central Microphone Button */}
              <div className="relative flex items-center justify-center">
                {voiceStatus === 'listening' && (
                  <>
                    <span className="animate-mic-ring absolute h-48 w-48 rounded-full bg-emerald-400/50" />
                    <span className="animate-mic-ring-delay absolute h-48 w-48 rounded-full bg-emerald-300/40" />
                  </>
                )}

                <button
                  type="button"
                  onClick={handleMicButtonClick}
                  className={`relative z-10 flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 shadow-xl transition active:scale-95 ${
                    voiceStatus === 'listening'
                      ? 'border-white bg-emerald-600 text-white ring-8 ring-emerald-200'
                      : 'border-emerald-100 bg-emerald-700 text-white hover:bg-emerald-800 ring-8 ring-emerald-100'
                  }`}
                  aria-label={copy.micLabel}
                >
                  {voiceStatus === 'listening' ? (
                    <MicOff className="h-16 w-16 stroke-[2.2]" />
                  ) : (
                    <Mic className="h-16 w-16 stroke-[2.2]" />
                  )}
                </button>
              </div>

              {/* Big Hindi / Localized Label */}
              <div className="text-center">
                <p className="text-2xl font-black leading-snug text-emerald-950">
                  {voiceStatus === 'listening'
                    ? copy.listeningLabel
                    : voiceStatus === 'speaking'
                      ? copy.speakingLabel
                      : copy.micLabel}
                </p>
                {voiceStatus === 'listening' && (
                  <p className="mt-1 text-xs font-bold text-emerald-700">{copy.tapToStop}</p>
                )}
              </div>

              {/* Greeting Reply Bubble (when user says Hello / Namaste) */}
              {assistantGreetingReply && (
                <div className="w-full rounded-2xl border-2 border-emerald-600 bg-emerald-50 px-4 py-3 text-center shadow-xs">
                  <span className="text-xs font-extrabold uppercase text-emerald-700">
                    {copy.assistantSaid}:
                  </span>
                  <p className="mt-0.5 text-lg font-black text-emerald-950">
                    {assistantGreetingReply}
                  </p>
                </div>
              )}

              {/* Live Speech Transcript Bubble */}
              {(liveTranscript || lastHeard) && (
                <div className="w-full rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3 text-center shadow-xs">
                  <span className="text-xs font-bold uppercase text-emerald-700">
                    {copy.youSaid}:
                  </span>
                  <p className="mt-0.5 text-lg font-extrabold text-emerald-950">
                    “{liveTranscript || lastHeard}”
                  </p>
                </div>
              )}

              {/* Graceful fallback if browser lacks Web Speech or mic denied */}
              {(speechNotice || !speechSupported) && (
                <div className="w-full space-y-2 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-center">
                  <p className="text-xs font-bold text-amber-950">
                    {speechNotice || copy.voiceNotSupported}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleUserResponse('bachche ko bukhar hai')}
                    className="w-full rounded-xl bg-emerald-700 px-3 py-2.5 text-sm font-extrabold text-white"
                  >
                    “Bachche ko bukhar hai”
                  </button>
                </div>
              )}
            </section>
          )}

          {/* STAGE: VOICE FOLLOW-UP QUESTIONS (1 to 4) */}
          {stage === 'question' && (
            <section className="flex w-full flex-col items-center gap-4">
              {/* Progress indicator */}
              <div className="flex w-full items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                  {copy.stepOf} {questionIndex + 1} / {QUESTION_KEYS.length}
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{copy.startOver}</span>
                </button>
              </div>

              {/* Last heard user reply */}
              {lastHeard && (
                <div className="w-full rounded-xl bg-emerald-100/70 px-3.5 py-2 text-sm font-bold text-emerald-900">
                  <span className="text-xs uppercase opacity-75">{copy.youSaid}: </span>“
                  {lastHeard}”
                </div>
              )}

              {/* Large Question Card */}
              <div className="w-full rounded-2xl border-2 border-emerald-600 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
                    {copy.assistantSaid}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentQuestion.spoken, langConfig.speechLang)
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{copy.repeatVoice}</span>
                  </button>
                </div>

                <h2 className="mt-2 text-2xl font-black leading-snug text-emerald-950">
                  {currentQuestion.display}
                </h2>
                <p className="mt-1.5 text-sm font-semibold text-emerald-700">
                  {currentQuestion.hint}
                </p>
              </div>

              {/* Big Mic Trigger for Answering */}
              <button
                type="button"
                onClick={handleMicButtonClick}
                className={`flex w-full items-center justify-center gap-3 rounded-2xl border-2 py-4 text-lg font-black text-white shadow-md transition active:scale-[0.98] ${
                  voiceStatus === 'listening'
                    ? 'border-emerald-900 bg-emerald-600 animate-pulse'
                    : 'border-emerald-800 bg-emerald-700 hover:bg-emerald-800'
                }`}
              >
                <Mic className="h-7 w-7" />
                <span>
                  {voiceStatus === 'listening'
                    ? copy.listeningLabel
                    : voiceStatus === 'speaking'
                      ? copy.speakingLabel
                      : copy.micLabel}
                </span>
              </button>

              {liveTranscript && (
                <div className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-center text-base font-extrabold text-emerald-950">
                  “{liveTranscript}”
                </div>
              )}

              {speechNotice && (
                <p className="text-center text-xs font-bold text-amber-800">{speechNotice}</p>
              )}

              {/* Accessible big tap options (helpful in noisy homes / if mic blocked) */}
              <div className="grid w-full grid-cols-1 gap-2">
                {currentQuestion.quickOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleUserResponse(opt.value)}
                    className="w-full rounded-xl border-2 border-emerald-300 bg-white px-4 py-3 text-base font-extrabold text-emerald-950 shadow-xs transition hover:bg-emerald-50 active:scale-[0.99]"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* STAGE: TRIAGE RESULT + NEAREST PHC/CHC */}
          {stage === 'result' && triageResult && resultCopy && (
            <section className="flex w-full flex-col gap-4">
              {/* Result Banner (RED / YELLOW / GREEN) */}
              <div
                className={`w-full rounded-3xl border-4 p-5 shadow-md ${
                  triageResult.level === 'RED'
                    ? 'border-red-700 bg-red-600 text-white'
                    : triageResult.level === 'YELLOW'
                      ? 'border-amber-600 bg-amber-400 text-amber-950'
                      : 'border-emerald-700 bg-emerald-700 text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-3 py-1 text-xs font-black uppercase tracking-wider">
                    {triageResult.level === 'RED' && <AlertOctagon className="h-4 w-4" />}
                    {triageResult.level === 'YELLOW' && <Clock className="h-4 w-4" />}
                    {triageResult.level === 'GREEN' && <CheckCircle2 className="h-4 w-4" />}
                    <span>{triageResult.level}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      speakText(resultCopy.messageSpoken, langConfig.speechLang)
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-white/25 px-3 py-1 text-xs font-extrabold backdrop-blur-xs"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{copy.repeatVoice}</span>
                  </button>
                </div>

                <h2 className="mt-3 text-3xl font-black leading-tight">
                  {resultCopy.headline}
                </h2>

                <p className="mt-2 text-lg font-bold leading-snug opacity-95">
                  {resultCopy.messageDisplay}
                </p>

                {/* Detected danger signs for RED */}
                {triageResult.level === 'RED' && dangerLabels.length > 0 && (
                  <div className="mt-3 rounded-2xl bg-red-800/60 p-3">
                    <div className="text-xs font-extrabold uppercase tracking-wide text-red-100">
                      {copy.dangerDetectedLabel}
                    </div>
                    <ul className="mt-1 space-y-1 text-sm font-bold text-white">
                      {dangerLabels.map((lbl) => (
                        <li key={lbl}>• {lbl}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Huge Call 108 Button for RED */}
                {triageResult.level === 'RED' && (
                  <a
                    href="tel:108"
                    className="mt-4 flex w-full flex-col items-center justify-center rounded-2xl bg-white px-4 py-4 text-center text-red-700 shadow-lg transition hover:bg-red-50 active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-2 text-2xl font-black">
                      <PhoneCall className="h-7 w-7 fill-red-700 text-red-700" />
                      <span>{copy.call108}</span>
                    </div>
                    <span className="mt-0.5 text-xs font-extrabold text-red-600">
                      {copy.call108Sub}
                    </span>
                  </a>
                )}

                {/* Safe home care tips for GREEN */}
                {triageResult.level === 'GREEN' && resultCopy.tips && (
                  <div className="mt-4 rounded-2xl bg-white p-3.5 text-emerald-950">
                    <h3 className="text-sm font-black text-emerald-900">
                      {copy.safeCareTitle}
                    </h3>
                    <ul className="mt-2 space-y-2 text-sm font-bold leading-snug">
                      {resultCopy.tips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-black text-white">
                            {idx + 1}
                          </span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Nearest PHC / CHC Dataset Card */}
              <FacilityList
                facilities={facilitiesData}
                copy={copy}
                prioritize24x7={false}
              />

              {/* Next Patient / Start Over */}
              <button
                type="button"
                onClick={handleReset}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-emerald-700 bg-white px-4 py-4 text-lg font-black text-emerald-900 shadow-xs transition hover:bg-emerald-50 active:scale-[0.99]"
              >
                <RotateCcw className="h-5 w-5" />
                <span>{ashaMode ? copy.nextHousehold : copy.startOver}</span>
              </button>
            </section>
          )}

          {/* Low Internet Mode Banner (IVR Missed Call Info) */}
          <LowInternetBanner copy={copy} />
        </main>

        {/* Mandatory Safety Footer on Every Screen */}
        <footer className="border-t-2 border-emerald-200 bg-emerald-900 px-4 py-3 text-center text-white">
          <p className="text-xs font-extrabold leading-relaxed tracking-wide">
            {FOOTER_DISCLAIMER}
          </p>
        </footer>
      </div>
    </div>
  );
}
