import React, {useEffect, useRef, useState} from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mic,
  Square,
  Volume2,
} from 'lucide-react';
import {THEMES, VOCABULARY_CARDS, type ThemeId} from '../data/vocabulary';
import {
  evaluatePronunciation,
  type PronunciationFeedback,
} from '../utils/learningEngine';
import {playSuccessChime, speakEnglishText} from '../utils/audioEngine';
import {WordIllustration} from './WordIllustration';

interface SpeakingViewProps {
  onAwardStars: (stars: number, markSpeaking?: boolean) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const SpeakingView: React.FC<SpeakingViewProps> = ({onAwardStars}) => {
  const [selectedTheme, setSelectedTheme] = useState<ThemeId | 'all'>('all');
  const [cardIndex, setCardIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [feedback, setFeedback] = useState<PronunciationFeedback | null>(null);
  const [speechUnavailableNote, setSpeechUnavailableNote] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const cards =
    selectedTheme === 'all'
      ? VOCABULARY_CARDS
      : VOCABULARY_CARDS.filter((c) => c.themeId === selectedTheme);
  const currentCard = cards[cardIndex % Math.max(cards.length, 1)] ?? VOCABULARY_CARDS[0];

  const stopAudioMonitor = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setMicLevel(0);
  };

  useEffect(() => {
    return () => {
      stopAudioMonitor();
      recognitionRef.current?.stop();
    };
  }, []);

  const scoreAttempt = (transcript: string) => {
    const result = evaluatePronunciation(transcript, currentCard.word);
    setFeedback(result);
    if (result.starsEarned > 0) {
      playSuccessChime();
      onAwardStars(result.starsEarned, true);
    }
  };

  const handleStartRecording = async () => {
    setFeedback(null);
    setSpeechUnavailableNote(false);

    const SpeechCtor =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionLike;
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).webkitSpeechRecognition;

    if (!SpeechCtor) {
      setSpeechUnavailableNote(true);
      return;
    }

    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({audio: true});
        streamRef.current = stream;
        const audioCtx = new AudioContext();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const updateMeter = () => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((sum, val) => sum + val, 0) / data.length;
          setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
          rafRef.current = requestAnimationFrame(updateMeter);
        };
        updateMeter();
      }
    } catch {
      // Continue with speech recognition even if meter stream fails
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;
      setIsRecording(true);

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? '';
        setSpokenTranscript(transcript);
        scoreAttempt(transcript);
      };
      recognition.onerror = () => {
        setIsRecording(false);
        stopAudioMonitor();
        setSpeechUnavailableNote(true);
      };
      recognition.onend = () => {
        setIsRecording(false);
        stopAudioMonitor();
      };
      recognition.start();
    } catch {
      setIsRecording(false);
      stopAudioMonitor();
      setSpeechUnavailableNote(true);
    }
  };

  const handleStopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);
    stopAudioMonitor();
  };

  const handleOfflineSelfPractice = () => {
    setSpokenTranscript(currentCard.word);
    scoreAttempt(currentCard.word);
  };

  const handleChangeCard = (delta: number) => {
    setCardIndex((prev) => (prev + delta + cards.length) % cards.length);
    setFeedback(null);
    setSpokenTranscript('');
    setSpeechUnavailableNote(false);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sky-700">
              AI 与离线语音测评
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              开口跟读，测一测发音准确度
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              先听标准示范与音节拆分，再点击麦克风跟读；离线或无麦环境下也可使用“节奏自测打卡”。
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="speaking-theme-select"
              className="text-xs font-medium text-slate-600"
            >
              词库范围：
            </label>
            <select
              id="speaking-theme-select"
              value={selectedTheme}
              onChange={(e) => {
                setSelectedTheme(e.target.value as ThemeId | 'all');
                setCardIndex(0);
                setFeedback(null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-sky-600 focus:outline-none"
            >
              <option value="all">全部 30 词</option>
              {THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 text-sm text-slate-600 tabular-nums">
          <span>
            单词 {(cardIndex % cards.length) + 1} / {cards.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChangeCard(-1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>上一个</span>
            </button>
            <button
              type="button"
              onClick={() => handleChangeCard(1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <span>下一个</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="my-6 flex flex-col items-center text-center">
          <div className="aspect-square w-36 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <WordIllustration wordId={currentCard.id} className="h-full w-full" />
          </div>

          <h2 className="mt-4 font-display text-4xl font-bold text-slate-900">
            {currentCard.word}
          </h2>
          <p className="mt-1 font-mono text-sm text-slate-500">
            {currentCard.phonetic} · 音节：{currentCard.syllables}
          </p>
          <p className="mt-1 text-base font-semibold text-sky-700">
            {currentCard.chinese}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => speakEnglishText(currentCard.word, {slow: false})}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Volume2 className="h-4 w-4 text-sky-600" />
              <span>听示范发音</span>
            </button>
            <button
              type="button"
              onClick={() => speakEnglishText(currentCard.word, {slow: true})}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>慢速拆音读</span>
            </button>
          </div>
        </div>

        {/* Recording & Self-Practice Controls */}
        <div className="rounded-2xl bg-slate-50 p-6 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {!isRecording ? (
              <button
                type="button"
                onClick={handleStartRecording}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-700"
              >
                <Mic className="h-5 w-5" />
                <span>开始麦克风测评</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopRecording}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-700"
              >
                <Square className="h-4 w-4" />
                <span>停止录音并打分</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOfflineSelfPractice}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>完成跟读自测（离线打卡）</span>
            </button>
          </div>

          {isRecording && (
            <div className="mx-auto mt-4 max-w-xs space-y-1.5">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-sky-600 transition-all duration-75"
                  style={{width: `${Math.max(12, micLevel)}%`}}
                />
              </div>
              <p className="text-xs text-slate-600">
                请大声清晰地读出：{currentCard.word}
              </p>
            </div>
          )}

          {speechUnavailableNote && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              当前浏览器或离线环境暂不支持实时语音识别，可使用「跟读自测」或对照下方拼读音节大声跟读。
              <div className="mt-2 flex items-center justify-center gap-2">
                <label htmlFor="manual-transcript" className="sr-only">
                  输入听写拼读验证
                </label>
                <input
                  id="manual-transcript"
                  type="text"
                  value={spokenTranscript}
                  onChange={(e) => setSpokenTranscript(e.target.value)}
                  placeholder={`输入 ${currentCard.word} 测试评分`}
                  className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => scoreAttempt(spokenTranscript)}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  评分
                </button>
              </div>
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`mt-5 rounded-xl border p-4 text-left ${
                feedback.status === 'excellent'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : feedback.status === 'good'
                    ? 'border-sky-200 bg-sky-50 text-sky-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-lg font-bold tabular-nums">
                  发音得分：{feedback.score} 分
                </span>
                <span className="text-sm font-semibold text-amber-700 tabular-nums">
                  获得 +{feedback.starsEarned} 颗星星
                </span>
              </div>
              {spokenTranscript && (
                <p className="mt-1 text-xs opacity-80">
                  识别内容：{spokenTranscript}
                </p>
              )}
              <p className="mt-1 text-sm">{feedback.message}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
