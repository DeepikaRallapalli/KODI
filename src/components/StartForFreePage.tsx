import React, { useEffect, useRef, useState } from 'react';
import { Mic, AudioLines, Volume2, VolumeX } from 'lucide-react';
import { KodeCrest } from './KodeVisuals';
import freeTierWide from '../assets/images/free_tier_rooftop_wide_1798295099274.jpg';

const FREE_BG_VIDEO_SRC = '/assets/aistudio/gemini_generated_video_7d46ede2_68b9d9e8.mp4';

interface StartForFreePageProps {
  onNavigateHome: () => void;
  onNavigateEnterprise: () => void;
}

const WorkspacesIcon: React.FC = () => (
  <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10 shrink-0" aria-hidden="true">
    <path
      d="M7 40H41M10 40V18L22 14V40M26 40V19L38 15V40M15 15V10L20 8V14M30 17V10H37V14"
      stroke="#E3C16F"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14 23H17M14 29H17M14 35H17M30 25H34M30 31H34"
      stroke="#F2D98C"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const UnlimitedVoiceIcon: React.FC = () => (
  <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10 shrink-0" aria-hidden="true">
    <path
      d="M15.5 28.5C11.5 28.5 8.5 25.6 8.5 22C8.5 18.4 11.5 15.5 15.5 15.5C20 15.5 22.8 20.4 24 22C25.2 23.6 28 28.5 32.5 28.5C36.5 28.5 39.5 25.6 39.5 22C39.5 18.4 36.5 15.5 32.5 15.5C29.5 15.5 27.2 17.3 25.7 19.3"
      stroke="#E3C16F"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M27 31V27M30.5 33.5V24.5M34 32V26M37.5 30V28"
      stroke="#F2D98C"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const PdfExportIcon: React.FC = () => (
  <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10 shrink-0" aria-hidden="true">
    <path
      d="M12 12C12 9.8 13.8 8 16 8H28L36 16V36C36 38.2 34.2 40 32 40H16C13.8 40 12 38.2 12 36V12Z"
      stroke="#E3C16F"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M27 8V16H35" stroke="#E3C16F" strokeWidth="2" strokeLinejoin="round" />
    <text
      x="15.5"
      y="20.5"
      fill="#F2D98C"
      fontSize="7.5"
      fontWeight="700"
      fontFamily="DM Sans, sans-serif"
      letterSpacing="0.04em"
    >
      PDF
    </text>
    <path d="M17 26H30M17 30.5H27M17 35H24" stroke="#E3C16F" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M28 34.5C31.5 34.5 34.5 32.5 36.5 29.5M36.5 29.5H32.5M36.5 29.5V33.5"
      stroke="#F2D98C"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const IsolatedDataIcon: React.FC = () => (
  <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10 shrink-0" aria-hidden="true">
    <path
      d="M24 10L34 14V23.5C34 30.2 29.7 35.7 24 38C18.3 35.7 14 30.2 14 23.5V14L24 10Z"
      stroke="#E3C16F"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <rect x="20" y="22.5" width="8" height="6.8" rx="1.6" stroke="#F2D98C" strokeWidth="1.8" />
    <path d="M21.8 22.5V20.5C21.8 19.3 22.8 18.4 24 18.4C25.2 18.4 26.2 19.3 26.2 20.5V22.5" stroke="#F2D98C" strokeWidth="1.8" strokeLinecap="round" />
    {/* Connected node branches */}
    <path d="M14 18H10V13M14 24H9M14 30H10V35M34 18H38V13M34 24H39M34 30H38V35" stroke="#E3C16F" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="7" y="9" width="5" height="4" rx="1" stroke="#E3C16F" strokeWidth="1.4" />
    <rect x="7" y="35" width="5" height="4" rx="1" stroke="#E3C16F" strokeWidth="1.4" />
    <rect x="36" y="9" width="5" height="4" rx="1" stroke="#E3C16F" strokeWidth="1.4" />
    <rect x="36" y="35" width="5" height="4" rx="1" stroke="#E3C16F" strokeWidth="1.4" />
  </svg>
);

const FEATURES = [
  {
    icon: <WorkspacesIcon />,
    title: '2 Dedicated Workspaces —',
    desc: 'Separate two brands seamlessly',
  },
  {
    icon: <UnlimitedVoiceIcon />,
    title: 'Unlimited Voice Capture —',
    desc: 'Record freely with no daily caps or limits',
  },
  {
    icon: <PdfExportIcon />,
    title: 'PDF & Text Export —',
    desc: 'Instant executive brand summaries',
  },
  {
    icon: <IsolatedDataIcon />,
    title: 'Isolated Data —',
    desc: 'Fully separated records per workspace',
  },
];

export const StartForFreePage: React.FC<StartForFreePageProps> = ({
  onNavigateHome,
  onNavigateEnterprise,
}) => {
  const portraitVideoRef = useRef<HTMLVideoElement | null>(null);
  const wideVideoRef = useRef<HTMLVideoElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const getActiveVideo = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      return wideVideoRef.current;
    }
    return portraitVideoRef.current;
  };

  useEffect(() => {
    const isWide = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const activeVideo = isWide ? wideVideoRef.current : portraitVideoRef.current;
    const inactiveVideo = isWide ? portraitVideoRef.current : wideVideoRef.current;

    if (inactiveVideo) {
      inactiveVideo.muted = true;
      inactiveVideo.pause();
    }

    if (!activeVideo) return;
    activeVideo.muted = false;
    const p = activeVideo.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        setIsMuted(false);
      }).catch(() => {
        activeVideo.muted = true;
        setIsMuted(true);
        activeVideo.play().catch(() => {});
      });
    }
  }, []);

  const handleToggleMute = () => {
    const activeVideo = getActiveVideo();
    if (!activeVideo) return;
    const nextMuted = !activeVideo.muted;
    activeVideo.muted = nextMuted;
    setIsMuted(nextMuted);
    if (activeVideo.paused) {
      activeVideo.play().catch(() => {});
    }
  };

  const handleReplayRooster = () => {
    const activeVideo = getActiveVideo();
    if (!activeVideo) return;
    activeVideo.currentTime = 0;
    activeVideo.muted = false;
    setIsMuted(false);
    activeVideo.play().catch(() => {});
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0B1324] text-[#F4F6FA]">
      {/* Full-bleed animated dawn rooftop terrace background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Portrait / tablet / narrow viewports: full-bleed animated background video */}
        <div className="absolute inset-0 overflow-hidden lg:hidden">
          <video
            ref={portraitVideoRef}
            src={FREE_BG_VIDEO_SRC}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            className="h-[107%] w-full object-cover object-[center_top] select-none"
          />
          <button
            type="button"
            onClick={handleReplayRooster}
            aria-label="Replay rooster crow"
            title="Replay rooster crow"
            className="pointer-events-auto absolute z-20 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#E3C16F]"
            style={{ left: '2%', bottom: '28%', width: '28%', height: '24%' }}
          />
        </div>

        {/* Widescreen desktop: static right skyline plate blended with animated crowing rooster video on the left */}
        <div className="hidden lg:block absolute inset-0 overflow-hidden">
          <img
            src={freeTierWide}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-[right_bottom] select-none"
          />

          {/* Subtle darkening wash over the static left rooster before animated video blends over it */}
          <div
            className="absolute inset-y-0 left-0 w-[56%]"
            style={{
              background:
                'linear-gradient(270deg, rgba(11, 19, 36, 0) 0%, rgba(11, 19, 36, 0.72) 28%, rgba(11, 19, 36, 0.96) 55%, rgba(11, 19, 36, 1) 100%)',
            }}
          />

          {/* Seamless full-height animated rooster video anchored cleanly on the left */}
          <div
            className="absolute left-0 bottom-[-6%] top-0 flex justify-start overflow-hidden"
            style={{
              width: '54%',
              maxWidth: '720px',
              WebkitMaskImage:
                'linear-gradient(to left, transparent 0%, rgba(0,0,0,0.45) 14%, #000 32%, #000 100%)',
              maskImage:
                'linear-gradient(to left, transparent 0%, rgba(0,0,0,0.45) 14%, #000 32%, #000 100%)',
            }}
          >
            <video
              ref={wideVideoRef}
              src={FREE_BG_VIDEO_SRC}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              className="h-full w-full object-cover object-[left_center] select-none"
            />
          </div>

          <button
            type="button"
            onClick={handleReplayRooster}
            aria-label="Replay rooster crow"
            title="Replay rooster crow"
            className="pointer-events-auto absolute z-20 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#E3C16F]"
            style={{ left: '2%', bottom: '28%', width: '18%', height: '30%' }}
          />
        </div>

        {/* Light edge-only scrim keeping text sharp and concealing the bottom corner sparkle */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7, 13, 27, 0.56) 0%, rgba(10, 18, 36, 0.12) 26%, rgba(10, 18, 36, 0) 72%, rgba(8, 14, 28, 0.52) 88%, rgba(8, 14, 28, 0.94) 100%)',
          }}
        />
      </div>

      {/* Discreet audio toggle in top-right corner */}
      <button
        type="button"
        onClick={handleToggleMute}
        aria-label={isMuted ? 'Unmute background video' : 'Mute background video'}
        title={isMuted ? 'Unmute sound' : 'Mute sound'}
        className="fixed top-4 right-4 z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0B1324]/75 text-[#F4F6FA] backdrop-blur-md transition-colors hover:border-[#E3C16F]/60 hover:text-[#F2D98C]"
      >
        {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      {/* Top centered KODE logo lockup (clicking returns Home) */}
      <header className="relative z-10 flex w-full justify-center px-6 pt-6 sm:pt-8">
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="Back to KODE home"
          className="flex cursor-pointer items-center gap-3.5 transition-opacity hover:opacity-90"
        >
          <KodeCrest className="h-11 w-11 shrink-0 sm:h-12 sm:w-12" />
          <div className="text-left">
            <div className="font-serif text-[28px] font-semibold leading-none tracking-[0.22em] text-[#E3C16F] sm:text-[32px]">
              KODE
            </div>
            <div className="mt-1 text-[10px] font-medium tracking-[0.22em] text-[#D8DFEC]">
              BRAND MANAGER DAY JOURNAL
            </div>
          </div>
        </button>
      </header>

      {/* Centerpiece Titanium Smartphone showing the Free Tier Overview mockup */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-6 sm:py-8">
        <div className="relative w-full max-w-[338px] rounded-[46px] border border-white/25 bg-[#121926] p-[8px] shadow-[0_36px_96px_-18px_rgba(0,0,0,0.88),0_0_54px_-22px_rgba(227,193,111,0.22)] sm:max-w-[356px]">
          <div className="relative flex flex-col overflow-hidden rounded-[38px] border border-white/[0.08] bg-gradient-to-b from-[#08152C] via-[#0A1830] to-[#081326] px-6 pt-3.5 pb-4">
            {/* Status bar + Dynamic Island */}
            <div className="mb-6 flex items-center justify-between px-1 text-[12px] font-semibold tracking-tight text-white/95">
              <span className="tabular-nums">9:41</span>
              <div className="h-[22px] w-[90px] rounded-full bg-[#04070D]" aria-hidden="true" />
              <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-white/90">
                <span>5G</span>
                <span className="inline-flex h-[10px] w-[19px] items-center rounded-[2.5px] border border-white/65 p-[1.5px]">
                  <span className="h-full w-[82%] rounded-[1px] bg-white" />
                </span>
              </div>
            </div>

            {/* Free Tier Overview glowing gold header frame */}
            <div className="mb-5">
              <span className="inline-flex items-center rounded-full border border-[#E3C16F]/75 bg-[#E3C16F]/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.09em] text-[#F2D98C] shadow-[0_0_20px_-4px_rgba(227,193,111,0.45)]">
                FREE TIER OVERVIEW
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-left text-[29px] font-semibold leading-[1.12] tracking-[-0.02em] sm:text-[31px]">
              <span className="block text-[#E3C16F]">Two Brand</span>
              <span className="block text-[#E3C16F]">Workspaces.</span>
              <span className="mt-0.5 block text-white">Unlimited Use.</span>
            </h1>

            {/* 4 Gold Icon Feature Rows */}
            <div className="mt-6 space-y-5">
              {FEATURES.map((feat) => (
                <div key={feat.title} className="flex items-start gap-3.5 text-left">
                  <div className="mt-0.5">{feat.icon}</div>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold leading-snug text-[#E3C16F]">
                      {feat.title}
                    </p>
                    <p className="mt-0.5 text-[13.5px] leading-snug text-[#E4EBF7]">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Voice-First Journaling Active indicator */}
            <div className="mt-7 flex justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-[11.5px] font-medium text-[#E4EBF7]">
                <AudioLines className="h-3.5 w-3.5 text-[#E3C16F]" aria-hidden="true" />
                <Mic className="h-3.5 w-3.5 text-[#E3C16F]" aria-hidden="true" />
                <span>Voice-First Journaling Active</span>
              </div>
            </div>

            {/* Home Indicator */}
            <div className="mx-auto mt-4 h-1 w-28 rounded-full bg-white/35" aria-hidden="true" />
          </div>
        </div>
      </main>

      {/* Bottom bar */}
      <footer className="relative z-10 w-full border-t border-[#E3C16F]/30 bg-[#0A1222]/90 py-3.5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 text-sm font-medium text-[#E3C16F]">
          <button
            type="button"
            onClick={onNavigateHome}
            className="cursor-pointer transition-colors hover:text-[#FBF0C7] whitespace-nowrap shrink-0"
          >
            Home
          </button>
          <span aria-hidden="true" className="text-white/25">
            |
          </span>
          <span
            aria-current="page"
            className="font-semibold text-[#FBF0C7] whitespace-nowrap shrink-0"
          >
            Start for Free
          </span>
          <span aria-hidden="true" className="text-white/25">
            |
          </span>
          <button
            type="button"
            onClick={onNavigateEnterprise}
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
    </div>
  );
};
