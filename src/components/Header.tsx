import React, { useEffect, useState } from 'react';

interface HeaderProps {
  onStartFree: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onStartFree }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-white/10 bg-[#0B1324]/92 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
        {/* Zone 1: Single-element display wordmark */}
        <a
          href="#top"
          className="font-serif text-xl font-semibold tracking-[0.18em] text-[#E3C16F] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
        >
          KODE
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 text-sm font-medium text-[#C9D3E6] md:flex">
          <a
            href="#how-it-works"
            className="transition-colors hover:text-white hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <a
            href="#kode-pillars"
            className="transition-colors hover:text-white hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
          >
            KODE Pillars
          </a>
          <a
            href="#live-ledger"
            className="transition-colors hover:text-white hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
          >
            Live Ledger
          </a>
          <a
            href="#pricing"
            className="transition-colors hover:text-white hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0"
          >
            Pricing
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartFree}
            className="cursor-pointer rounded-lg bg-[#E3C16F] px-4 py-2 text-sm font-semibold text-[#0B1324] transition-colors hover:bg-[#F2D98C] whitespace-nowrap shrink-0"
          >
            Start for Free
          </button>
        </div>
      </div>
    </header>
  );
};
