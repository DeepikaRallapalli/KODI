import React, { useEffect, useRef, useState } from 'react';
import { Check, Volume2, VolumeX, X } from 'lucide-react';
import { KodeCrest } from './KodeVisuals';

const ENTERPRISE_BG_VIDEO_SRC = '/assets/aistudio/gemini_generated_video_dbba5600_dd2fdce5.mp4';
const VIDEO_ASPECT = 1280 / 720;
const OBJECT_POS_X = 0.5;
const OBJECT_POS_Y = 0.25;

interface EnterprisePricingPageProps {
  onNavigateHome: () => void;
  onNavigateStartFree: () => void;
}

interface SelectedCabinPlan {
  cabinName: string;
  planLabel: string;
}

interface InquiryRecord {
  id: string;
  cabinName: string;
  planLabel: string;
  name: string;
  company: string;
  designation: string;
  location: string;
  email: string;
  phone: string;
  submittedAt: string;
}

interface CabinConfig {
  id: 'natu' | 'sonali' | 'boilers';
  cabinName: string;
  text: string;
  delaySec: number;
  lineOffsetPx: number;
  pinNumber: number;
}

const CABINS: CabinConfig[] = [
  {
    id: 'natu',
    cabinName: 'Natu Kodi Cabin',
    text: 'Pay-onetime; access-lifetime',
    delaySec: 0.12,
    lineOffsetPx: 44,
    pinNumber: 1,
  },
  {
    id: 'sonali',
    cabinName: 'Sonali Cabin',
    text: 'Pay Monthly- Use Unlimitedly',
    delaySec: 0.32,
    lineOffsetPx: 66,
    pinNumber: 2,
  },
  {
    id: 'boilers',
    cabinName: 'Boilers Cabin',
    text: 'Pay Annually- Use Unlimitedly',
    delaySec: 0.52,
    lineOffsetPx: 44,
    pinNumber: 3,
  },
];

// Measured roof-peak coordinates (%) across the 10s camera tilt in gemini_generated_video_dbba5600_dd2fdce5.mp4
// Format: [timeSec, natuX, natuYTop, sonaliX, sonaliYTop, boilersX, boilersYTop]
const TRACK_KEYFRAMES: ReadonlyArray<
  readonly [number, number, number, number, number, number, number]
> = [
  [0.0, 30.8, 78.8, 51.8, 80.2, 81.5, 78.2],
  [1.0, 30.6, 64.5, 51.6, 66.2, 82.3, 64.0],
  [2.0, 30.5, 47.4, 51.5, 49.0, 83.0, 47.0],
  [3.0, 30.0, 30.2, 51.4, 32.5, 83.7, 30.0],
  [4.0, 29.4, 24.4, 51.3, 27.0, 83.8, 24.4],
  [5.0, 28.5, 18.0, 51.3, 20.5, 83.8, 18.0],
  [10.2, 28.0, 18.0, 51.3, 20.5, 83.8, 18.0],
];

function sampleCabinCoords(timeSec: number) {
  const clamped = Math.max(0, Math.min(timeSec, 10.2));
  let i = 0;
  while (i < TRACK_KEYFRAMES.length - 2 && clamped > TRACK_KEYFRAMES[i + 1][0]) {
    i += 1;
  }
  const a = TRACK_KEYFRAMES[i];
  const b = TRACK_KEYFRAMES[i + 1];
  const span = Math.max(0.001, b[0] - a[0]);
  const t = Math.max(0, Math.min(1, (clamped - a[0]) / span));
  const lerp = (v1: number, v2: number) => v1 + (v2 - v1) * t;
  return {
    natu: { x: lerp(a[1], b[1]), y: lerp(a[2], b[2]) },
    sonali: { x: lerp(a[3], b[3]), y: lerp(a[4], b[4]) },
    boilers: { x: lerp(a[5], b[5]), y: lerp(a[6], b[6]) },
  };
}

