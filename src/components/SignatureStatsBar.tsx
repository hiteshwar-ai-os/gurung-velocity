import React, { useEffect, useRef, useState } from 'react';
import { Activity, X } from 'lucide-react';
import type { BikeSpec, SignatureStat } from '../data/bikes';

interface AnimatedStatValueProps {
  stat: SignatureStat;
  triggerKey: string;
}

const formatNumber = (val: number, useDot?: boolean): string => {
  const rounded = Math.round(val);
  if (useDot) {
    return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  return rounded.toString();
};

const AnimatedStatValue: React.FC<AnimatedStatValueProps> = ({ stat, triggerKey }) => {
  const [display, setDisplay] = useState(stat.value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!stat.numericTarget) {
      setDisplay(stat.value);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(stat.value);
      return;
    }

    const target = stat.numericTarget;
    const startVal = Math.round(target * 0.58);
    const duration = 560;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (target - startVal) * eased;
      setDisplay(`${formatNumber(current, stat.useDotSeparator)}${stat.suffix ?? ''}`);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(stat.value);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [stat.numericTarget, stat.suffix, stat.useDotSeparator, stat.value, triggerKey]);

  return <>{display}</>;
};

interface SignatureStatsBarProps {
  bike: BikeSpec;
  variant?: 'hero' | 'showcase';
  className?: string;
}

export const SignatureStatsBar: React.FC<SignatureStatsBarProps> = ({
  bike,
  variant = 'hero',
  className = '',
}) => {
  const [activeStatId, setActiveStatId] = useState<string | null>(null);

  useEffect(() => {
    setActiveStatId(null);
  }, [bike.id]);

  const activeStat = bike.signatureStats.find((s) => s.id === activeStatId) ?? null;

  return (
    <div className={`relative w-full ${className}`}>
      {/* Clickable live insight popover */}
      {activeStat && (
        <div
          className={`absolute left-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 rounded-2xl border border-[#2BFF3F]/40 bg-[#0b0d0e]/95 p-4 text-left shadow-[0_18px_50px_rgba(0,0,0,0.72)] backdrop-blur-xl transition-all duration-300 ${
            variant === 'hero' ? 'bottom-[calc(100%+48px)]' : 'bottom-[calc(100%+14px)]'
          }`}
        >
          <div className="mb-2 flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#2BFF3F]">
                <Activity className="h-3 w-3" />
                {activeStat.telemetryTag} • {bike.colorName}
              </span>
              <h4 className="mt-0.5 font-display text-sm font-bold text-white sm:text-base">
                {activeStat.insightTitle}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveStatId(null)}
              aria-label="Close stat detail"
              className="rounded-full border border-white/15 p-1 text-zinc-400 transition hover:border-[#2BFF3F]/60 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="font-display text-xs leading-relaxed text-zinc-300 sm:text-[13px]">
            {activeStat.insightDetail}
          </p>
          <div className="mt-3">
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              <span>Class Index</span>
              <span className="font-semibold text-[#2BFF3F]">{activeStat.barPercent}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2BFF3F] via-[#a3ff2f] to-[#FFE033] transition-all duration-500"
                style={{ width: `${activeStat.barPercent}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* @image2-inspired Dark Key Stats Bar */}
      <div
        className={`stats-bar-surface relative overflow-hidden rounded-2xl ${
          variant === 'hero' ? 'px-2 py-2.5 sm:px-5 sm:py-3.5' : 'px-3 py-4 sm:px-7 sm:py-5'
        }`}
      >
        {/* Subtle animated scan line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#2BFF3F]/[0.06] to-transparent animate-scanSweep"
        />

        <div className="relative grid grid-cols-2 items-center gap-y-2.5 sm:grid-cols-4 sm:gap-y-0">
          {bike.signatureStats.map((stat, idx) => {
            const isSelected = activeStatId === stat.id;
            return (
              <button
                key={stat.id}
                type="button"
                onClick={() => setActiveStatId(isSelected ? null : stat.id)}
                className={`group relative flex flex-col items-center justify-center rounded-xl px-2 py-1.5 text-center transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2BFF3F] sm:px-3 ${
                  isSelected
                    ? 'bg-[#2BFF3F]/12 ring-1 ring-[#2BFF3F]/50'
                    : 'hover:bg-white/[0.06]'
                } ${
                  idx > 0 ? 'sm:border-l sm:border-white/10' : ''
                }`}
              >
                <span
                  className={`whitespace-nowrap font-stats tracking-[0.03em] text-white transition-transform duration-200 group-hover:scale-[1.05] ${
                    variant === 'hero'
                      ? 'text-[16px] leading-none sm:text-[21px] lg:text-[26px]'
                      : 'text-[18px] leading-none sm:text-[22px] md:text-[26px] lg:text-[32px]'
                  }`}
                >
                  <AnimatedStatValue stat={stat} triggerKey={`${bike.id}-${stat.id}`} />
                </span>
                <span
                  className={`mt-1 flex items-center gap-1 font-display font-bold uppercase tracking-[0.14em] text-[#2BFF3F] acid-glow ${
                    variant === 'hero' ? 'text-[9px] sm:text-[10px]' : 'text-[10px] sm:text-[11px]'
                  }`}
                >
                  {stat.label}
                  <span
                    className={`inline-block h-1.5 w-1.5 rounded-full bg-[#2BFF3F] transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
