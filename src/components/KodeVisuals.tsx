import React, { useEffect, useRef } from 'react';
import dawnSkylineWide from '../assets/images/dawn_city_rooster_bg_1798285693567.jpg';

interface KodeCrestProps {
  className?: string;
}

const KODE_LOGO_SRC = '/assets/aistudio/logo_42006c4a.jpg';
const BG_VIDEO_SRC = '/assets/aistudio/gemini_generated_video_2339b737_143ca00d.mp4';

/**
 * Displays the official KODE rounded-square gold rooster-K emblem
 * directly from the uploaded logo asset.
 */
export const KodeCrest: React.FC<KodeCrestProps> = ({ className = 'w-11 h-11' }) => (
  <span
    className={`relative inline-block overflow-hidden rounded-[22%] bg-[#0D1A33] shadow-[0_6px_18px_-4px_rgba(0,0,0,0.55)] ring-1 ring-[#E3C16F]/45 ${className}`}
  >
    <img
      src={KODE_LOGO_SRC}
      alt="KODE logo"
      referrerPolicy="no-referrer"
      className="pointer-events-none absolute max-w-none select-none"
      style={{
        width: '250%',
        height: 'auto',
        left: '-75%',
        top: '-127%',
      }}
    />
  </span>
);

interface DawnSkylineBackdropProps {
  isRecording: boolean;
  onRoosterClick?: () => void;
}

/**
 * Full-bleed twilight-to-dawn city skyline backdrop powered by the user's
 * animated crowing-rooster video (seamless edge-blended on widescreen desktops,
 * full-bleed on portrait/mobile viewports).
 */
export const DawnSkylineBackdrop: React.FC<DawnSkylineBackdropProps> = ({
  isRecording,
  onRoosterClick,
}) => {
  const portraitVideoRef = useRef<HTMLVideoElement | null>(null);
  const wideVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const syncPlay = (video: HTMLVideoElement | null) => {
      if (!video) return;
      const p = video.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    };
    syncPlay(portraitVideoRef.current);
    syncPlay(wideVideoRef.current);
  }, []);

  const handleRoosterReplay = () => {
    if (portraitVideoRef.current) {
      portraitVideoRef.current.currentTime = 0;
      portraitVideoRef.current.play().catch(() => {});
    }
    if (wideVideoRef.current) {
      wideVideoRef.current.currentTime = 0;
      wideVideoRef.current.play().catch(() => {});
    }
    onRoosterClick?.();
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0B1324]"
      aria-hidden="true"
      data-crowing={isRecording ? 'true' : 'false'}
      style={{
        backgroundImage:
          'linear-gradient(180deg, #091122 0%, #14213A 45%, #0B1324 100%)',
      }}
    >
      {/* Portrait / tablet / narrow viewport: full-bleed animated background video */}
      <div className="absolute inset-0 overflow-hidden lg:hidden">
        <video
          ref={portraitVideoRef}
          src={BG_VIDEO_SRC}
          poster={dawnSkylineWide}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="h-[107%] w-full object-cover object-[center_top] select-none"
        />

        {onRoosterClick && (
          <button
            type="button"
            onClick={handleRoosterReplay}
            aria-label="Play rooster crow sound"
            title="Play rooster crow"
            className="pointer-events-auto absolute z-20 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#E3C16F]"
            style={{ right: '4%', bottom: '18%', width: '36%', height: '30%' }}
          />
        )}
      </div>

      {/* Widescreen desktop: matching twilight skyline plate on the left, feathered animated rooster video on the right */}
      <div className="hidden lg:block absolute inset-0 overflow-hidden">
        {/* Static matching twilight city base filling left side cleanly */}
        <img
          src={dawnSkylineWide}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[left_bottom] select-none"
        />

        {/* Slight darkening tint over the static right-side rooster before feathered video blends over it */}
        <div
          className="absolute inset-y-0 right-0 w-[56%]"
          style={{
            background:
              'linear-gradient(90deg, rgba(11, 19, 36, 0) 0%, rgba(11, 19, 36, 0.72) 28%, rgba(11, 19, 36, 0.96) 55%, rgba(11, 19, 36, 1) 100%)',
          }}
        />

        {/* Seamless full-height vertical video anchored cleanly on the right */}
        <div
          className="absolute right-0 bottom-[-6%] top-0 flex justify-end overflow-hidden"
          style={{
            width: '54%',
            maxWidth: '720px',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 14%, #000 32%, #000 100%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 14%, #000 32%, #000 100%)',
          }}
        >
          <video
            ref={wideVideoRef}
            src={BG_VIDEO_SRC}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="h-full w-full object-cover object-[right_center] select-none"
          />
        </div>

        {onRoosterClick && (
          <button
            type="button"
            onClick={handleRoosterReplay}
            aria-label="Play rooster crow sound"
            title="Play rooster crow"
            className="pointer-events-auto absolute z-20 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#E3C16F]"
            style={{ right: '4%', bottom: '16%', width: '20%', height: '38%' }}
          />
        )}
      </div>

      {/* Subtle top & bottom edge contrast scrims (also cleanly conceals bottom corner sparkle) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(8, 14, 29, 0.56) 0%, rgba(10, 18, 36, 0.14) 24%, rgba(10, 18, 36, 0) 70%, rgba(8, 14, 28, 0.48) 88%, rgba(8, 14, 28, 0.94) 100%)',
        }}
      />
    </div>
  );
};
