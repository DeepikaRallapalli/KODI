export type KodePillar = 'K' | 'O' | 'D' | 'E';

export interface KodeItem {
  id: string;
  pillar: KodePillar;
  text: string;
  ownerOrTag: string;
  dueLabel?: string;
  done?: boolean;
  entryId: string;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  transcript: string;
  durationSec: number;
  createdAt: string;
  territory: string;
  itemCount: number;
}

export interface PillarMeta {
  key: KodePillar;
  label: string;
  fullTitle: string;
  shortDesc: string;
  accentText: string;
  subtleBg: string;
  borderTint: string;
}

export const PILLAR_LIST: PillarMeta[] = [
  {
    key: 'K',
    label: 'KPIs',
    fullTitle: 'Key Performance Indicators',
    shortDesc: 'TRx/NRx share, launch velocity, call reach, and formulary conversion updates.',
    accentText: 'text-[#F2D98C]',
    subtleBg: 'bg-[#E3C16F]/10',
    borderTint: 'border-[#E3C16F]/25',
  },
  {
    key: 'O',
    label: 'Approvals',
    fullTitle: 'MLR & Sign-Off Approvals',
    shortDesc: 'Medical-legal-regulatory reviews, dosing card updates, and budget sign-offs.',
    accentText: 'text-[#E8C88A]',
    subtleBg: 'bg-[#D9A75A]/10',
    borderTint: 'border-[#D9A75A]/25',
  },
  {
    key: 'D',
    label: 'Decisions',
    fullTitle: 'Brand & Channel Decisions',
    shortDesc: 'Congress spend reallocations, positioning pivots, and speaker tiering calls.',
    accentText: 'text-[#E5C17B]',
    subtleBg: 'bg-[#C99B4E]/10',
    borderTint: 'border-[#C99B4E]/25',
  },
  {
    key: 'E',
    label: 'Follow-ups',
    fullTitle: 'Owner-Assigned Follow-ups',
    shortDesc: 'Hospital packets, Medical Affairs asks, agency briefs, and dated reminders.',
    accentText: 'text-[#F0D395]',
    subtleBg: 'bg-[#E6B86E]/10',
    borderTint: 'border-[#E6B86E]/25',
  },
];

export const PILLAR_MAP: Record<KodePillar, PillarMeta> = PILLAR_LIST.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<KodePillar, PillarMeta>
);

export interface VoiceScenario {
  id: string;
  label: string;
  territory: string;
  durationSec: number;
  transcript: string;
}

export const VOICE_SCENARIOS: VoiceScenario[] = [
  {
    id: 'oncology-adboard',
    label: 'Oncology Ad Board',
    territory: 'Cardiovex · North Zone',
    durationSec: 38,
    transcript:
      'Q3 TRx uptake for Cardiovex hit +14.2% across North Zone, beating our 11% plan after three hospital wins. Medical affairs approved the updated HCP dosing card — still needs final MLR sign-off before Friday. Decided to shift 15% of Q4 congress budget into peer-to-peer regional roundtables. Follow up with Rajesh Nair on the St. Jude hospital formulary packet by Wednesday morning.',
  },
  {
    id: 'launch-readiness',
    label: 'Launch Readiness',
    territory: 'Veltora · Mid-Atlantic',
    durationSec: 44,
    transcript:
      'New-to-brand prescription share reached 8.6% in week twelve, with field call reach holding at 91% across Tier-1 clinics. Regulatory approved the updated patient starter kit pending final legal stamp on the footnote. Decided to pause paid banner spend in community journals and reallocate into digital detailing decks. Follow up with Elena Brooks to confirm speaker training slides before Tuesday noon.',
  },
  {
    id: 'formulary-review',
    label: 'Formulary Review',
    territory: 'Neuroplex · West Coast',
    durationSec: 32,
    transcript:
      'Payer pull-through rate climbed to 64% in California after adding the preferred tier rebate option. Compliance cleared the HEOR summary brochure with one safety wording edit required by Thursday. Decided to keep the Q1 co-pay card ceiling flat while monitoring generic entry impact. Follow up with Dr. Marcus Chen on the real-world outcomes case review next Monday.',
  },
];

export const INITIAL_ENTRIES: JournalEntry[] = [
  {
    id: 'entry-seed-1',
    title: 'Oncology Advisory Board Debrief',
    transcript: VOICE_SCENARIOS[0].transcript,
    durationSec: 38,
    createdAt: 'Today · 08:14 AM',
    territory: 'Cardiovex · North Zone',
    itemCount: 4,
  },
  {
    id: 'entry-seed-2',
    title: 'Mid-Atlantic Launch Pulse',
    transcript: VOICE_SCENARIOS[1].transcript,
    durationSec: 44,
    createdAt: 'Yesterday · 06:42 PM',
    territory: 'Veltora · Mid-Atlantic',
    itemCount: 4,
  },
];

