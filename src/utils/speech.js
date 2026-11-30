// Browser Web Speech API wrapper for SpeechRecognition & SpeechSynthesis (hi-IN default)

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported() {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
}

function pickBestVoice(langCode) {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;

  const exact = voices.find((v) => v.lang?.toLowerCase() === langCode.toLowerCase());
  if (exact) return exact;

  const prefix = langCode.split('-')[0].toLowerCase();
  const byPrefix = voices.find((v) => v.lang?.toLowerCase().startsWith(prefix));
  return byPrefix || null;
}

export function speakText(text, langCode = 'hi-IN') {
  return new Promise((resolve) => {
    if (!text || !isSpeechSynthesisSupported()) {
      resolve(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.rate = 0.95;
      utterance.pitch = 1.02;

      const voice = pickBestVoice(langCode);
      if (voice) {
        utterance.voice = voice;
      }

      let settled = false;
      const done = (ok) => {
        if (!settled) {
          settled = true;
          clearTimeout(safetyTimer);
          resolve(ok);
        }
      };

      // Safety timeout in case headless/mobile browser never fires onend
      const estimatedMs = Math.min(12000, Math.max(3000, text.length * 85));
      const safetyTimer = setTimeout(() => done(true), estimatedMs);

      utterance.onend = () => done(true);
      utterance.onerror = () => done(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      resolve(false);
    }
  });
}

export function startListening({ langCode = 'hi-IN', onResult, onError, onEnd }) {
  if (!isSpeechRecognitionSupported()) {
    onError?.('unsupported');
    return null;
  }

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new Recognition();
  recognition.lang = langCode;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  let finalTranscript = '';
  let finished = false;

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const chunk = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) {
        finalTranscript += ` ${chunk}`;
      } else {
        interim += chunk;
      }
    }
    const combined = (finalTranscript || interim).trim();
    const isFinal = Boolean(finalTranscript.trim());
    onResult?.(combined, isFinal);
  };

  recognition.onerror = (event) => {
    if (!finished) {
      finished = true;
      onError?.(event?.error || 'speech-error');
    }
  };

  recognition.onend = () => {
    if (!finished) {
      finished = true;
      onEnd?.(finalTranscript.trim());
    }
  };

  try {
    recognition.start();
    return recognition;
  } catch {
    onError?.('start-failed');
    return null;
  }
}