// Convert normalized video coordinates (0..1) into pixel positions inside an object-cover container.
function mapVideoPointToContainer(
  nx: number,
  ny: number,
  containerW: number,
  containerH: number,
) {
  const containerAR = containerW / Math.max(1, containerH);
  let renderW: number;
  let renderH: number;
  let offsetX: number;
  let offsetY: number;

  if (containerAR > VIDEO_ASPECT) {
    renderW = containerW;
    renderH = containerW / VIDEO_ASPECT;
    offsetX = 0;
    offsetY = (containerH - renderH) * OBJECT_POS_Y;
  } else {
    renderH = containerH;
    renderW = containerH * VIDEO_ASPECT;
    offsetX = (containerW - renderW) * OBJECT_POS_X;
    offsetY = 0;
  }

  return {
    x: offsetX + nx * renderW,
    y: offsetY + ny * renderH,
  };
}

const STORAGE_KEY = 'kode_enterprise_inquiries_v1';

export const EnterprisePricingPage: React.FC<EnterprisePricingPageProps> = ({
  onNavigateHome,
  onNavigateStartFree,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const desktopBubbleRefs = useRef<Record<CabinConfig['id'], HTMLDivElement | null>>({
    natu: null,
    sonali: null,
    boilers: null,
  });
  const desktopLineRefs = useRef<Record<CabinConfig['id'], HTMLDivElement | null>>({
    natu: null,
    sonali: null,
    boilers: null,
  });
  const mobilePinRefs = useRef<Record<CabinConfig['id'], HTMLButtonElement | null>>({
    natu: null,
    sonali: null,
    boilers: null,
  });

  const [isMuted, setIsMuted] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SelectedCabinPlan | null>(null);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [location, setLocation] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Attempt unmuted autoplay first; gracefully fall back to muted autoplay if blocked.
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    vid.muted = false;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsMuted(false);
        })
        .catch(() => {
          vid.muted = true;
          setIsMuted(true);
          vid.play().catch(() => {});
        });
    }
  }, []);

  // Track each cabin's roof peak on the full-bleed object-cover background video at 60fps.
  useEffect(() => {
    let rafId = 0;

    const syncPositions = () => {
      const stage = stageRef.current;
      const vid = videoRef.current;
      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        const headerBottom = headerRef.current ? headerRef.current.getBoundingClientRect().bottom : 80;
        const minBubbleTop = headerBottom + 8;
        const t = vid ? vid.currentTime : 5.0;
        const coords = sampleCabinCoords(t);

        CABINS.forEach((cabin) => {
          const raw = coords[cabin.id];
          const roof = mapVideoPointToContainer(raw.x / 100, raw.y / 100, w, h);

          // Desktop floating talking bubble & vertical gold connector line
          const bubbleEl = desktopBubbleRefs.current[cabin.id];
          const lineEl = desktopLineRefs.current[cabin.id];
          const bubbleHeight = bubbleEl ? bubbleEl.offsetHeight : 38;
          const bubbleWidth = bubbleEl ? bubbleEl.offsetWidth : 210;

          // Keep bubble above the roof peak while preventing overlap with the top KODE logo
          const desiredBubbleBottom = roof.y - cabin.lineOffsetPx;
          const bubbleTop = Math.max(minBubbleTop, desiredBubbleBottom - bubbleHeight);
          const actualBubbleBottom = bubbleTop + bubbleHeight;
          const lineHeight = Math.max(10, roof.y - actualBubbleBottom);

          // Clamp bubble horizontally inside viewport edges so long text never clips
          const halfW = bubbleWidth / 2;
          const clampedBubbleX = Math.max(halfW + 16, Math.min(w - halfW - 16, roof.x));

          if (bubbleEl) {
            bubbleEl.style.left = `${clampedBubbleX.toFixed(1)}px`;
            bubbleEl.style.top = `${bubbleTop.toFixed(1)}px`;
          }

          if (lineEl) {
            lineEl.style.left = `${roof.x.toFixed(1)}px`;
            lineEl.style.top = `${actualBubbleBottom.toFixed(1)}px`;
            lineEl.style.height = `${lineHeight.toFixed(1)}px`;
          }

          // Mobile numbered roof pin (hidden gracefully if cropped outside narrow screen)
          const pinEl = mobilePinRefs.current[cabin.id];
          if (pinEl) {
            const visible = roof.x >= 18 && roof.x <= w - 18 && roof.y >= headerBottom + 18 && roof.y <= h - 90;
            pinEl.style.left = `${roof.x.toFixed(1)}px`;
            pinEl.style.top = `${roof.y.toFixed(1)}px`;
            pinEl.style.opacity = visible ? '1' : '0';
            pinEl.style.pointerEvents = visible ? 'auto' : 'none';
          }
        });
      }

      rafId = window.requestAnimationFrame(syncPositions);
    };

    rafId = window.requestAnimationFrame(syncPositions);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handleToggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const nextMuted = !vid.muted;
    vid.muted = nextMuted;
    setIsMuted(nextMuted);
    if (vid.paused) {
      vid.play().catch(() => {});
    }
  };

  const closeModal = () => {
    setSelectedPlan(null);
    setErrorMsg('');
    setSubmitted(false);
  };

  useEffect(() => {
    if (!selectedPlan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPlan]);

  const handleOpenPlan = (plan: SelectedCabinPlan) => {
    setSelectedPlan(plan);
    setErrorMsg('');
    setSubmitted(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    const trimmedName = name.trim();
    const trimmedCompany = company.trim();
    const trimmedDesignation = designation.trim();
    const trimmedLocation = location.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!trimmedCompany) {
      setErrorMsg('Please enter your company name.');
      return;
    }
    if (!trimmedDesignation) {
      setErrorMsg('Please enter your designation.');
      return;
    }
    if (!trimmedLocation) {
      setErrorMsg('Please enter your location.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }

    const record: InquiryRecord = {
      id: `inq-${Date.now()}`,
      cabinName: selectedPlan.cabinName,
      planLabel: selectedPlan.planLabel,
      name: trimmedName,
      company: trimmedCompany,
      designation: trimmedDesignation,
      location: trimmedLocation,
      email: trimmedEmail,
      phone: trimmedPhone,
      submittedAt: new Date().toISOString(),
    };

    try {
      const existingRaw = window.localStorage.getItem(STORAGE_KEY);
      const existing = existingRaw ? (JSON.parse(existingRaw) as InquiryRecord[]) : [];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...existing]));
    } catch {
      // Ignore storage errors
    }

    setErrorMsg('');
    setSubmitted(true);
  };

  return (
    <div
      ref={stageRef}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0B1324] text-[#F4F6FA]"
    >
      {/* Full-bleed background video covering the entire page */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          src={ENTERPRISE_BG_VIDEO_SRC}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          preload="auto"
          className="h-full w-full object-cover object-[50%_25%] select-none"
        />
        {/* Subtle top & bottom twilight gradient scrims keeping the logo and footer sharp */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(7, 13, 27, 0.56) 0%, rgba(10, 18, 36, 0.14) 22%, rgba(10, 18, 36, 0) 74%, rgba(8, 14, 28, 0.62) 100%)',
          }}
        />
      </div>

      {/* Desktop interactive talking bubbles & connector lines synced directly to the background video */}
      <div className="pointer-events-none hidden lg:block absolute inset-0 z-10 overflow-hidden">
        {CABINS.map((cabin) => {
          const delayStyle = { '--bubble-delay': `${cabin.delaySec}s` } as React.CSSProperties;

          return (
            <React.Fragment key={cabin.id}>
              <div
                ref={(el) => {
                  desktopLineRefs.current[cabin.id] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 flex flex-col items-center justify-end"
              >
                <span
                  className="animate-kode-line-enter w-[1.5px] flex-1 bg-gradient-to-b from-[#E3C16F] via-[#F2D98C] to-[#E3C16F]/85 shadow-[0_0_8px_rgba(227,193,111,0.65)]"
                  style={delayStyle}
                />
                <span
                  className="animate-kode-dot-pulse h-2 w-2 shrink-0 rounded-full bg-[#F5DE9A] ring-2 ring-[#E3C16F]/45 shadow-[0_0_10px_rgba(242,217,140,0.85)]"
                  style={delayStyle}
                />
              </div>

              <div
                ref={(el) => {
                  desktopBubbleRefs.current[cabin.id] = el;
                }}
                className="pointer-events-auto absolute z-20 -translate-x-1/2"
              >
                <button
                  type="button"
                  onClick={() => handleOpenPlan({ cabinName: cabin.cabinName, planLabel: cabin.text })}
                  aria-label={`Inquire about ${cabin.cabinName}: ${cabin.text}`}
                  className="animate-kode-bubble-enter group relative block cursor-pointer rounded-2xl border border-[#E3C16F] bg-[#FBF5E6]/95 px-4 py-2 text-center backdrop-blur-sm shadow-[0_14px_34px_-6px_rgba(0,0,0,0.65),0_0_26px_-6px_rgba(227,193,111,0.48)] transition-colors hover:bg-[#FFF9EB] hover:border-[#F5DE9A] hover:shadow-[0_16px_38px_-6px_rgba(0,0,0,0.75),0_0_32px_-4px_rgba(242,217,140,0.7)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2D98C]"
                  style={delayStyle}
                >
                  <span className="block font-sans text-[13.5px] font-semibold leading-tight tracking-tight text-[#0B1324] whitespace-nowrap">
                    {cabin.text}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-[#E3C16F] bg-[#FBF5E6] transition-colors group-hover:bg-[#FFF9EB] group-hover:border-[#F5DE9A]"
                  />
                </button>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile / tablet numbered roof pins on the background video */}
      <div className="pointer-events-none lg:hidden absolute inset-0 z-10 overflow-hidden">
        {CABINS.map((cabin) => (
          <button
            key={cabin.id}
            ref={(el) => {
              mobilePinRefs.current[cabin.id] = el;
            }}
            type="button"
            onClick={() => handleOpenPlan({ cabinName: cabin.cabinName, planLabel: cabin.text })}
            aria-label={`Inquire about ${cabin.cabinName}: ${cabin.text}`}
            className="absolute flex h-7 w-7 -translate-x-1/2 -translate-y-full cursor-pointer items-center justify-center rounded-full border border-[#F5DE9A] bg-[#0B1324]/85 text-xs font-semibold text-[#F5DE9A] shadow-[0_0_12px_rgba(227,193,111,0.75)] backdrop-blur-sm transition-opacity"
            style={{ opacity: 0 }}
          >
            {cabin.pinNumber}
          </button>
        ))}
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

      {/* Top centered KODE logo lockup */}
      <header ref={headerRef} className="relative z-20 flex w-full justify-center px-6 pt-4 sm:pt-5">
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="Back to KODE home"
          className="flex cursor-pointer items-center gap-3 transition-opacity hover:opacity-90"
        >
          <KodeCrest className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
          <div className="text-left">
            <div className="font-serif text-[24px] font-semibold leading-none tracking-[0.22em] text-[#E3C16F] sm:text-[26px]">
              KODE
            </div>
            <div className="mt-0.5 text-[9.5px] font-medium tracking-[0.22em] text-[#D8DFEC]">
              BRAND MANAGER DAY JOURNAL
            </div>
          </div>
        </button>
      </header>

      {/* Mobile / tablet tappable pricing cards docked cleanly over the bottom of the background video */}
      <div className="relative z-20 mt-auto grid w-full max-w-md grid-cols-1 gap-2.5 self-center px-5 pb-5 sm:max-w-lg lg:hidden">
        {CABINS.map((cabin) => (
          <button
            key={cabin.id}
            type="button"
            onClick={() => handleOpenPlan({ cabinName: cabin.cabinName, planLabel: cabin.text })}
            className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#E3C16F] bg-[#FBF5E6]/92 px-4 py-2.5 text-left shadow-[0_12px_28px_-8px_rgba(0,0,0,0.7)] backdrop-blur-sm transition-colors hover:bg-[#FFF9EB]"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1324] text-xs font-semibold text-[#F2D98C]">
              {cabin.pinNumber}
            </span>
            <span className="min-w-0">
              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#5D4C20]">
                {cabin.cabinName}
              </span>
              <span className="block text-[13.5px] font-semibold leading-tight text-[#0B1324]">
                {cabin.text}
              </span>
            </span>
          </button>
        ))}
      </div>

      {/* Bottom bar */}
      <footer className="relative z-20 w-full border-t border-[#E3C16F]/30 bg-[#0A1222]/85 py-3.5 backdrop-blur-sm">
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
          <button
            type="button"
            onClick={onNavigateStartFree}
            className="cursor-pointer transition-colors hover:text-[#FBF0C7] whitespace-nowrap shrink-0"
          >
            Start for Free
          </button>
          <span aria-hidden="true" className="text-white/25">
            |
          </span>
          <span
            aria-current="page"
            className="font-semibold text-[#FBF0C7] whitespace-nowrap shrink-0"
          >
            Enterprise Pricing
          </span>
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

      {/* Lead-Capture Modal Popup triggered by clicking any talking bubble */}
      {selectedPlan && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="enterprise-inquiry-title"
          onClick={closeModal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B16]/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl border border-[#E3C16F]/40 bg-[#0F1B31] p-6 shadow-[0_28px_80px_-12px_rgba(0,0,0,0.85)] sm:p-7"
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close popup"
              className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-[#B8C5DF] transition-colors hover:border-white/25 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {submitted ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E3C16F]/15 text-[#F2D98C] ring-1 ring-[#E3C16F]/35">
                  <Check className="h-6 w-6" />
                </div>
                <h2
                  id="enterprise-inquiry-title"
                  className="mt-4 font-serif text-2xl font-semibold text-white"
                >
                  Request Received
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD6EA]">
                  Thank you, <span className="font-medium text-white">{name}</span>. We saved your
                  inquiry for <span className="text-[#F2D98C]">{selectedPlan.cabinName}</span> (
                  {selectedPlan.planLabel}). Our team will reach out to{' '}
                  <span className="font-medium text-white">{email}</span> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setName('');
                    setCompany('');
                    setDesignation('');
                    setLocation('');
                    setEmail('');
                    setPhone('');
                    closeModal();
                  }}
                  className="mt-6 cursor-pointer rounded-lg bg-[#E3C16F] px-6 py-2.5 text-sm font-semibold text-[#0B1324] transition-colors hover:bg-[#F2D98C]"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="pr-10">
                  <p className="text-xs font-medium text-[#E3C16F]">
                    {selectedPlan.cabinName} · {selectedPlan.planLabel}
                  </p>
                  <h2
                    id="enterprise-inquiry-title"
                    className="mt-1 font-serif text-2xl font-semibold text-white"
                  >
                    Enterprise Inquiry
                  </h2>
                  <p className="mt-1 text-sm text-[#B8C5DF]">
                    Share your details and our team will contact you with pricing and setup options.
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-name" className="block text-xs font-medium text-[#CBD6EA]">
                        Name
                      </label>
                      <input
                        id="inq-name"
                        type="text"
                        autoFocus
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#091224] px-3.5 py-2.5 text-sm text-white placeholder-[#6D80A2] focus:border-[#E3C16F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inq-company"
                        className="block text-xs font-medium text-[#CBD6EA]"
                      >
                        Company
                      </label>
                      <input
                        id="inq-company"
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Organization name"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#091224] px-3.5 py-2.5 text-sm text-white placeholder-[#6D80A2] focus:border-[#E3C16F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inq-designation"
                        className="block text-xs font-medium text-[#CBD6EA]"
                      >
                        Designation
                      </label>
                      <input
                        id="inq-designation"
                        type="text"
                        required
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        placeholder="e.g., Brand Manager"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#091224] px-3.5 py-2.5 text-sm text-white placeholder-[#6D80A2] focus:border-[#E3C16F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inq-location"
                        className="block text-xs font-medium text-[#CBD6EA]"
                      >
                        Location
                      </label>
                      <input
                        id="inq-location"
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="City, Country"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#091224] px-3.5 py-2.5 text-sm text-white placeholder-[#6D80A2] focus:border-[#E3C16F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="inq-email" className="block text-xs font-medium text-[#CBD6EA]">
                        Email ID
                      </label>
                      <input
                        id="inq-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#091224] px-3.5 py-2.5 text-sm text-white placeholder-[#6D80A2] focus:border-[#E3C16F] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="inq-phone" className="block text-xs font-medium text-[#CBD6EA]">
                        Phone Number
                      </label>
                      <input
                        id="inq-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#091224] px-3.5 py-2.5 text-sm text-white placeholder-[#6D80A2] focus:border-[#E3C16F] focus:outline-none"
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-[#F59A8B]">
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="cursor-pointer rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-[#CBD6EA] transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="cursor-pointer rounded-lg bg-[#E3C16F] px-5 py-2.5 text-sm font-semibold text-[#0B1324] transition-colors hover:bg-[#F2D98C]"
                    >
                      Submit Request
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