export const INITIAL_ITEMS: KodeItem[] = [
  {
    id: 'item-1',
    pillar: 'K',
    text: 'Q3 TRx uptake for Cardiovex reached +14.2% across North Zone, beating the 11% plan after three hospital wins.',
    ownerOrTag: 'Cardiovex · Q3 Plan',
    entryId: 'entry-seed-1',
    createdAt: 'Today · 08:14 AM',
  },
  {
    id: 'item-2',
    pillar: 'O',
    text: 'Updated HCP dosing card cleared Medical Affairs — awaiting final MLR sign-off before Friday.',
    ownerOrTag: 'MLR Queue',
    dueLabel: 'Fri 5:00 PM',
    done: false,
    entryId: 'entry-seed-1',
    createdAt: 'Today · 08:14 AM',
  },
  {
    id: 'item-3',
    pillar: 'D',
    text: 'Shift 15% of Q4 congress budget into peer-to-peer regional roundtables.',
    ownerOrTag: 'Channel Mix',
    entryId: 'entry-seed-1',
    createdAt: 'Today · 08:14 AM',
  },
  {
    id: 'item-4',
    pillar: 'E',
    text: 'Send St. Jude hospital formulary packet with Rajesh Nair.',
    ownerOrTag: 'Rajesh Nair',
    dueLabel: 'Wed 9:00 AM',
    done: false,
    entryId: 'entry-seed-1',
    createdAt: 'Today · 08:14 AM',
  },
  {
    id: 'item-5',
    pillar: 'K',
    text: 'New-to-brand Rx share hit 8.6% in week 12; field call reach steady at 91% in Tier-1 clinics.',
    ownerOrTag: 'Veltora · Launch',
    entryId: 'entry-seed-2',
    createdAt: 'Yesterday · 06:42 PM',
  },
  {
    id: 'item-6',
    pillar: 'O',
    text: 'Patient starter kit cleared regulatory review; pending final legal stamp on safety footnote.',
    ownerOrTag: 'Legal & Regulatory',
    dueLabel: 'Thu',
    done: false,
    entryId: 'entry-seed-2',
    createdAt: 'Yesterday · 06:42 PM',
  },
  {
    id: 'item-7',
    pillar: 'D',
    text: 'Pause paid banner spend in community journals and move funds into digital detailing decks.',
    ownerOrTag: 'Media Reallocation',
    entryId: 'entry-seed-2',
    createdAt: 'Yesterday · 06:42 PM',
  },
  {
    id: 'item-8',
    pillar: 'E',
    text: 'Confirm updated speaker training slides with Elena Brooks.',
    ownerOrTag: 'Elena Brooks',
    dueLabel: 'Tue 12:00 PM',
    done: true,
    entryId: 'entry-seed-2',
    createdAt: 'Yesterday · 06:42 PM',
  },
];

export interface DraftParsedItem {
  id: string;
  pillar: KodePillar;
  text: string;
  ownerOrTag: string;
  dueLabel?: string;
  selected: boolean;
}

export function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function detectPillar(sentence: string, fallbackIndex: number): KodePillar {
  const lower = sentence.toLowerCase();
  if (
    /\b(follow up|follow-up|remind|send|confirm|schedule|call|email|check with|meet with|deliver|by monday|by tuesday|by wednesday|by thursday|by friday)\b/.test(
      lower
    ) &&
    !/\b(mlr|approved|sign-off|regulatory|legal)\b/.test(lower)
  ) {
    return 'E';
  }
  if (
    /\b(mlr|approv|sign-off|sign off|clearance|cleared|regulatory|compliance|legal|medical affairs|audit)\b/.test(
      lower
    )
  ) {
    return 'O';
  }
  if (/\b(decid|shift|pause|reallocat|move budget|keep|pivot|switch|prioritiz|launch plan|drop|freeze)\b/.test(lower)) {
    return 'D';
  }
  if (/\b(trx|nrx|%|percent|share|reach|rate|uplift|target|plan|growth|kpi|sales|revenue|conversion|pull-through|hospital wins|prescription)\b/.test(lower)) {
    return 'K';
  }
  const cycle: KodePillar[] = ['K', 'O', 'D', 'E'];
  return cycle[fallbackIndex % cycle.length];
}

function extractDueLabel(sentence: string): string | undefined {
  const match = sentence.match(
    /\b(by|before|next)\s+((?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow)(?:\s+(?:morning|afternoon|noon|evening))?)\b/i
  );
  if (match) {
    const raw = match[2];
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  return undefined;
}

function extractOwnerOrTag(sentence: string, pillar: KodePillar): string {
  const drMatch = sentence.match(/\b(Dr\.\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/);
  if (drMatch) return drMatch[1];

  const withMatch = sentence.match(/\bwith\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/);
  if (withMatch) return withMatch[1];

  if (pillar === 'K') return 'Brand Metric';
  if (pillar === 'O') return 'MLR / Compliance';
  if (pillar === 'D') return 'Strategy Decision';
  return 'Action Item';
}

export function parseTranscriptToDrafts(transcript: string): DraftParsedItem[] {
  const cleaned = transcript.trim();
  if (!cleaned) return [];

  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);

  const chunks =
    sentences.length > 0
      ? sentences
      : cleaned
          .split(/\s*[;\n]\s*/)
          .map((s) => s.trim())
          .filter(Boolean);

  return chunks.slice(0, 8).map((sentence, idx) => {
    const pillar = detectPillar(sentence, idx);
    return {
      id: `draft-${Date.now()}-${idx}`,
      pillar,
      text: sentence.replace(/^["']|["']$/g, ''),
      ownerOrTag: extractOwnerOrTag(sentence, pillar),
      dueLabel: extractDueLabel(sentence),
      selected: true,
    };
  });
}
