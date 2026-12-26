import React from 'react';
import dawnSkylineWide from '../assets/images/dawn_city_rooster_bg_1798285693567.jpg';
import dawnSkylinePortrait from '../assets/images/dawn_city_rooster_portrait_1798285868342.jpg';

interface KodeCrestProps {
  className?: string;
}

const KODE_LOGO_SRC = '/assets/aistudio/logo_42006c4a.jpg';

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
 * Full-bleed twilight-to-dawn city skyline background kept clean and seamless
 * with a clickable hitbox over the rooster to replay the crow audio.
 */
export const DawnSkylineBackdrop: React.FC<DawnSkylineBackdropProps> = ({
  onRoosterClick,
}) => {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0B1324]"
      aria-hidden="true"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #091122 0%, #14213A 45%, #0B1324 100%)',
      }}
    >
      {/* Portrait / tablet / split-screen plate (3:4) */}
      <div className="absolute inset-0 flex items-end justify-center overflow-hidden lg:hidden">
        <div className="relative aspect-[3/4] min-h-full min-w-full shrink-0">
          <img
            src={dawnSkylinePortrait}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover select-none"
          />

          {onRoosterClick && (
            <button
              type="button"
              onClick={onRoosterClick}
              aria-label="Play rooster crow sound"
              title="Play rooster crow"
              className="pointer-events-auto absolute z-20 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#E3C16F]"
              style={{ left: '74%', bottom: '18%', width: '24%', height: '24%' }}
            />
          )}
        </div>
      </div>

      {/* Widescreen desktop plate (16:9) */}
      <div className="hidden lg:flex absolute inset-0 items-end justify-center overflow-hidden">
        <div className="relative aspect-[16/9] min-h-full min-w-full shrink-0">
          <img
            src={dawnSkylineWide}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover select-none"
          />

          {onRoosterClick && (
            <button
              type="button"
              onClick={onRoosterClick}
              aria-label="Play rooster crow sound"
              title="Play rooster crow"
              className="pointer-events-auto absolute z-20 cursor-pointer rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-[#E3C16F]"
              style={{ left: '75.5%', bottom: '14%', width: '14.5%', height: '31%' }}
            />
          )}
        </div>
      </div>

      {/* Static light edge-only scrim */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(8, 14, 29, 0.52) 0%, rgba(10, 18, 36, 0.14) 26%, rgba(10, 18, 36, 0) 68%, rgba(8, 14, 28, 0.42) 88%, rgba(8, 14, 28, 0.82) 100%)',
        }}
      />
    </div>
  );
};
