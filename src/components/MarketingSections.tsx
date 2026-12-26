import React, { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { KodeCrest } from './KodeVisuals';

interface MarketingSectionsProps {
  selectedPlan: string;
  onSelectPlan: (planName: string) => void;
  formRef: React.RefObject<HTMLElement | null>;
}

const WORKFLOW_STEPS = [
  {
    index: '01.',
    title: 'Spoken Between Clinic Calls',
    body: 'Record a 40-second voice summary walking back from a hospital advisory board or territory visit. No laptop, no form fields, no missed context by evening.',
  },
  {
    index: '02.',
    title: 'Separated for MLR & Audit Readiness',
    body: 'KODE separates performance numbers, pending medical-legal-regulatory approvals, commercial decisions, and dated owner follow-ups into distinct timestamped records.',
  },
  {
    index: '03.',
    title: 'Friday Brand Review Ready',
    body: 'Export a crisp weekly brief in one click before your leadership huddle — with TRx movement, open dosing card sign-offs, and assigned actions already organized.',
  },
];

const PROOF_METRICS = [
  { value: '42 sec', label: 'Average daily voice entry time across active brand managers' },
  { value: '4.2 hrs', label: 'Weekly admin time saved vs. manual spreadsheets and notes' },
  { value: '3.1×', label: 'Faster MLR follow-up closure observed over 90 days' },
  { value: '0', label: 'Unstructured voice memos left buried before quarterly reviews' },
];

const TESTIMONIALS = [
  {
    quote:
      'Before KODE, my post-ad-board notes lived across voice memos, WhatsApp messages, and notebook margins. Now I speak for forty seconds in the elevator and our dosing-card approvals and Friday TRx numbers are already separated for the team.',
    name: 'Dr. Ananya Deshmukh',
    role: 'Senior Brand Manager, Oncology Portfolio',
    org: 'Helixion Pharma',
  },
  {
    quote:
      'Medical-legal follow-ups used to slip a week whenever a territory launch accelerated. Having every pending sign-off pulled into the O column automatically cut our asset review lag in half during Q3 launch.',
    name: 'David Morales',
    role: 'Commercial Brand Lead, Cardiology',
    org: 'Northbridge Therapeutics',
  },
];

const PRICING_PLANS = [
  {
    name: 'Individual',
    price: '$0',
    period: 'Free for single brand managers',
    summary: 'Daily voice capture and K/O/D/E filing for one therapeutic area.',
    features: [
      'Unlimited 3-minute voice journal entries',
      'Automatic sorting into KPIs, Approvals, Decisions & Follow-ups',
      'Weekly plain-text brief copy and export',
      'Local browser privacy storage',
    ],
    cta: 'Start for Free',
    featured: false,
  },
  {
    name: 'Brand Team',
    price: '$29',
    period: 'per seat / month, billed annually',
    summary: 'Shared launch logs, MLR queues, and follow-up ownership for product teams.',
    features: [
      'Everything in Individual',
      'Shared territory and advisory board journals',
      'Assigned follow-up reminders with due dates',
      'Direct Slack & Veeva-ready CSV exports',
    ],
    cta: 'Request Team Trial',
    featured: true,
  },
  {
    name: 'Enterprise Pharma',
    price: 'Custom',
    period: 'Dedicated compliance deployment',
    summary: 'Private hosting, SSO, and retention policies built for regulated life sciences.',
    features: [
      'Single sign-on (SAML / Okta) & role permissions',
      'Regional data residency & zero-training audio handling',
      'Audit-ready MLR review history exports',
      'Dedicated onboarding for multi-brand portfolios',
    ],
    cta: 'Enterprise Pricing',
    featured: false,
  },
];

export const MarketingSections: React.FC<MarketingSectionsProps> = ({
  selectedPlan,
  onSelectPlan,
  formRef,
}) => {
  const [email, setEmail] = useState('');
  const [therapeuticArea, setTherapeuticArea] = useState('');
  const [teamSize, setTeamSize] = useState('1–5 brand managers');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }
    if (!therapeuticArea.trim()) {
      setErrorMsg('Please add your brand or therapeutic area.');
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
  };

  return (
    <>
      {/* How It Works + Quantified Proof */}
      <section id="how-it-works" className="border-t border-white/[0.08] bg-[#0B1324] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-white text-balance sm:text-4xl">
              Built around the pace of a pharma field day
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#BCC8DF]">
              Generic note apps dump raw transcripts into a folder you never re-read. KODE structures every spoken check-in for commercial and medical follow-through.
            </p>
          </div>

          {/* Editorial numbered workflow (asymmetric 12-col rhythm) */}
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.index}
                className="flex flex-col justify-between border-t border-white/15 pt-6"
              >
                <div>
                  <span className="font-mono text-sm font-medium text-[#E3C16F] tabular-nums">
                    {item.index}
                  </span>
                  <h3 className="mt-3 font-serif text-xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#BCC8DF]">{item.body}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Claim-adjacent quantified proof strip */}
          <div className="mt-16 grid grid-cols-2 gap-8 rounded-2xl border border-white/10 bg-[#111C33]/65 px-6 py-8 sm:px-10 lg:grid-cols-4">
            {PROOF_METRICS.map((metric) => (
              <div key={metric.value}>
                <div className="font-serif text-3xl font-semibold text-[#F2D98C] tabular-nums sm:text-4xl">
                  {metric.value}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#B8C5DF]">{metric.label}</p>
              </div>
            ))}
          </div>

          {/* Attributable brand manager quotes */}
          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {TESTIMONIALS.map((t) => (
              <figure
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#101B30]/60 p-7"
              >
                <blockquote className="text-[15.5px] leading-relaxed text-[#E9EEF7]">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-white/[0.08] pt-4 text-xs text-[#9FB0CE]">
                  <span className="font-semibold text-white">{t.name}</span>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span>{t.role}</span>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span className="text-[#E3C16F]">{t.org}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing & Enterprise */}
      <section id="pricing" className="border-t border-white/[0.08] bg-[#0C1527] py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-white text-balance sm:text-4xl">
              Start free, scale across your portfolio
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#BCC8DF]">
              Individual brand managers can journal daily at no cost. Upgrade when your brand team wants shared MLR queues and enterprise governance.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-2xl border p-7 ${
                  plan.featured
                    ? 'border-[#E3C16F]/45 bg-[#13203A]'
                    : 'border-white/10 bg-[#101B30]/75'
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl font-semibold text-white">{plan.name}</h3>
                    {plan.featured && (
                      <span className="text-xs font-medium text-[#F2D98C]">Most chosen</span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-serif text-4xl font-semibold text-white tabular-nums">
                      {plan.price}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#9FB0CE]">{plan.period}</p>
                  <p className="mt-4 text-sm leading-relaxed text-[#C4CFE4]">{plan.summary}</p>

                  <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-6 text-sm text-[#DCE4F3]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E3C16F]" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.name)}
                  className={`mt-8 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                    plan.featured
                      ? 'bg-[#E3C16F] text-[#0B1324] hover:bg-[#F2D98C]'
                      : 'border border-white/15 bg-white/[0.04] text-white hover:bg-white/[0.1]'
                  }`}
                >
                  {plan.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lead Capture / Early Access Form */}
      <section
        ref={formRef}
        id="early-access"
        className="border-t border-white/[0.08] bg-[#0B1324] py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-white text-balance sm:text-4xl">
              Bring KODE to your morning routine
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#BCC8DF]">
              Reserve early access for iOS, Android, or an enterprise pharma pilot. No credit card required for Individual accounts.
            </p>
            <div className="mt-8 space-y-2 text-sm text-[#9FB0CE]">
              <p>Selected plan: <span className="font-semibold text-[#F2D98C]">{selectedPlan}</span></p>
              <p>Response within one business day for enterprise security reviews.</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-2xl border border-[#E3C16F]/35 bg-[#121F38] p-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E3C16F]/15 text-[#F2D98C]">
                  <Check className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-white">
                  You are on the list
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#C4CFE4]">
                  We registered <span className="font-medium text-white">{email}</span> for the{' '}
                  <span className="text-[#F2D98C]">{selectedPlan}</span> plan ({therapeuticArea}). Our onboarding team will follow up shortly with mobile access.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setEmail('');
                    setTherapeuticArea('');
                  }}
                  className="mt-6 cursor-pointer text-sm font-medium text-[#F2D98C] underline underline-offset-4 hover:text-white"
                >
                  Submit another request
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-white/10 bg-[#111C33]/80 p-7 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="kode-email" className="block text-xs font-medium text-[#CBD6EA]">
                      Work Email
                    </label>
                    <input
                      id="kode-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company-pharma.com"
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#0B1324] px-4 py-3 text-sm text-white placeholder-[#6D80A2] focus:border-[#E3C16F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="kode-area" className="block text-xs font-medium text-[#CBD6EA]">
                      Therapeutic Area or Brand
                    </label>
                    <input
                      id="kode-area"
                      type="text"
                      required
                      value={therapeuticArea}
                      onChange={(e) => setTherapeuticArea(e.target.value)}
                      placeholder="e.g., Oncology, Cardiology"
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#0B1324] px-4 py-3 text-sm text-white placeholder-[#6D80A2] focus:border-[#E3C16F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="kode-size" className="block text-xs font-medium text-[#CBD6EA]">
                      Team Size
                    </label>
                    <select
                      id="kode-size"
                      value={teamSize}
                      onChange={(e) => setTeamSize(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#0B1324] px-4 py-3 text-sm text-white focus:border-[#E3C16F] focus:outline-none"
                    >
                      <option>Just me</option>
                      <option>1–5 brand managers</option>
                      <option>6–25 brand managers</option>
                      <option>25+ portfolio / enterprise</option>
                    </select>
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="mt-4 text-xs font-medium text-[#F59A8B]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-6 w-full cursor-pointer rounded-lg bg-[#E3C16F] px-5 py-3 text-sm font-semibold text-[#0B1324] transition-colors hover:bg-[#F2D98C] sm:w-auto"
                >
                  Reserve Early Access
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.08] bg-[#09101F] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center lg:px-8">
          <div className="flex items-center gap-3">
            <KodeCrest className="h-8 w-8 shrink-0" />
            <span className="font-serif text-base font-semibold tracking-[0.18em] text-[#E3C16F]">
              KODE
            </span>
            <span className="text-xs text-[#8E9FBE]">
              · Brand Manager Day Journal
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#9FB0CE]">
            <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap">
              How It Works
            </a>
            <a href="#kode-pillars" className="hover:text-white transition-colors whitespace-nowrap">
              KODE Pillars
            </a>
            <a href="#live-ledger" className="hover:text-white transition-colors whitespace-nowrap">
              Live Ledger
            </a>
            <a href="#pricing" className="hover:text-white transition-colors whitespace-nowrap">
              Pricing
            </a>
            <span className="text-[#7889A8]">© {new Date().getFullYear()} KODE Journal</span>
          </div>
        </div>
      </footer>
    </>
  );
};
