import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BIKES, MAIN_HEADLINE, type BikeSpec } from '../data/bikes';
import { SignatureStatsBar } from './SignatureStatsBar';

gsap.registerPlugin(ScrollTrigger);

interface HeroCarouselProps {
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
}

/** Computes shortest signed circular offset in [-N/2, N/2] */
function getCircularDelta(index: number, position: number, total: number): number {
  let d = index - position;
  const half = total / 2;
  while (d > half) d -= total;
  while (d < -half) d += total;
  return d;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  activeIndex,
  onActiveIndexChange,
}) => {
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bikeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const headlineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const [taglineOpen, setTaglineOpen] = useState(false);

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const taglineOpenRef = useRef(taglineOpen);
  taglineOpenRef.current = taglineOpen;

  // Touch / pointer swipe state
  const pointerStartX = useRef<number | null>(null);
  const pointerStartY = useRef<number | null>(null);
  const visualPosRef = useRef<number>(activeIndex);

  const N = BIKES.length;
  const activeBike: BikeSpec = BIKES[activeIndex];

  // Apply GPU-accelerated carousel positions directly on DOM refs (zero React re-renders per frame)
  const applyCarouselState = useCallback(
    (pos: number) => {
      visualPosRef.current = pos;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const isMobile = vw < 640;
      const isTablet = vw >= 640 && vw < 1120;
      const spacingVw = isMobile ? 82 : isTablet ? 52 : 53;

      BIKES.forEach((_bike, i) => {
        const el = bikeRefs.current[i];
        const bgEl = bgRefs.current[i];
        const d = getCircularDelta(i, pos, N);
        const absD = Math.abs(d);

        // Background crossfade synchronized with bike color
        if (bgEl) {
          const bgWeight = Math.max(0, 1 - Math.min(absD, 1));
          bgEl.style.opacity = bgWeight.toFixed(4);
        }

        // Scroll-linked parallax & masked glide for each bike's giant headline
        const hlEl = headlineRefs.current[i];
        if (hlEl) {
          const hlXVw = d * 36;
          const hlYPct = Math.min(absD, 1.2) * (d < 0 ? -38 : 38);
          const hlScale = Math.max(0.86, 1 - absD * 0.14);
          const hlOpacity = absD > 0.9 ? 0 : Math.max(0, 1 - Math.pow(absD / 0.85, 1.35));
          const hlBlur = Math.min(10, Math.max(0, absD - 0.12) * 11);
          hlEl.style.transform = `translate3d(${hlXVw.toFixed(2)}vw, ${hlYPct.toFixed(1)}%, 0) scale(${hlScale.toFixed(4)})`;
          hlEl.style.opacity = hlOpacity.toFixed(3);
          hlEl.style.filter = hlBlur > 0.2 ? `blur(${hlBlur.toFixed(1)}px)` : 'none';
        }

        if (!el) return;

        // Horizontal infinite-style trajectory
        const xVw = d * spacingVw;
        // Depth-of-field scale, blur & opacity
        const scale = Math.max(0.52, 1 - absD * 0.36);

        // Realistic depth-of-field blur for neighbors
        const blurPx = Math.min(14, Math.pow(Math.max(0, absD - 0.08), 1.25) * 9.5);
        const opacity = absD > 1.45 ? 0 : Math.max(0, 1 - Math.max(0, absD - 0.25) * 0.72);

        // Keep slightly higher z-index for center bike
        const zIndex = absD < 0.5 ? 25 : absD < 1.2 ? 15 : 5;

        el.style.transform = `translate3d(calc(-50% + ${xVw.toFixed(2)}vw), -50%, 0) scale(${scale.toFixed(4)})`;
        el.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = absD < 0.38 ? 'auto' : 'none';
      });

      // Subtle dynamic spotlight shift following scroll velocity feel
      if (spotlightRef.current) {
        const nearest = ((Math.round(pos) % N) + N) % N;
        spotlightRef.current.style.background = `radial-gradient(circle at 50% 48%, ${BIKES[nearest].spotlightColor} 0%, transparent 62%)`;
      }
    },
    [N]
  );

  // Navigate to a specific bike index smoothly via ScrollTrigger scroll position
  const navigateToIndex = useCallback(
    (targetIdx: number) => {
      const wrapped = ((targetIdx % N) + N) % N;
      const st = scrollTriggerRef.current;

      if (st) {
        const progress = wrapped / (N - 1);
        const targetScroll = st.start + (st.end - st.start) * progress;
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      } else {
        onActiveIndexChange(wrapped);
        applyCarouselState(wrapped);
      }
    },
    [N, applyCarouselState, onActiveIndexChange]
  );

  // Set up 400vh pinned GSAP ScrollTrigger carousel
  useEffect(() => {
    const trigger = triggerRef.current;
    const stage = stageRef.current;
    if (!trigger || !stage) return;

    applyCarouselState(activeIndexRef.current);

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: trigger,
        start: 'top top',
        end: '+=300%', // Total hero scroll distance = 100vh + 300vh = 400vh
        pin: stage,
        pinSpacing: true,
        scrub: 0.75,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const floatPos = self.progress * (N - 1);
          applyCarouselState(floatPos);
          const snapped = Math.round(floatPos);
          if (snapped !== activeIndexRef.current && snapped >= 0 && snapped < N) {
            onActiveIndexChange(snapped);
          }
        },
      });
      scrollTriggerRef.current = st;
    }, triggerRef);

    const handleResize = () => {
      applyCarouselState(visualPosRef.current);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [N, applyCarouselState, onActiveIndexChange]);

  // Smooth subtle pulse animation when active bike is clicked to toggle headline copy
  useEffect(() => {
    const activeHl = headlineRefs.current[activeIndex];
    if (!activeHl || activeIndex !== 0) return;
    gsap.fromTo(
      activeHl,
      { yPercent: taglineOpen ? 28 : -28, opacity: 0.2 },
      { yPercent: 0, opacity: 1, duration: 0.48, ease: 'power3.out' }
    );
  }, [taglineOpen, activeIndex]);

  // Reset Magenta click-toggle when scrolling to another bike
  useEffect(() => {
    if (activeIndex !== 0 && taglineOpen) {
      setTaglineOpen(false);
    }
  }, [activeIndex, taglineOpen]);

  // Keyboard navigation (ArrowLeft / ArrowRight / Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateToIndex(activeIndexRef.current + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateToIndex(activeIndexRef.current - 1);
      } else if (e.key === 'Escape' && taglineOpenRef.current) {
        setTaglineOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigateToIndex]);

  // Mobile / Touch horizontal swipe support
  const handlePointerDown = (e: React.PointerEvent) => {
    pointerStartX.current = e.clientX;
    pointerStartY.current = e.clientY;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (pointerStartX.current === null || pointerStartY.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    const dy = e.clientY - pointerStartY.current;
    pointerStartX.current = null;
    pointerStartY.current = null;

    // Trigger carousel step only on deliberate horizontal swipe
    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        navigateToIndex(activeIndexRef.current + 1);
      } else {
        navigateToIndex(activeIndexRef.current - 1);
      }
    }
  };

  const handleBikeClick = (bikeIdx: number) => {
    if (bikeIdx !== activeIndex) {
      navigateToIndex(bikeIdx);
      return;
    }
    setTaglineOpen((prev) => !prev);
  };

  return (
    <section
      id="hero-stage"
      ref={triggerRef}
      aria-label="Gurung Velocity Superbike Showcase"
      className="relative w-full"
    >
      {/* Fullscreen Pinned Viewport Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative flex h-[100svh] w-full flex-col justify-between overflow-hidden select-none touch-pan-y"
      >
        {/* Synchronized Gradient Backgrounds (crossfaded via scroll position) */}
        {BIKES.map((bike, i) => (
          <div
            key={`bg-${bike.id}`}
            ref={(el) => {
              bgRefs.current[i] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-none will-change-[opacity]"
            style={{
              background: bike.bgGradient,
              opacity: i === activeIndex ? 1 : 0,
            }}
          />
        ))}

        {/* Studio Radial Spotlight + Micro Grain */}
        <div
          ref={spotlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-colors duration-500"
          style={{
            background: `radial-gradient(circle at 50% 48%, ${activeBike.spotlightColor} 0%, transparent 62%)`,
          }}
        />
        <div aria-hidden="true" className="studio-grain pointer-events-none absolute inset-0" />

        {/* Subtle horizon floor sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[36vh]"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.28) 52%, rgba(9,9,11,0.88) 100%)',
          }}
        />

        {/* Top Spacer for Fixed Header */}
        <div className="h-16 sm:h-20" />

        {/* Enormous Uppercase Background Typography (Albert Sans Medium) */}
        <div className="pointer-events-none absolute inset-x-0 top-[11.5%] z-10 flex flex-col items-center justify-center px-4 text-center sm:top-[11%] md:top-[10.5%]">
          {/* Model Index Meta Chip — positioned cleanly ABOVE the giant headline */}
          <div className="mb-1.5 flex items-center gap-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.24em] text-white/80 sm:mb-2 sm:text-[11px]">
            <span>{activeBike.code}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFE033]" />
            <span>{activeBike.name}</span>
            <span className="hidden h-1 w-1 rounded-full bg-white/40 sm:inline-block" />
            <span className="hidden rounded-full border border-white/25 bg-black/30 px-2.5 py-0.5 text-[9px] text-white/85 sm:inline-block">
              {activeBike.viewBadge}
            </span>
          </div>

          <div className="relative flex w-full max-w-[1600px] items-center justify-center">
            <h1 className="headline-mask relative flex h-[1.22em] w-full items-center justify-center py-2 font-display font-medium uppercase leading-[0.94] tracking-[-0.03em] text-white/95" style={{ fontSize: 'clamp(2.45rem, 11vw, 11rem)' }}>
              {BIKES.map((bike, i) => {
                const label = i === 0 ? (taglineOpen ? bike.tagline : MAIN_HEADLINE) : bike.tagline;
                return (
                  <span
                    key={`hl-${bike.id}`}
                    ref={(el) => {
                      headlineRefs.current[i] = el;
                    }}
                    aria-hidden={i !== activeIndex}
                    className="absolute inset-0 flex items-center justify-center whitespace-nowrap will-change-[transform,opacity,filter]"
                    style={{
                      fontSize:
                        i === 0
                          ? 'clamp(2.55rem, 11.4vw, 11.2rem)'
                          : 'clamp(2.25rem, 9.8vw, 9.8rem)',
                      textShadow:
                        i === 0
                          ? '0 12px 48px rgba(0,0,0,0.28)'
                          : `0 12px 48px ${bike.accentGlow}`,
                      opacity: i === activeIndex ? 1 : 0,
                    }}
                  >
                    {label}
                  </span>
                );
              })}
            </h1>
          </div>
        </div>

        {/* Infinite-Style 4-Superbike Horizontal Carousel Stage */}
        <div className="relative z-20 flex-1 w-full">
          {BIKES.map((bike, i) => {
            const isActive = i === activeIndex;
            return (
              <div
                key={bike.id}
                ref={(el) => {
                  bikeRefs.current[i] = el;
                }}
                onClick={() => handleBikeClick(i)}
                role="button"
                tabIndex={isActive ? 0 : -1}
                aria-label={`${bike.name} (${bike.colorName}). ${
                  isActive
                    ? 'Click to toggle headline tagline'
                    : 'Click to bring into center view'
                }`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleBikeClick(i);
                  }
                }}
                className="group absolute left-1/2 top-[53%] cursor-pointer focus:outline-none will-change-[transform,filter,opacity]"
                style={{
                  width: 'clamp(310px, 60vw, 940px)',
                  height: 'clamp(230px, 46vh, 490px)',
                }}
              >
                {/* Grounded Contact Shadow directly beneath tires */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full blur-2xl"
                  style={{
                    bottom: '2%',
                    width: '84%',
                    height: '16%',
                    background: `radial-gradient(ellipse at center, ${bike.shadowTint} 0%, transparent 72%)`,
                  }}
                />
                {/* Crisp Inner Contact Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full blur-md"
                  style={{
                    bottom: '5%',
                    width: '72%',
                    height: '6%',
                    background: 'rgba(0, 0, 0, 0.72)',
                  }}
                />

                {/* Original Transparent Motorcycle Image (consistent size, full visibility, centered) */}
                <img
                  src={bike.image}
                  alt={`${bike.name} in ${bike.colorName}`}
                  draggable={false}
                  className={`bike-img-nodrag relative block h-full w-full object-contain object-center transition-transform duration-500 ${
                    isActive ? 'group-hover:scale-[1.022]' : ''
                  }`}
                  style={{
                    filter: 'drop-shadow(0 18px 26px rgba(0, 0, 0, 0.38))',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Circular Yellow Navigation Arrows */}
        <button
          type="button"
          onClick={() => navigateToIndex(activeIndex - 1)}
          aria-label="Previous superbike"
          className="absolute left-3 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFE033] text-black shadow-[0_10px_28px_rgba(255,224,51,0.38)] transition-all duration-200 hover:scale-110 hover:bg-[#ffea66] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-6 sm:h-13 sm:w-13 md:left-8 md:h-14 md:w-14"
        >
          <ChevronLeft className="h-6 w-6 stroke-[2.5]" />
        </button>
        <button
          type="button"
          onClick={() => navigateToIndex(activeIndex + 1)}
          aria-label="Next superbike"
          className="absolute right-3 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFE033] text-black shadow-[0_10px_28px_rgba(255,224,51,0.38)] transition-all duration-200 hover:scale-110 hover:bg-[#ffea66] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-6 sm:h-13 sm:w-13 md:right-8 md:h-14 md:w-14"
        >
          <ChevronRight className="h-6 w-6 stroke-[2.5]" />
        </button>

        {/* Bottom Dock: Color Swatches + @image2 Signature Key Stats Bar */}
        <div className="relative z-30 mx-auto w-full max-w-[1160px] px-3 pb-3 sm:px-6 sm:pb-4">
          {/* Color Selection Swatches + Scroll Indicator */}
          <div className="mb-2.5 flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2 sm:gap-2.5" role="tablist" aria-label="Select superbike colorway">
              {BIKES.map((bike, i) => {
                const isSelected = i === activeIndex;
                return (
                  <button
                    key={`swatch-${bike.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`${bike.colorName} — ${bike.name}`}
                    onClick={() => navigateToIndex(i)}
                    className={`group flex items-center gap-2 rounded-full border px-2 py-1 backdrop-blur-md transition-all duration-250 focus:outline-none ${
                      isSelected
                        ? 'border-white/50 bg-black/65 pr-3 text-white shadow-lg'
                        : 'border-white/15 bg-black/35 text-white/65 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded-full transition-transform duration-200 sm:h-4 sm:w-4 ${
                        isSelected ? 'scale-110 ring-2 ring-white/80' : 'group-hover:scale-110'
                      }`}
                      style={{
                        backgroundColor: bike.swatchHex,
                        boxShadow: isSelected ? `0 0 14px ${bike.swatchHex}` : 'none',
                      }}
                    />
                    <span
                      className={`font-display text-[11px] font-semibold uppercase tracking-wider ${
                        isSelected ? 'inline-block' : 'hidden md:inline-block'
                      }`}
                    >
                      {bike.colorName}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Scroll progress pill */}
            <div className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/75">
              <span className="hidden sm:inline">Scroll</span>
              <span className="tabular-nums font-bold text-[#FFE033]">
                0{activeIndex + 1} / 0{N}
              </span>
            </div>
          </div>

          {/* @image2 Signature Dark Key Stats Bar (clickable!) */}
          <SignatureStatsBar bike={activeBike} variant="hero" />
        </div>
      </div>
    </section>
  );
};
