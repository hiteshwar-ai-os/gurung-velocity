import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Flame,
  Gauge,
  Moon,
  QrCode,
  Shield,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BIKES, type BikeSpec, type RideModeId } from '../data/bikes';
import { SignatureStatsBar } from './SignatureStatsBar';

interface TelemetryStatsDeckProps {
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onOpenQR: () => void;
}

const TOTAL_LEDS = 24;

const RIDE_MODES: { id: RideModeId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'track', label: 'TRACK', icon: Flame },
  { id: 'street', label: 'STREET', icon: Zap },
  { id: 'midnight', label: 'MIDNIGHT', icon: Moon },
];

/** Subtle, user-initiated Web Audio V4 engine rev synth (no autoplay!) */
function playRevBlip(basePitchHz: number) {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1950, now + 0.42);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.95);

    osc1.frequency.setValueAtTime(basePitchHz, now);
    osc1.frequency.exponentialRampToValueAtTime(basePitchHz * 3.1, now + 0.45);
    osc1.frequency.exponentialRampToValueAtTime(basePitchHz * 1.15, now + 0.95);

    osc2.frequency.setValueAtTime(basePitchHz * 0.5, now);
    osc2.frequency.exponentialRampToValueAtTime(basePitchHz * 1.55, now + 0.45);
    osc2.frequency.exponentialRampToValueAtTime(basePitchHz * 0.58, now + 0.95);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.46);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.98);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.0);
    osc2.stop(now + 1.0);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1150);
  } catch {
    // Web Audio unavailable — visual sweep still runs smoothly
  }
}

