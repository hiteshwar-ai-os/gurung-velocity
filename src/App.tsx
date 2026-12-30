import React, { useState } from 'react';
import { QrCode, SlidersHorizontal, Gauge } from 'lucide-react';
import { BIKES } from './data/bikes';
import { BrandMark } from './components/BrandMark';
import { HeroCarousel } from './components/HeroCarousel';
import { TelemetryStatsDeck } from './components/TelemetryStatsDeck';
import { QRModal } from './components/QRModal';

export const App: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const activeBike = BIKES[activeIndex];

  return (
    <div className="min-h-screen w-full bg-[#09090b] text-white">
      {/* Minimal Fixed Header */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <div className="pointer-events-auto">
          <BrandMark />
        </div>

        <nav
          aria-label="Primary actions"
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-black/45 p-1.5 backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={() => setSpecsOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.12em] transition ${
              specsOpen
                ? 'bg-white text-black'
                : 'text-white/90 hover:bg-white/12'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{specsOpen ? 'Close Specs' : 'Specs'}</span>
          </button>

          <a
            href="#telemetry-deck"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.12em] text-white/90 transition hover:bg-white/12 hover:text-[#2BFF3F]"
          >
            <Gauge className="h-3.5 w-3.5 text-[#2BFF3F]" />
            <span className="hidden sm:inline">Stats</span>
          </a>

          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE033] px-3 py-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-black transition hover:bg-[#ffea66]"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>QR</span>
          </button>
        </nav>
      </header>

      <main>
        {/* 400vh Pinned Infinite-Style Superbike Carousel Hero */}
        <HeroCarousel
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          specsOpen={specsOpen}
          onSpecsOpenChange={setSpecsOpen}
        />

        {/* Animated & Clickable Biker / Gen-Z Key Stats Deck */}
        <TelemetryStatsDeck
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          onOpenQR={() => setQrOpen(true)}
        />
      </main>

      {/* Interactive Landing Page QR Code Modal */}
      <QRModal
        isOpen={qrOpen}
        onClose={() => setQrOpen(false)}
        activeBike={activeBike}
      />
    </div>
  );
};

export default App;
