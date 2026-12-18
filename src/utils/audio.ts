let audioCtx: AudioContext | null = null;
let masterCompressor: DynamicsCompressorNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
    masterCompressor = audioCtx.createDynamicsCompressor();
    masterCompressor.threshold.setValueAtTime(-10, audioCtx.currentTime);
    masterCompressor.knee.setValueAtTime(12, audioCtx.currentTime);
    masterCompressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    masterCompressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
    masterCompressor.release.setValueAtTime(0.15, audioCtx.currentTime);
    masterCompressor.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.3,
  delay = 0,
  endFrequency?: number
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.linearRampToValueAtTime(endFrequency, now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(masterCompressor || ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

export function playSfx(
  kind:
    | 'tap'
    | 'correct'
    | 'wrong'
    | 'sentence_wrong'
    | 'match'
    | 'victory'
    | 'flip'
    | 'hint',
  enabled: boolean
): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    switch (kind) {
      case 'tap':
        playTone(540, 0.06, 'triangle', 0.22);
        break;
      case 'flip':
        playTone(440, 0.08, 'triangle', 0.2);
        playTone(660, 0.08, 'triangle', 0.19, 0.045);
        break;
      case 'hint':
        playTone(660, 0.14, 'triangle', 0.28, 0);
        playTone(990, 0.18, 'triangle', 0.26, 0.09);
        break;
      case 'correct':
        // Loud, joyful rising triad chime
        playTone(523.25, 0.15, 'triangle', 0.34, 0);
        playTone(659.25, 0.16, 'triangle', 0.36, 0.08);
        playTone(783.99, 0.26, 'triangle', 0.38, 0.16);
        break;
      case 'match':
        playTone(587.33, 0.13, 'triangle', 0.3, 0);
        playTone(880, 0.2, 'triangle', 0.32, 0.08);
        break;
      case 'wrong':
      case 'sentence_wrong':
        // Intentionally silent when the learner makes a mistake
        break;
      case 'victory':
        playTone(523.25, 0.16, 'triangle', 0.34, 0);
        playTone(659.25, 0.16, 'triangle', 0.34, 0.11);
        playTone(783.99, 0.2, 'triangle', 0.36, 0.22);
        playTone(1046.5, 0.42, 'triangle', 0.4, 0.34);
        break;
    }
  } catch {
    // Ignore audio context errors gracefully
  }
}

let speechToken = 0;
let pendingSpeechTimers: number[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;

function clearPendingSpeech(): void {
  speechToken += 1;
  pendingSpeechTimers.forEach((id) => window.clearTimeout(id));
  pendingSpeechTimers = [];
  activeUtterance = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech synthesis errors
    }
  }
}

function pickEnglishVoice(preferLocal: boolean): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return undefined;

  if (preferLocal) {
    return (
      voices.find((v) => v.localService && v.lang === 'en-US') ||
      voices.find((v) => v.localService && v.lang.startsWith('en')) ||
      voices.find((v) => v.lang === 'en-US') ||
      voices.find((v) => v.lang.startsWith('en'))
    );
  }

  return (
    voices.find((v) => v.lang === 'en-US' && /natural|google|samantha|aria/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith('en-US')) ||
    voices.find((v) => v.lang.startsWith('en'))
  );
}

function speakChunk(
  text: string,
  rate: number,
  preferLocal: boolean,
  onEnd?: () => void
): void {
  let finished = false;
  const finishOnce = () => {
    if (finished) return;
    finished = true;
    if (onEnd) onEnd();
  };

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  utterance.pitch = 1;
  utterance.volume = 1;
  const voice = pickEnglishVoice(preferLocal);
  if (voice) {
    utterance.voice = voice;
  }
  if (onEnd) {
    utterance.onend = finishOnce;
    utterance.onerror = finishOnce;
  }
  activeUtterance = utterance;
  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
  } catch {
    finishOnce();
  }
}

export function speakEnglishSlow(text: string): void {
  speakEnglish(text, 0.45);
}

export function speakEnglish(text: string, rate = 0.95): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const cleaned = text.trim();
  if (!cleaned) return;

  try {
    clearPendingSpeech();
    const myToken = speechToken;
    const isSlowMode = rate <= 0.72;

    // Brief delay after cancel() prevents Chrome/Safari/Android from swallowing the utterance
    const startTimer = window.setTimeout(() => {
      if (myToken !== speechToken) return;

      if (isSlowMode) {
        const words = cleaned
          .split(/\s+/)
          .map((w) => w.trim())
          .filter(Boolean);

        // Very slow rate for single words (local voices obey slow rates far more reliably)
        if (words.length <= 1) {
          const slowRate = Math.max(0.38, Math.min(0.46, rate));
          speakChunk(cleaned, slowRate, true);
          return;
        }

        // For multi-word phrases/sentences, speak clearly word-by-word with a pause
        // so learners always hear true slow speech even if their browser ignores low rates.
        const speakNextWord = (idx: number) => {
          if (myToken !== speechToken || idx >= words.length) return;
          const word = words[idx];
          let advanced = false;
          const advance = () => {
            if (advanced || myToken !== speechToken) return;
            advanced = true;
            if (idx + 1 >= words.length) return;
            const gapTimer = window.setTimeout(() => {
              speakNextWord(idx + 1);
            }, 340);
            pendingSpeechTimers.push(gapTimer);
          };

          speakChunk(word, 0.48, true, advance);

          // Safety fallback if a browser fails to emit onend
          const maxWaitMs = Math.max(1200, word.length * 180 + 700);
          const fallbackTimer = window.setTimeout(advance, maxWaitMs);
          pendingSpeechTimers.push(fallbackTimer);
        };
        speakNextWord(0);
      } else {
        speakChunk(cleaned, rate, false);
      }
    }, 55);

    pendingSpeechTimers.push(startTimer);
  } catch {
    // Ignore speech synthesis errors
  }
}

export function speakArabic(text: string, rate = 0.95): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const cleaned = text.trim();
  if (!cleaned) return;

  try {
    clearPendingSpeech();
    const myToken = speechToken;

    const startTimer = window.setTimeout(() => {
      if (myToken !== speechToken) return;
      const utterance = new SpeechSynthesisUtterance(cleaned);
      utterance.lang = 'ar-SA';
      utterance.rate = rate;
      utterance.pitch = 1.04;
      utterance.volume = 1;
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang.startsWith('ar') && /natural|google|hamed|zariyah|salma|laila|majed|tarik/i.test(v.name)) ||
        voices.find((v) => v.lang === 'ar-SA') ||
        voices.find((v) => v.lang === 'ar-AE') ||
        voices.find((v) => v.lang === 'ar-EG') ||
        voices.find((v) => v.lang.startsWith('ar'));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.speak(utterance);
    }, 55);

    pendingSpeechTimers.push(startTimer);
  } catch {
    // Ignore speech synthesis errors
  }
}