export const TelemetryStatsDeck: React.FC<TelemetryStatsDeckProps> = ({
  activeIndex,
  onActiveIndexChange,
  onOpenQR,
}) => {
  const activeBike: BikeSpec = BIKES[activeIndex];
  const [rideMode, setRideMode] = useState<RideModeId>('track');
  const [rpm, setRpm] = useState<number>(1800);
  const [isRevving, setIsRevving] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [inlineQr, setInlineQr] = useState('');
  const revRafRef = useRef<number | null>(null);

  const modeSpec = activeBike.rideModes[rideMode];

  // Generate compact scannable QR code for the pit-pass footer card
  useEffect(() => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://gurungvelocity.com';
    QRCode.toDataURL(url, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#09090B', light: '#FFFFFF' },
    })
      .then(setInlineQr)
      .catch(() => {});
  }, []);

  // Reset idle RPM smoothly when changing bikes
  useEffect(() => {
    if (!isRevving) setRpm(1800);
  }, [activeBike.id, isRevving]);

  useEffect(() => {
    return () => {
      if (revRafRef.current !== null) cancelAnimationFrame(revRafRef.current);
    };
  }, []);

  const triggerRevSweep = () => {
    if (isRevving) return;
    setIsRevving(true);
    if (soundOn) playRevBlip(activeBike.basePitchHz);

    const idle = 1800;
    const peak = activeBike.redlineRpm;
    const startTime = performance.now();
    const totalMs = 1150;

    const frame = (now: number) => {
      const t = Math.min(1, (now - startTime) / totalMs);
      let nextRpm: number;
      if (t < 0.48) {
        // Aggressive climb to redline
        const u = t / 0.48;
        const ease = 1 - Math.pow(1 - u, 2.5);
        nextRpm = idle + (peak - idle) * ease;
      } else if (t < 0.62) {
        // Brief redline limiter bounce
        nextRpm = peak - (Math.sin((t - 0.48) * 140) * 280 + 180);
      } else {
        // Crisp overrun drop back to idle
        const u = (t - 0.62) / 0.38;
        const ease = Math.pow(u, 1.4);
        nextRpm = peak - (peak - idle) * ease;
      }
      setRpm(Math.max(idle, Math.round(nextRpm)));
      if (t < 1) {
        revRafRef.current = requestAnimationFrame(frame);
      } else {
        setRpm(idle);
        setIsRevving(false);
      }
    };

    revRafRef.current = requestAnimationFrame(frame);
  };

  const rpmRatio = Math.min(1, rpm / activeBike.redlineRpm);
  const litLeds = Math.max(2, Math.round(rpmRatio * TOTAL_LEDS));
  const atRedline = rpmRatio > 0.88;

  const formattedRpm = rpm.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return (
    <section
      id="telemetry-deck"
      aria-label="Interactive Key Stats Bars and Telemetry"
      className="relative w-full overflow-hidden border-t border-white/10 bg-[#09090b] px-4 py-14 sm:px-6 sm:py-20"
    >
      {/* Ambient Color Wash synced with Active Bike */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[380px] w-[min(1200px,95vw)] -translate-x-1/2 rounded-full blur-[110px] transition-colors duration-700"
        style={{ background: activeBike.accentGlow, opacity: 0.28 }}
      />

      <div className="relative mx-auto max-w-[1160px]">
        {/* Section Header + Live Bike Switcher */}
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="shrink-0">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2BFF3F]">
              LIVE PIT-WALL TELEMETRY
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl lg:text-[34px]">
              Tap Any Stat. <span className="text-[#FFE033]">Feel The Redline.</span>
            </h2>
          </div>

          {/* Bike Color Switcher */}
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {BIKES.map((bike, i) => {
              const selected = i === activeIndex;
              return (
                <button
                  key={`deck-tab-${bike.id}`}
                  type="button"
                  onClick={() => onActiveIndexChange(i)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider transition ${
                    selected
                      ? 'border-white/50 bg-white/12 text-white'
                      : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/30 hover:text-white'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: bike.swatchHex,
                      boxShadow: selected ? `0 0 10px ${bike.swatchHex}` : 'none',
                    }}
                  />
                  {bike.colorName}
                </button>
              );
            })}
          </div>
        </div>

        {/* BAR STYLE 1: @image2 Signature Dark Key Stats Strip (Expanded & Clickable) */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            <span>01 / Signature Spec Strip</span>
            <span className="text-[#2BFF3F]">Click any metric for dyno insight</span>
          </div>
          <SignatureStatsBar bike={activeBike} variant="showcase" />
        </div>

        {/* BAR STYLE 2: Interactive Redline LED Shift-Light Tachometer Bar */}
        <div className="mb-6 rounded-2xl border border-white/10 bg-[#0d0f11] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                <span>02 / Interactive Shift-Light Tach Bar</span>
                {atRedline && (
                  <span className="rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold text-white animate-pulse">
                    SHIFT!
                  </span>
                )}
              </div>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span
                  className={`font-stats text-4xl leading-none tracking-[0.04em] tabular-nums transition-colors sm:text-5xl ${
                    atRedline ? 'text-[#FF3B30]' : 'text-white'
                  }`}
                >
                  {formattedRpm}
                </span>
                <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#2BFF3F]">
                  RPM / {(activeBike.redlineRpm / 1000).toFixed(1)}K MAX
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSoundOn((s) => !s)}
                aria-label={soundOn ? 'Mute rev sound' : 'Enable rev sound'}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                  soundOn
                    ? 'border-[#2BFF3F]/60 bg-[#2BFF3F]/15 text-[#2BFF3F]'
                    : 'border-white/15 bg-white/5 text-zinc-400 hover:text-white'
                }`}
              >
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={triggerRevSweep}
                disabled={isRevving}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-[0.12em] transition active:scale-95 ${
                  isRevving
                    ? 'bg-red-600 text-white shadow-[0_0_24px_rgba(255,59,48,0.55)]'
                    : 'bg-[#FFE033] text-black hover:bg-[#ffea66]'
                }`}
              >
                <Gauge className="h-4 w-4" />
                {isRevving ? 'Redlining...' : 'Tap to Rev'}
              </button>
            </div>
          </div>

          {/* Clickable 24-Segment Shift-Light Bar */}
          <button
            type="button"
            onClick={triggerRevSweep}
            aria-label="Click tachometer bar to rev engine to redline"
            className="group relative grid w-full grid-cols-12 gap-1.5 rounded-xl border border-white/10 bg-black/70 p-2.5 transition hover:border-[#2BFF3F]/50 sm:grid-cols-24 sm:gap-1.5"
          >
            {Array.from({ length: TOTAL_LEDS }).map((_, idx) => {
              const isLit = idx < litLeds;
              const pct = idx / (TOTAL_LEDS - 1);
              const color =
                pct < 0.55 ? '#2BFF3F' : pct < 0.78 ? '#FFE033' : '#FF3B30';
              return (
                <div
                  key={idx}
                  className="h-7 rounded-sm transition-all duration-75 sm:h-9"
                  style={{
                    backgroundColor: isLit ? color : 'rgba(255,255,255,0.07)',
                    boxShadow: isLit ? `0 0 12px ${color}99` : 'none',
                    opacity: isLit ? 1 : 0.45,
                    transform: isLit && atRedline && pct > 0.75 ? 'scaleY(1.08)' : 'scaleY(1)',
                  }}
                />
              );
            })}
          </button>

          <div className="mt-2.5 flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">
            <span>IDLE 1.8K</span>
            <span className="text-[#2BFF3F]">POWERBAND 8K–12K</span>
            <span className="text-red-400">
              REDLINE {(activeBike.redlineRpm / 1000).toFixed(1)}K
            </span>
          </div>
        </div>

        {/* BAR STYLE 3: Gen-Z Clickable Ride Mode Bento Stats */}
        <div className="mb-8 rounded-2xl border border-white/10 bg-[#0d0f11] p-4 sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                03 / Ride Mode Matrix — Click to Morph
              </span>
              <p className="mt-0.5 font-display text-sm font-medium text-zinc-200">
                {modeSpec.topVibe}
              </p>
            </div>

            {/* Interactive Mode Pills */}
            <div className="inline-flex rounded-full border border-white/10 bg-black/60 p-1">
              {RIDE_MODES.map(({ id, label, icon: Icon }) => {
                const active = rideMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRideMode(id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.12em] transition ${
                      active
                        ? 'bg-[#2BFF3F] text-black shadow-[0_0_16px_rgba(43,255,63,0.45)]'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Eye-Catching Animated Stat Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Lean Angle */}
            <div className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-[#2BFF3F]/50">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                <span>Max Lean</span>
                <span className="text-[#2BFF3F]">IMU LIVE</span>
              </div>
              <div className="mt-2 flex items-end justify-between">
                <span className="font-stats text-4xl leading-none text-white">
                  {modeSpec.leanAngle}°
                </span>
                <div className="relative h-8 w-12 overflow-hidden">
                  <div
                    className="absolute bottom-1 right-1 h-1 w-10 origin-right rounded-full bg-[#FFE033] transition-transform duration-500"
                    style={{ transform: `rotate(${modeSpec.leanAngle}deg)` }}
                  />
                  <div className="absolute bottom-1 inset-x-0 h-[1px] bg-white/25" />
                </div>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#FFE033] transition-all duration-500"
                  style={{ width: `${(modeSpec.leanAngle / 68) * 100}%` }}
                />
              </div>
            </div>

            {/* Throttle Response */}
            <div className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-[#2BFF3F]/50">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                <span>Throttle Map</span>
                <Zap className="h-3.5 w-3.5 text-[#2BFF3F]" />
              </div>
              <div className="mt-2 font-stats text-3xl leading-none tracking-[0.03em] text-white sm:text-[32px]">
                {modeSpec.throttleResponse}
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2BFF3F] to-[#FFE033] transition-all duration-500"
                  style={{ width: `${modeSpec.throttlePercent}%` }}
                />
              </div>
            </div>

            {/* Traction Control */}
            <div className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-[#2BFF3F]/50">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                <span>Traction Bias</span>
                <Shield className="h-3.5 w-3.5 text-[#2BFF3F]" />
              </div>
              <div className="mt-2 font-stats text-3xl leading-none tracking-[0.03em] text-white sm:text-[32px]">
                {modeSpec.tractionLevel}
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${modeSpec.tractionPercent}%`,
                    backgroundColor: activeBike.swatchHex,
                  }}
                />
              </div>
            </div>

            {/* Power to Weight + Launch */}
            <div className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-[#2BFF3F]/50">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                <span>Power / Weight</span>
                <span className="text-[#FFE033]">{modeSpec.launchRpm}</span>
              </div>
              <div className="mt-2 font-stats text-4xl leading-none text-white">
                {modeSpec.powerToWeight}
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#2BFF3F] transition-all duration-500"
                  style={{ width: `${modeSpec.powerWeightPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Compact Landing Page QR Pit-Pass Footer */}
        <footer className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-white/12 bg-gradient-to-r from-[#121218] via-[#0e0f12] to-[#121218] p-5 sm:flex-row sm:p-6">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <button
              type="button"
              onClick={onOpenQR}
              aria-label="Open full screen QR code pass"
              className="group relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg transition hover:scale-105"
            >
              {inlineQr ? (
                <img
                  src={inlineQr}
                  alt="Gurung Velocity landing page QR code"
                  className="h-full w-full rounded-lg object-contain"
                />
              ) : (
                <div className="h-full w-full animate-pulse rounded-lg bg-zinc-200" />
              )}
            </button>
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#2BFF3F]">
                <QrCode className="h-3.5 w-3.5" />
                GURUNG VELOCITY • MOBILE PASS
              </div>
              <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-white">
                Scan to open on your phone
              </h3>
              <p className="mt-0.5 max-w-md font-display text-xs text-zinc-400 sm:text-sm">
                Share the QR pass, customize the deployed link, or download crisp PNG &amp; SVG files.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2 sm:items-end">
            <button
              type="button"
              onClick={onOpenQR}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl bg-[#FFE033] px-5 py-3 font-display text-xs font-extrabold uppercase tracking-[0.12em] text-black transition hover:scale-[1.03] hover:bg-[#ffea66]"
            >
              <QrCode className="h-4 w-4" />
              Open &amp; Download QR
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
              © 2026 Gurung Velocity
            </span>
          </div>
        </footer>
      </div>
    </section>
  );
};
