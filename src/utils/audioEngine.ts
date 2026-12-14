// Offline-first audio playback using Web Speech API (cached OS voices)
// with graceful Web Audio API fallback chimes so every control responds
// crisply offline and in headless environments.

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext})
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  freq: number,
  durationMs: number,
  startOffsetSec = 0,
  gainValue = 0.08,
  type: OscillatorType = 'sine'
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startTime = ctx.currentTime + startOffsetSec;
    const endTime = startTime + durationMs / 1000;

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, endTime);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(endTime + 0.02);
  } catch {
    // Audio playback blocked or unavailable; silently ignore
  }
}

export function playSuccessChime() {
  playTone(523.25, 110, 0, 0.09, 'triangle');
  playTone(659.25, 110, 0.09, 0.09, 'triangle');
  playTone(783.99, 180, 0.18, 0.1, 'triangle');
}

export function playErrorTone() {
  playTone(330, 120, 0, 0.07, 'sine');
  playTone(262, 180, 0.11, 0.07, 'sine');
}

export function playCardFlipSound() {
  playTone(440, 65, 0, 0.05, 'sine');
  playTone(587.33, 75, 0.04, 0.05, 'sine');
}

export function playVictoryFanfare() {
  playTone(523.25, 120, 0, 0.09, 'triangle');
  playTone(659.25, 120, 0.1, 0.09, 'triangle');
  playTone(783.99, 120, 0.2, 0.09, 'triangle');
  playTone(1046.5, 280, 0.3, 0.1, 'triangle');
}

export interface SpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakEnglishText(text: string, options: SpeakOptions = {}) {
  const {slow = false, onStart, onEnd} = options;

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = slow ? 0.62 : 0.92;
      utterance.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang.startsWith('en-US')) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      let finished = false;
      const done = () => {
        if (!finished) {
          finished = true;
          onEnd?.();
        }
      };

      utterance.onstart = () => onStart?.();
      utterance.onend = done;
      utterance.onerror = done;

      onStart?.();
      window.speechSynthesis.speak(utterance);

      // Safety timer in case speechSynthesis never fires onend (common in headless browsers)
      const estimatedMs = Math.max(900, text.length * (slow ? 115 : 75));
      window.setTimeout(done, estimatedMs);
      return;
    } catch {
      // Fallback below
    }
  }

  // Graceful offline cadence fallback when SpeechSynthesis is unavailable
  onStart?.();
  playTone(523.25, 100, 0, 0.06, 'sine');
  playTone(659.25, 130, 0.1, 0.06, 'sine');
  const duration = slow ? 1100 : 750;
  if (typeof window !== 'undefined') {
    window.setTimeout(() => onEnd?.(), duration);
  } else {
    onEnd?.();
  }
}
