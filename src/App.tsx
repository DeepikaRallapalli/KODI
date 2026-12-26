import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { DawnSkylineBackdrop, KodeCrest } from './components/KodeVisuals';
import { EnterprisePricingPage } from './components/EnterprisePricingPage';
import { StartForFreePage } from './components/StartForFreePage';
import { KodePillar, PILLAR_LIST } from './types/kode';

const DEMO_VIDEO_SRC = '/assets/aistudio/KODE-app-demo-v4_b37d49a1.mp4';
const ROOSTER_AUDIO_SRC = '/assets/aistudio/dragon-studio-rooster-crowing-364473_2380696b.mp3';

type VideoStep = 1 | 2 | 3;

const STEP_TIMESTAMPS: Record<VideoStep, number> = {
  1: 12,
  2: 41,
  3: 48,
};

const PILLAR_TIMESTAMPS: Record<KodePillar, number> = {
  K: 24,
  O: 28,
  D: 33,
  E: 37,
};

type AppRoute = 'home' | 'enterprise' | 'free';

function readRouteFromHash(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  if (window.location.hash === '#enterprise-pricing') return 'enterprise';
  if (window.location.hash === '#start-for-free') return 'free';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(readRouteFromHash);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const roosterRef = useRef<HTMLAudioElement | null>(null);
  const videoStartedRef = useRef(false);
  const crowPlayedRef = useRef(false);

  const [step, setStep] = useState<VideoStep>(1);
  const [activePillar, setActivePillar] = useState<KodePillar | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCrowing, setIsCrowing] = useState(false);

  useEffect(() => {
    const syncRoute = () => setRoute(readRouteFromHash());
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  const stopRooster = () => {
    const audio = roosterRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setIsCrowing(false);
  };

  const playRooster = (reset = true) => {
    const audio = roosterRef.current;
    if (!audio) return;
    if (reset) {
      audio.currentTime = 0;
    }
    const promise = audio.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          crowPlayedRef.current = true;
          setIsCrowing(true);
        })
        .catch(() => {
          // Browser blocked autoplay until first interaction
          setIsCrowing(false);
        });
    }
  };

  useEffect(() => {
    if (route !== 'home') {
      stopRooster();
      return;
    }

    // Attempt to crow immediately on entering the Home page
    playRooster(true);

    // If the browser blocks unmuted autoplay, crow on the first user gesture
    // (unless that gesture is starting the demo video itself).
    const handleFirstGesture = (e: Event) => {
      if (crowPlayedRef.current || videoStartedRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-video-control="true"]')) return;
      playRooster(true);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [route]);

  const navigateTo = (next: AppRoute) => {
    if (next !== 'home') {
      stopRooster();
      const video = videoRef.current;
      if (video && !video.paused) {
        video.pause();
        setIsPlaying(false);
      }
    }
    if (next === 'enterprise') {
      window.location.hash = '#enterprise-pricing';
    } else if (next === 'free') {
      window.location.hash = '#start-for-free';
    } else {
      crowPlayedRef.current = false;
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const startVideo = (timeSec?: number) => {
    const video = videoRef.current;
    if (!video) return;
    stopRooster();
    videoStartedRef.current = true;
    if (typeof timeSec === 'number') {
      video.currentTime = timeSec;
    }
    const promise = video.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {
        setIsPlaying(false);
      });
    }
    setIsPlaying(true);
  };

  const seekTo = (timeSec: number) => {
    startVideo(timeSec);
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      startVideo();
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      startVideo();
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const t = video.currentTime;
    if (t >= 47.5 && t < 53) {
      setStep(3);
    } else if (t >= 40.5 && t < 47.5) {
      setStep(2);
    } else {
      setStep(1);
    }

    if (t >= 23.5 && t < 27.5) {
      setActivePillar('K');
    } else if (t >= 27.5 && t < 32.5) {
      setActivePillar('O');
    } else if (t >= 32.5 && t < 36.5) {
      setActivePillar('D');
    } else if (t >= 36.5 && t < 40.5) {
      setActivePillar('E');
    } else {
      setActivePillar(null);
    }
  };

  if (route === 'enterprise') {
    return (
      <EnterprisePricingPage
        onNavigateHome={() => navigateTo('home')}
        onNavigateStartFree={() => navigateTo('free')}
      />
    );
  }

  if (route === 'free') {
    return (
      <StartForFreePage
        onNavigateHome={() => navigateTo('home')}
        onNavigateEnterprise={() => navigateTo('enterprise')}
      />
    );
  }

  return (
    <div id="top" className="relative flex min-h-screen flex-col overflow-hidden bg-[#0B1324] text-[#F4F6FA]">
      {/* Rooster crowing sound for the home page */}
      <audio
        ref={roosterRef}
        src={ROOSTER_AUDIO_SRC}
        preload="auto"
        onPlay={() => setIsCrowing(true)}
        onEnded={() => setIsCrowing(false)}
        onPause={() => setIsCrowing(false)}
      />

      <DawnSkylineBackdrop
        isRecording={isCrowing}
        onRoosterClick={() => {
          const video = videoRef.current;
          if (video && !video.paused) {
            video.pause();
            setIsPlaying(false);
          }
          playRooster(true);
        }}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-between px-6 pt-6 pb-0 text-center">
        {/* Top brand lockup + headline */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-3">
            <KodeCrest className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
            <div className="text-left">
              <div className="font-serif text-[26px] font-semibold leading-none tracking-[0.22em] text-[#E3C16F] sm:text-[30px]">
                KODE
              </div>
              <div className="mt-1 text-[10px] font-medium tracking-[0.22em] text-[#D8DFEC]">
                BRAND MANAGER DAY JOURNAL
              </div>
            </div>
          </div>

          <h1
            className="mt-4 font-serif font-semibold leading-[1.06] tracking-[-0.01em] text-balance"
            style={{ fontSize: 'clamp(2.1rem, 4.1vw, 3.4rem)' }}
          >
            <span className="block text-white">Speak your day.</span>
            <span className="mt-0.5 block text-[#E3C16F]">KODE files it.</span>
          </h1>

          <p className="mt-2.5 text-[14.5px] text-[#CBD6EA] sm:text-[15.5px]">
            The voice-first journal for pharma brand managers
          </p>
        </div>

        {/* Centerpiece vertical demo video (paused on load until user taps play) */}
        <div className="mt-5 flex w-full flex-col items-center">
          <div className="group relative w-full max-w-[270px] sm:max-w-[292px]">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[34px] border border-white/15 bg-[#091122] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.85),0_0_60px_-24px_rgba(227,193,111,0.22)]">
              <video
                ref={videoRef}
                data-video-control="true"
                src={DEMO_VIDEO_SRC}
                loop
                muted={isMuted}
                playsInline
                preload="auto"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={handleTimeUpdate}
                onClick={handleTogglePlay}
                aria-label="KODE app demo video"
                className="h-full w-full cursor-pointer object-cover"
              />

              {/* Centered Play button shown while video is paused */}
              {!isPlaying && (
                <button
                  type="button"
                  data-video-control="true"
                  onClick={handleTogglePlay}
                  aria-label="Play KODE app demo video"
                  className="absolute inset-0 flex cursor-pointer items-center justify-center bg-[#060C1A]/25 transition-colors hover:bg-[#060C1A]/35"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#F2D98C]/70 bg-[#0B1324]/75 text-[#F2D98C] shadow-[0_0_32px_rgba(227,193,111,0.45)] backdrop-blur-md transition-transform duration-150 hover:scale-105">
                    <Play className="h-7 w-7 translate-x-[2px] fill-current" />
                  </span>
                </button>
              )}

              {/* Subtle corner controls when video is playing */}
              <div
                className={`pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between transition-opacity duration-200 ${
                  isPlaying ? 'opacity-90 sm:opacity-0 sm:group-hover:opacity-100' : 'opacity-0'
                }`}
              >
                <button
                  type="button"
                  data-video-control="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTogglePlay();
                  }}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0B1324]/75 text-white backdrop-blur-md transition-colors hover:border-[#E3C16F]/60 hover:text-[#F2D98C]"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
                </button>
                <button
                  type="button"
                  data-video-control="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleMute();
                  }}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0B1324]/75 text-white backdrop-blur-md transition-colors hover:border-[#E3C16F]/60 hover:text-[#F2D98C]"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* 3-Step pills synced to video chapters */}
          <div
            role="tablist"
            aria-label="Journal filing steps"
            className="mt-5 flex items-center justify-center gap-3"
          >
            {(
              [
                { id: 1 as VideoStep, label: '1 · Speak' },
                { id: 2 as VideoStep, label: '2 · Review' },
                { id: 3 as VideoStep, label: '3 · Saved' },
              ]
            ).map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-video-control="true"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStep(item.id);
                    seekTo(STEP_TIMESTAMPS[item.id]);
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

        {/* 4 Gold K · O · D · E Pillar Monograms synced to video chapters */}
        <div className="mt-5 grid w-full max-w-2xl grid-cols-4 gap-4 sm:gap-8">
          {PILLAR_LIST.map((pillar) => {
            const isSelected = activePillar === pillar.key;
            return (
              <button
                key={pillar.key}
                type="button"
                data-video-control="true"
                onClick={() => {
                  setActivePillar(pillar.key);
                  seekTo(PILLAR_TIMESTAMPS[pillar.key]);
                }}
                className="group flex cursor-pointer flex-col items-center text-center focus-visible:outline-none"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-b from-[#F5DF9A] via-[#DFB75A] to-[#B78B34] font-serif text-2xl font-bold text-[#0B1324] shadow-[0_10px_24px_-6px_rgba(227,193,111,0.38)] transition-transform duration-150 group-hover:-translate-y-0.5 sm:h-[52px] sm:w-[52px] sm:rounded-2xl sm:text-[26px] ${
                    isSelected ? 'ring-2 ring-[#F8E9BA] ring-offset-2 ring-offset-[#0B1324]' : ''
                  }`}
                >
                  {pillar.key}
                </span>
                <span className="mt-2 text-xs font-medium text-[#EEF2F9] transition-colors group-hover:text-[#F2D98C] sm:text-sm">
                  {pillar.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Minimal bottom divider & links */}
        <footer className="mt-6 w-full border-t border-[#E3C16F]/30 py-3.5">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-[#E3C16F]">
            <span
              aria-current="page"
              className="font-semibold text-[#FBF0C7] whitespace-nowrap shrink-0"
            >
              Home
            </span>
            <span aria-hidden="true" className="text-white/25">
              |
            </span>
            <button
              type="button"
              onClick={() => navigateTo('free')}
              className="cursor-pointer transition-colors hover:text-[#FBF0C7] whitespace-nowrap shrink-0"
            >
              Start for Free
            </button>
            <span aria-hidden="true" className="text-white/25">
              |
            </span>
            <button
              type="button"
              onClick={() => navigateTo('enterprise')}
              className="cursor-pointer transition-colors hover:text-[#FBF0C7] whitespace-nowrap shrink-0"
            >
              Enterprise Pricing
            </button>
            <span aria-hidden="true" className="text-white/25">
              |
            </span>
            <a
              href="https://kpharma.icraftyourthoughts.workers.dev/#01"
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer transition-colors hover:text-[#FBF0C7] whitespace-nowrap shrink-0"
            >
              See How It Works
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
