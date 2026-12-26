import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Mic,
  Pause,
  RotateCcw,
  Square,
  AudioLines,
  ArrowDownRight,
  ChevronRight,
} from 'lucide-react';
import {
  DraftParsedItem,
  KodePillar,
  PILLAR_LIST,
  VOICE_SCENARIOS,
  formatTimer,
  parseTranscriptToDrafts,
} from '../types/kode';

export type JournalStep = 1 | 2 | 3;

interface PhoneJournalProps {
  step: JournalStep;
  onStepChange: (step: JournalStep) => void;
  isRecording: boolean;
  onRecordingChange: (recording: boolean) => void;
  onSaveEntry: (entry: {
    title: string;
    territory: string;
    transcript: string;
    durationSec: number;
    drafts: DraftParsedItem[];
  }) => void;
  onJumpToLedger: () => void;
}

const WAVE_BARS = [
  16, 22, 34, 24, 48, 30, 56, 38, 28, 66, 46, 32, 74, 52, 40, 88, 62, 44, 78, 56, 36, 92, 68, 48,
  84, 58, 40, 72, 46, 32, 60, 38, 26, 48, 30, 22, 38, 24, 18, 26, 16, 14,
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export const PhoneJournal: React.FC<PhoneJournalProps> = ({
  step,
  onStepChange,
  isRecording,
  onRecordingChange,
  onSaveEntry,
  onJumpToLedger,
}) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [transcript, setTranscript] = useState<string>(VOICE_SCENARIOS[0].transcript);
  const [elapsedSec, setElapsedSec] = useState<number>(VOICE_SCENARIOS[0].durationSec);
  const [drafts, setDrafts] = useState<DraftParsedItem[]>(() =>
    parseTranscriptToDrafts(VOICE_SCENARIOS[0].transcript)
  );
  const [savedCount, setSavedCount] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [mode, setMode] = useState<'demo' | 'mic'>('demo');

  const demoTimerRef = useRef<number | null>(null);
  const clockTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const activeScenario = VOICE_SCENARIOS[scenarioIdx];

  const stopAllTimers = () => {
    if (demoTimerRef.current !== null) {
      window.clearInterval(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    if (clockTimerRef.current !== null) {
      window.clearInterval(clockTimerRef.current);
      clockTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition instance
      }
      recognitionRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopAllTimers();
  }, []);

  const startDemoStream = (nextScenarioIdx = scenarioIdx) => {
    stopAllTimers();
    const targetScenario = VOICE_SCENARIOS[nextScenarioIdx];
    const words = targetScenario.transcript.split(' ');
    let cursor = 0;

    setMode('demo');
    setStatusMessage('');
    onStepChange(1);
    onRecordingChange(true);
    setTranscript('');
    setElapsedSec(0);

    clockTimerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);

    demoTimerRef.current = window.setInterval(() => {
      cursor += 1;
      setTranscript(words.slice(0, cursor).join(' '));
      if (cursor >= words.length) {
        stopAllTimers();
        onRecordingChange(false);
        setElapsedSec(targetScenario.durationSec);
        setDrafts(parseTranscriptToDrafts(targetScenario.transcript));
      }
    }, 115);
  };

  const startLiveMicrophone = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setStatusMessage('Live mic is unavailable in this browser — playing voice demo instead.');
      startDemoStream(scenarioIdx);
      return;
    }

    stopAllTimers();
    try {
      const recognition = new Ctor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognitionRef.current = recognition;

      setMode('mic');
      setStatusMessage('Listening via your microphone...');
      onStepChange(1);
      onRecordingChange(true);
      setTranscript('');
      setElapsedSec(0);

      clockTimerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i += 1) {
          combined += `${event.results[i][0].transcript} `;
        }
        setTranscript(combined.trim());
      };

      recognition.onerror = () => {
        stopAllTimers();
        onRecordingChange(false);
        setStatusMessage('Microphone access paused — switch to Sample Voice or type directly.');
        setTranscript(activeScenario.transcript);
        setElapsedSec(activeScenario.durationSec);
      };

      recognition.onend = () => {
        stopAllTimers();
        onRecordingChange(false);
      };

      recognition.start();
    } catch {
      stopAllTimers();
      onRecordingChange(false);
      setStatusMessage('Microphone permission denied — playing voice demo instead.');
      startDemoStream(scenarioIdx);
    }
  };

  const handlePauseAndReview = () => {
    stopAllTimers();
    onRecordingChange(false);
    const sourceText = transcript.trim() || activeScenario.transcript;
    if (!transcript.trim()) {
      setTranscript(sourceText);
      setElapsedSec(activeScenario.durationSec);
    }
    setDrafts(parseTranscriptToDrafts(sourceText));
    onStepChange(2);
  };

  const handleSaveToJournal = () => {
    stopAllTimers();
    onRecordingChange(false);
    const activeDrafts = (drafts.length > 0 ? drafts : parseTranscriptToDrafts(transcript)).filter(
      (d) => d.selected && d.text.trim().length > 0
    );
    if (activeDrafts.length === 0) {
      setStatusMessage('Select at least one note line to file into KODE.');
      return;
    }

    onSaveEntry({
      title: mode === 'mic' ? 'Spoken Field Check-in' : `${activeScenario.label} Note`,
      territory: mode === 'mic' ? 'Voice Capture' : activeScenario.territory,
      transcript: transcript.trim(),
      durationSec: Math.max(elapsedSec, 12),
      drafts: activeDrafts,
    });
    setSavedCount(activeDrafts.length);
    setStatusMessage('');
    onStepChange(3);
  };

  const toggleDraft = (id: string) => {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, selected: !d.selected } : d)));
  };

  const changeDraftPillar = (id: string, pillar: KodePillar) => {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, pillar } : d)));
  };

  const selectedCount = useMemo(() => drafts.filter((d) => d.selected).length, [drafts]);

  return (
    <div className="mx-auto flex w-full max-w-[330px] flex-col items-center">
      {/* Smartphone Frame matching the dark navy & brushed bezel aesthetic */}
      <div className="relative w-full rounded-[42px] border border-white/15 bg-[#090F1E] p-[8px] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85),0_0_60px_-24px_rgba(227,193,111,0.22)]">
        <div className="relative flex min-h-[470px] flex-col overflow-hidden rounded-[34px] border border-white/[0.08] bg-gradient-to-b from-[#0E1930] via-[#101C35] to-[#0B1427] px-4 pt-3 pb-4">
          {/* Status bar + Dynamic Island */}
          <div className="mb-5 flex items-center justify-between px-2 text-[11px] font-semibold tracking-tight text-white/90">
            <span className="tabular-nums">9:41</span>
            <div className="h-[22px] w-[88px] rounded-full bg-[#050811] ring-1 ring-white/5" aria-hidden="true" />
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-white/85">
              <span>5G</span>
              <span className="inline-flex h-[10px] w-[18px] items-center rounded-[2px] border border-white/60 p-[1.5px]">
                <span className="h-full w-[78%] rounded-[1px] bg-white" />
              </span>
            </div>
          </div>

          {/* Recording header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#E6ECF7]">
              {step === 1 && isRecording && (
                <span className="h-2 w-2 rounded-full bg-[#E05C4F] animate-pulse" aria-hidden="true" />
              )}
              <span>
                {step === 1
                  ? isRecording
                    ? 'Recording...'
                    : 'Ready to record'
                  : step === 2
                    ? 'Review parsed entry'
                    : 'Saved to journal'}
              </span>
            </div>
            <span className="font-mono text-xl font-medium tracking-tight text-white tabular-nums">
              {formatTimer(elapsedSec)}
            </span>
          </div>

          {/* Golden acoustic waveform */}
          <div
            className="my-5 flex h-16 items-center justify-between gap-[3px] px-1"
            aria-label="Voice audio waveform"
          >
            {WAVE_BARS.map((height, idx) => {
              const duration = 0.85 + ((idx * 17) % 7) * 0.12;
              const delay = ((idx * 13) % 10) * -0.09;
              const inactiveScale = step === 3 ? 0.25 : 0.42;
              return (
                <span
                  key={idx}
                  className={`block w-[3px] rounded-full transition-opacity duration-200 ${
                    isRecording
                      ? 'animate-kode-wave bg-gradient-to-t from-[#C79A43] via-[#F2D98C] to-[#C79A43]'
                      : step === 3
                        ? 'bg-[#E3C16F]/45'
                        : 'bg-gradient-to-t from-[#9C7B37]/60 via-[#E3C16F] to-[#9C7B37]/60'
                  }`}
                  style={
                    {
                      height: `${Math.max(10, Math.round(height * 0.62))}px`,
                      '--wave-dur': `${duration.toFixed(2)}s`,
                      '--wave-delay': `${delay.toFixed(2)}s`,
                      transform: isRecording ? undefined : `scaleY(${inactiveScale})`,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </div>

          {/* Inner Screen Stage (switches smoothly across 1 · Speak, 2 · Review, 3 · Saved) */}
          <div className="flex flex-1 flex-col rounded-2xl border border-white/[0.08] bg-[#16233E]/72 p-4 backdrop-blur-sm">
            {step === 1 && (
              <>
                <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-medium text-[#B8C5DF]">
                  <AudioLines className="h-3.5 w-3.5 text-[#E3C16F]" aria-hidden="true" />
                  <span>Filing into KODE</span>
                </div>
                <textarea
                  value={transcript}
                  onChange={(e) => {
                    setTranscript(e.target.value);
                    if (isRecording) {
                      stopAllTimers();
                      onRecordingChange(false);
                    }
                  }}
                  rows={8}
                  aria-label="Voice journal transcript"
                  placeholder="Tap Speak to stream a sample pharma note, or tap the gold mic to dictate your day..."
                  className="w-full flex-1 resize-none bg-transparent text-[13.5px] leading-[1.62] text-[#EDF1F8] placeholder-[#8C9DBC] focus:outline-none"
                />
                {statusMessage && (
                  <p className="mt-2 text-[11px] text-[#F2D98C]">{statusMessage}</p>
                )}
              </>
            )}

            {step === 2 && (
              <div className="flex flex-1 flex-col">
                <div className="mb-3 flex items-center justify-between text-[11px] text-[#B8C5DF]">
                  <span>Detected {selectedCount} structured items</span>
                  <span className="text-[#94A5C6]">Tap letter to re-file</span>
                </div>
                <div className="max-h-[218px] space-y-2.5 overflow-y-auto pr-1">
                  {drafts.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-2.5 transition-colors ${
                        item.selected
                          ? 'border-white/12 bg-[#0E182D]/75'
                          : 'border-white/[0.05] bg-[#0E182D]/35 opacity-55'
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {PILLAR_LIST.map((p) => (
                            <button
                              key={p.key}
                              type="button"
                              onClick={() => changeDraftPillar(item.id, p.key)}
                              title={`Move to ${p.label}`}
                              className={`h-5 w-5 cursor-pointer rounded text-[10px] font-bold transition-colors ${
                                item.pillar === p.key
                                  ? 'bg-[#E3C16F] text-[#0B1324]'
                                  : 'bg-white/[0.06] text-[#9FB0CE] hover:bg-white/15'
                              }`}
                            >
                              {p.key}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleDraft(item.id)}
                          aria-label={item.selected ? 'Exclude item' : 'Include item'}
                          className={`flex h-5 w-5 cursor-pointer items-center justify-center rounded border transition-colors ${
                            item.selected
                              ? 'border-[#E3C16F] bg-[#E3C16F]/20 text-[#F2D98C]'
                              : 'border-white/20 text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-[12px] leading-relaxed text-[#E6ECF7]">{item.text}</p>
                    </div>
                  ))}
                </div>
                {statusMessage && (
                  <p className="mt-2 text-[11px] text-[#F2D98C]">{statusMessage}</p>
                )}
                <button
                  type="button"
                  onClick={handleSaveToJournal}
                  className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#E3C16F] px-4 py-2.5 text-xs font-semibold text-[#0B1324] transition-colors hover:bg-[#F2D98C]"
                >
                  Save {selectedCount} {selectedCount === 1 ? 'item' : 'items'} to KODE Ledger
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E3C16F]/15 text-[#F2D98C] ring-1 ring-[#E3C16F]/35">
                  <Check className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-white">Entry Filed</h3>
                <p className="mt-2 max-w-[230px] text-xs leading-relaxed text-[#C4CFE4]">
                  {savedCount > 0 ? savedCount : selectedCount} structured notes sorted into KPIs, Approvals, Decisions, and Follow-ups.
                </p>
                <div className="mt-5 flex flex-col gap-2 w-full">
                  <button
                    type="button"
                    onClick={onJumpToLedger}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#E3C16F] px-4 py-2.5 text-xs font-semibold text-[#0B1324] transition-colors hover:bg-[#F2D98C]"
                  >
                    Review Filed Entry
                    <ArrowDownRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = (scenarioIdx + 1) % VOICE_SCENARIOS.length;
                      setScenarioIdx(nextIdx);
                      startDemoStream(nextIdx);
                    }}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#E3EAF7] transition-colors hover:bg-white/[0.09]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Record another entry
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom 3-button voice control trio matching the mockup */}
          <div className="mt-6 flex items-center justify-around px-2">
            {/* Left button: Sample Replay / Speak */}
            <button
              type="button"
              onClick={() => startDemoStream(scenarioIdx)}
              className="group flex cursor-pointer flex-col items-center gap-1.5 text-[11px] font-medium text-[#B8C5DF] transition-colors hover:text-white"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] transition-colors group-hover:border-[#E3C16F]/45 group-hover:bg-white/[0.08]">
                <Square className="h-3.5 w-3.5 fill-current text-[#DCE4F2]" />
              </span>
              <span className="whitespace-nowrap">Speak</span>
            </button>

            {/* Center button: Pause / Review */}
            <button
              type="button"
              onClick={handlePauseAndReview}
              className="group flex cursor-pointer flex-col items-center gap-1.5 text-[11px] font-medium text-[#B8C5DF] transition-colors hover:text-white"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/75 bg-[#111D35] text-white transition-transform group-hover:scale-105">
                <Pause className="h-5 w-5 fill-current" />
              </span>
              <span className="whitespace-nowrap">Stop</span>
            </button>

            {/* Right glowing gold mic button */}
            <button
              type="button"
              onClick={() => {
                if (isRecording) {
                  handlePauseAndReview();
                } else {
                  startLiveMicrophone();
                }
              }}
              className="group flex cursor-pointer flex-col items-center gap-1.5 text-[11px] font-medium text-[#F2D98C] transition-colors hover:text-[#FBF0C7]"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#F5DE9A] via-[#DFB75A] to-[#B58932] text-[#0B1324] transition-transform group-hover:scale-105 ${
                  isRecording
                    ? 'animate-kode-mic-glow'
                    : 'shadow-[0_0_24px_rgba(227,193,111,0.38)]'
                }`}
              >
                <Mic className="h-5 w-5 stroke-[2.2]" />
              </span>
              <span className="whitespace-nowrap">{isRecording ? 'Recording' : 'Record'}</span>
            </button>
          </div>

          {/* Home indicator bar */}
          <div className="mx-auto mt-5 h-1 w-28 rounded-full bg-white/30" aria-hidden="true" />
        </div>
      </div>

      {/* 3-Step Segmented Stepper matching the mockup: 1 · Speak | 2 · Review | 3 · Saved */}
      <div
        role="tablist"
        aria-label="Journal filing steps"
        className="mt-5 flex items-center justify-center gap-3"
      >
        {(
          [
            { id: 1 as JournalStep, label: '1 · Speak' },
            { id: 2 as JournalStep, label: '2 · Review' },
            { id: 3 as JournalStep, label: '3 · Saved' },
          ]
        ).map((item) => {
          const active = step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (item.id === 2) {
                  handlePauseAndReview();
                } else {
                  if (item.id === 3) {
                    setDrafts(parseTranscriptToDrafts(transcript));
                  }
                  onStepChange(item.id);
                }
              }}
              className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-[#E3C16F]/55 bg-[#1D2B46]/90 text-[#F4F6FA]'
                  : 'border-white/20 bg-[#121D34]/70 text-[#CBD6EA] hover:border-white/35 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
