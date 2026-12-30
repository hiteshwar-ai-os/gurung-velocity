import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, X } from 'lucide-react';
import type { BikeSpec } from '../data/bikes';

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeBike: BikeSpec;
}

export const QRModal: React.FC<QRModalProps> = ({ isOpen, onClose, activeBike }) => {
  const defaultUrl =
    typeof window !== 'undefined' ? window.location.href : 'https://gurungvelocity.com';

  const [targetUrl, setTargetUrl] = useState(defaultUrl);
  const [pngDataUrl, setPngDataUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const cleanUrl = targetUrl.trim() || defaultUrl;

    QRCode.toDataURL(cleanUrl, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#0A0A0D',
        light: '#FFFFFF',
      },
    })
      .then(setPngDataUrl)
      .catch(() => {});

    QRCode.toString(cleanUrl, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#0A0A0D',
        light: '#FFFFFF',
      },
    })
      .then(setSvgMarkup)
      .catch(() => {});
  }, [isOpen, targetUrl, defaultUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl.trim() || defaultUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored gracefully
    }
  };

  const downloadPng = () => {
    if (!pngDataUrl) return;
    const a = document.createElement('a');
    a.href = pngDataUrl;
    a.download = 'gurung-velocity-qr.png';
    a.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gurung-velocity-qr.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Gurung Velocity Landing Page QR Code"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#0e0f12] p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
        style={{
          boxShadow: `0 30px 90px -20px ${activeBike.accentGlow}, 0 0 0 1px rgba(255,255,255,0.08)`,
        }}
      >
        {/* Top Accent Strip */}
        <div
          className="absolute inset-x-0 top-0 h-1"
          style={{
            background: `linear-gradient(90deg, #7E57FF 0%, ${activeBike.swatchHex} 50%, #FFE033 100%)`,
          }}
        />

        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE033] text-black">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold tracking-tight text-white">
                Pit-Pass QR Code
              </h3>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#2BFF3F]">
                GURUNG VELOCITY • LIVE LINK
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR Modal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition hover:border-[#FFE033] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scannable White QR Pass Card */}
        <div className="mx-auto flex max-w-[290px] flex-col items-center rounded-2xl bg-white p-4 text-center shadow-lg">
          <div className="mb-2 flex flex-col items-end leading-none text-zinc-950">
            <span className="font-display text-lg font-extrabold italic uppercase tracking-[-0.01em]">
              GURUNG
            </span>
            <span className="font-display text-[9px] font-semibold italic uppercase tracking-[0.28em]">
              VELOCITY
            </span>
          </div>
          {pngDataUrl ? (
            <img
              src={pngDataUrl}
              alt="QR code for Gurung Velocity landing page"
              className="aspect-square w-full rounded-lg border border-zinc-100"
            />
          ) : (
            <div className="aspect-square w-full animate-pulse rounded-lg bg-zinc-200" />
          )}
          <p className="mt-2 font-stats text-base tracking-[0.06em] text-zinc-900">
            SCAN TO OWN THE APEX
          </p>
        </div>

        {/* Editable URL field */}
        <div className="mt-5">
          <label
            htmlFor="qr-url-input"
            className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-400"
          >
            Target URL (edit for deployed domain)
          </label>
          <div className="flex gap-2">
            <input
              id="qr-url-input"
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://your-site.vercel.app"
              className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-mono text-xs text-white placeholder-zinc-500 focus:border-[#FFE033] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 font-display text-xs font-semibold text-white transition hover:bg-white/20"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#2BFF3F]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Downloads */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFE033] px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-black transition hover:bg-[#ffea66]"
          >
            <Download className="h-3.5 w-3.5" />
            Save PNG
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#2BFF3F]/60 hover:bg-white/10"
          >
            <Download className="h-3.5 w-3.5" />
            Save SVG
          </button>
        </div>
      </div>
    </div>
  );
};
