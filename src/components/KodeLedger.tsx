import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Trash2, Clock } from 'lucide-react';
import { JournalEntry, KodeItem, KodePillar, PILLAR_LIST, PILLAR_MAP, formatTimer } from '../types/kode';

interface KodeLedgerProps {
  entries: JournalEntry[];
  items: KodeItem[];
  activeFilter: 'ALL' | KodePillar;
  onFilterChange: (filter: 'ALL' | KodePillar) => void;
  onToggleDone: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onResetDemo: () => void;
}

export const KodeLedger: React.FC<KodeLedgerProps> = ({
  entries,
  items,
  activeFilter,
  onFilterChange,
  onToggleDone,
  onDeleteItem,
  onResetDemo,
}) => {
  const [copied, setCopied] = useState(false);

  const counts = useMemo(() => {
    const map: Record<'ALL' | KodePillar, number> = { ALL: items.length, K: 0, O: 0, D: 0, E: 0 };
    for (const item of items) {
      map[item.pillar] += 1;
    }
    return map;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'ALL') return items;
    return items.filter((item) => item.pillar === activeFilter);
  }, [items, activeFilter]);

  const buildBriefText = () => {
    const header = `KODE Brand Manager Brief — ${new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}\n`;
    const sections = PILLAR_LIST.map((p) => {
      const group = items.filter((i) => i.pillar === p.key);
      if (group.length === 0) return '';
      const lines = group
        .map((i) => {
          const status = i.done ? '[Done] ' : '';
          const due = i.dueLabel ? ` (Due: ${i.dueLabel})` : '';
          return `  - ${status}${i.text}${due}`;
        })
        .join('\n');
      return `\n${p.key} · ${p.label}\n${lines}`;
    }).filter(Boolean);
    return `${header}${sections.join('\n')}\n`;
  };

  const handleCopyBrief = async () => {
    const text = buildBriefText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadBrief = () => {
    const blob = new Blob([buildBriefText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kode-brand-brief.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="live-ledger" className="border-t border-white/[0.08] bg-[#0C1527] py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-white text-balance sm:text-4xl">
              Your spoken notes, sorted for review
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#BCC8DF]">
              Every entry saved in the phone above lands straight in this working ledger. Filter by pillar, check off follow-ups, or export your weekly brief.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleCopyBrief}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#E8EEF9] transition-colors hover:bg-white/[0.09] whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#E3C16F]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Brief' : 'Copy Brief'}
            </button>
            <button
              type="button"
              onClick={handleDownloadBrief}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E3C16F]/35 bg-[#E3C16F]/10 px-4 py-2 text-xs font-semibold text-[#F2D98C] transition-colors hover:bg-[#E3C16F]/20 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Export .txt
            </button>
          </div>
        </div>

        {/* Interactive filter bar (real segmented buttons, zero static pill clutter) */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#111D35] p-1">
            <button
              type="button"
              onClick={() => onFilterChange('ALL')}
              className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeFilter === 'ALL'
                  ? 'bg-[#E3C16F] text-[#0B1324]'
                  : 'text-[#C4CFE4] hover:text-white'
              }`}
            >
              All ({counts.ALL})
            </button>
            {PILLAR_LIST.map((pillar) => (
              <button
                key={pillar.key}
                type="button"
                onClick={() => onFilterChange(pillar.key)}
                className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeFilter === pillar.key
                    ? 'bg-[#E3C16F] text-[#0B1324]'
                    : 'text-[#C4CFE4] hover:text-white'
                }`}
              >
                {pillar.key} · {pillar.label} ({counts[pillar.key]})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            className="cursor-pointer text-xs font-medium text-[#9EB0CE] transition-colors hover:text-[#F2D98C] whitespace-nowrap shrink-0"
          >
            Reset sample entries
          </button>
        </div>

        {/* Ledger asymmetric 2-column layout: structured items + recent recordings rail */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Primary structured items list */}
          <div className="lg:col-span-8">
            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#111C33]/60 px-6 py-14 text-center">
                <p className="text-sm font-medium text-[#E6ECF7]">No filed items in this pillar yet.</p>
                <p className="mt-1.5 text-xs text-[#9EB0CE]">
                  Record or replay a voice note in the phone mockup above to populate it.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/10 bg-[#111C33]/75">
                {filteredItems.map((item) => {
                  const meta = PILLAR_MAP[item.pillar];
                  const isToggleable = item.pillar === 'O' || item.pillar === 'E';
                  return (
                    <div
                      key={item.id}
                      className="flex items-start gap-4 px-5 py-4 transition-colors hover:bg-white/[0.02] sm:px-6"
                    >
                      {/* K / O / D / E rounded gold monogram square */}
                      <div
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-b from-[#F2D98C] to-[#C89D46] font-serif text-base font-bold text-[#0B1324]"
                        title={meta.fullTitle}
                      >
                        {item.pillar}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-[15px] leading-relaxed ${
                            item.done ? 'text-[#8C9DBC] line-through' : 'text-[#F1F5FB]'
                          }`}
                        >
                          {item.text}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9FB0CE]">
                          <span className="font-medium text-[#E3C16F]">{meta.label}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.ownerOrTag}</span>
                          {item.dueLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[#E8ECF5] tabular-nums">
                                Due {item.dueLabel}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.createdAt}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isToggleable && (
                          <button
                            type="button"
                            onClick={() => onToggleDone(item.id)}
                            aria-label={item.done ? 'Mark incomplete' : 'Mark complete'}
                            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                              item.done
                                ? 'border-[#E3C16F] bg-[#E3C16F]/20 text-[#F2D98C]'
                                : 'border-white/12 bg-white/[0.03] text-[#B8C5DF] hover:border-[#E3C16F]/50 hover:text-white'
                            }`}
                          >
                            <Check className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id)}
                          aria-label="Remove entry"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-transparent text-[#8B9EBF] transition-colors hover:border-white/10 hover:bg-white/[0.05] hover:text-[#F4F6FA]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right rail: Recent Spoken Entries */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-white/10 bg-[#111C33]/55 p-6">
              <h3 className="text-sm font-semibold text-white">Recent Voice Logs</h3>
              <p className="mt-1 text-xs text-[#9EB0CE]">
                Stored locally in your browser.
              </p>

              <div className="mt-5 divide-y divide-white/[0.08]">
                {entries.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-sm font-medium text-[#F0F4FA]">{entry.title}</h4>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-[#E3C16F] tabular-nums shrink-0">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatTimer(entry.durationSec)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#9FB0CE]">
                      {entry.territory} · {entry.createdAt} · {entry.itemCount} filed
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#C2CEE3]">
                      {entry.transcript}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
