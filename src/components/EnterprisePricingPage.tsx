import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { KodeCrest } from './KodeVisuals';
import enterpriseCabinsWide from '../assets/images/enterprise_cabins_wide_1798286548737.jpg';
import enterpriseCabinsPortrait from '../assets/images/enterprise_cabins_portrait_1798286549414.jpg';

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

const STORAGE_KEY = 'kode_enterprise_inquiries_v1';

interface CabinBubbleProps {
  cabinName: string;
  text: string;
  leftPct: string;
  bubbleBottomPct: number;
  roofPeakBottomPct: number;
  delaySec: number;
  mobileTranslateClass?: string;
  mobilePointerClass?: string;
  size: 'portrait' | 'wide';
  onSelect: (plan: SelectedCabinPlan) => void;
}

const CabinBubble: React.FC<CabinBubbleProps> = ({
  cabinName,
  text,
  leftPct,
  bubbleBottomPct,
  roofPeakBottomPct,
  delaySec,
  mobileTranslateClass = '-translate-x-1/2',
  mobilePointerClass = 'left-1/2',
  size,
  onSelect,
}) => {
  const lineHeightPct = Math.max(2, bubbleBottomPct - roofPeakBottomPct);
  const delayStyle = { '--bubble-delay': `${delaySec}s` } as React.CSSProperties;

  return (
    <>
      {/* Vertical connector line linking roof peak to talking bubble */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-10 -translate-x-1/2 flex flex-col items-center justify-end"
        style={{
          left: leftPct,
          bottom: `${roofPeakBottomPct}%`,
          height: `${lineHeightPct}%`,
        }}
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

      {/* Interactive talking bubble opening the enterprise inquiry popup */}
      <div
        className={`pointer-events-auto absolute z-20 ${mobileTranslateClass}`}
        style={{
          left: leftPct,
          bottom: `${bubbleBottomPct}%`,
        }}
      >
        <button
          type="button"
          onClick={() => onSelect({ cabinName, planLabel: text })}
          aria-label={`Inquire about ${cabinName}: ${text}`}
          className={`animate-kode-bubble-enter group relative block cursor-pointer rounded-2xl border border-[#E3C16F] bg-[#FBF5E6]/95 text-center backdrop-blur-sm transition-colors hover:bg-[#FFF9EB] hover:border-[#F5DE9A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2D98C] ${
            size === 'wide'
              ? 'px-4 py-2.5 shadow-[0_14px_34px_-6px_rgba(0,0,0,0.65),0_0_26px_-6px_rgba(227,193,111,0.48)] hover:shadow-[0_16px_38px_-6px_rgba(0,0,0,0.75),0_0_32px_-4px_rgba(242,217,140,0.7)]'
              : 'px-3 py-2 shadow-[0_12px_30px_-6px_rgba(0,0,0,0.65),0_0_24px_-6px_rgba(227,193,111,0.45)] sm:px-3.5'
          }`}
          style={delayStyle}
        >
          <span
            className={`block font-sans font-semibold leading-tight tracking-tight text-[#0B1324] whitespace-nowrap ${
              size === 'wide' ? 'text-[13.5px]' : 'text-[11.5px] sm:text-[13px]'
            }`}
          >
            {text}
          </span>
          {/* Downward speech bubble pointer meeting the connector line */}
          <span
            aria-hidden="true"
            className={`absolute -bottom-[8px] h-3.5 w-3.5 -translate-x-1/2 rotate-45 border-r border-b border-[#E3C16F] bg-[#FBF5E6] transition-colors group-hover:bg-[#FFF9EB] group-hover:border-[#F5DE9A] ${mobilePointerClass}`}
          />
        </button>
      </div>
    </>
  );
};

export const EnterprisePricingPage: React.FC<EnterprisePricingPageProps> = ({
  onNavigateHome,
  onNavigateStartFree,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<SelectedCabinPlan | null>(null);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [location, setLocation] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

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
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0B1324] text-[#F4F6FA]">
      {/* Full-bleed twilight courtyard background with interactive animated speech bubbles & connector lines */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Portrait / tablet / split-screen plate (3:4) */}
        <div className="absolute inset-0 flex items-end justify-center overflow-hidden lg:hidden">
          <div className="relative aspect-[3/4] min-h-full min-w-full shrink-0">
            <img
              src={enterpriseCabinsPortrait}
              alt=""
              referrerPolicy="no-referrer"
              className="pointer-events-none h-full w-full object-cover select-none"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(7, 13, 27, 0.58) 0%, rgba(10, 18, 36, 0.12) 26%, rgba(10, 18, 36, 0) 76%, rgba(8, 14, 28, 0.65) 100%)',
              }}
            />

            <CabinBubble
              size="portrait"
              cabinName="Natu Kodi Cabin"
              text="Pay-onetime; access-lifetime"
              leftPct="27.5%"
              bubbleBottomPct={42.5}
              roofPeakBottomPct={37.8}
              delaySec={0.12}
              mobileTranslateClass="-translate-x-[32%] sm:-translate-x-1/2"
              mobilePointerClass="left-[32%] sm:left-1/2"
              onSelect={handleOpenPlan}
            />
            <CabinBubble
              size="portrait"
              cabinName="Sonali Cabin"
              text="Pay Monthly- Use Unlimitedly"
              leftPct="52%"
              bubbleBottomPct={50.5}
              roofPeakBottomPct={38.2}
              delaySec={0.32}
              onSelect={handleOpenPlan}
            />
            <CabinBubble
              size="portrait"
              cabinName="Boilers Cabin"
              text="Pay Annually- Use Unlimitedly"
              leftPct="81.5%"
              bubbleBottomPct={42.5}
              roofPeakBottomPct={38.2}
              delaySec={0.52}
              mobileTranslateClass="-translate-x-[74%] sm:-translate-x-1/2"
              mobilePointerClass="left-[74%] sm:left-1/2"
              onSelect={handleOpenPlan}
            />
          </div>
        </div>

        {/* Widescreen desktop plate (16:9) */}
        <div className="hidden lg:flex absolute inset-0 items-end justify-center overflow-hidden">
          <div className="relative aspect-[16/9] min-h-full min-w-full shrink-0">
            <img
              src={enterpriseCabinsWide}
              alt=""
              referrerPolicy="no-referrer"
              className="pointer-events-none h-full w-full object-cover select-none"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(7, 13, 27, 0.58) 0%, rgba(10, 18, 36, 0.12) 26%, rgba(10, 18, 36, 0) 76%, rgba(8, 14, 28, 0.65) 100%)',
              }}
            />

            <CabinBubble
              size="wide"
              cabinName="Natu Kodi Cabin"
              text="Pay-onetime; access-lifetime"
              leftPct="38%"
              bubbleBottomPct={45}
              roofPeakBottomPct={40.4}
              delaySec={0.12}
              onSelect={handleOpenPlan}
            />
            <CabinBubble
              size="wide"
              cabinName="Sonali Cabin"
              text="Pay Monthly- Use Unlimitedly"
              leftPct="50.5%"
              bubbleBottomPct={52.5}
              roofPeakBottomPct={40.8}
              delaySec={0.32}
              onSelect={handleOpenPlan}
            />
            <CabinBubble
              size="wide"
              cabinName="Boilers Cabin"
              text="Pay Annually- Use Unlimitedly"
              leftPct="65.5%"
              bubbleBottomPct={44.5}
              roofPeakBottomPct={39.9}
              delaySec={0.52}
              onSelect={handleOpenPlan}
            />
          </div>
        </div>
      </div>

      {/* Top centered KODE logo lockup matching the mockup */}
      <header className="relative z-10 flex w-full justify-center px-6 pt-7 sm:pt-9">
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

      {/* Bottom bar */}
      <footer className="relative z-10 w-full border-t border-[#E3C16F]/30 bg-[#0A1222]/85 py-3.5 backdrop-blur-sm">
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
