import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useSite } from '../context/SiteContext';
import { CINEMATIC_EASE } from './MotionPrimitives';

const INTRO_DURATION_MS = 6000;

export function CinematicIntro({ onComplete }: { onComplete: () => void }) {
  const { settings } = useSite();
  const prefersReducedMotion = useReducedMotion();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, INTRO_DURATION_MS - 700);

    const doneTimer = setTimeout(() => {
      onComplete();
    }, INTRO_DURATION_MS);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete, prefersReducedMotion]);

  const handleSkip = () => {
    setExiting(true);
    setTimeout(onComplete, 420);
  };

  if (prefersReducedMotion) return null;

  const brandName = settings.brokerName || 'Edi Carlos Fragoso';

  return (
    <AnimatePresence>
      <motion.div
        key="cinematic-intro"
        initial={{ opacity: 1 }}
        animate={exiting ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: CINEMATIC_EASE }}
        className={`fixed inset-0 z-50 bg-[#08090C] text-white flex flex-col items-center justify-center overflow-hidden select-none ${
          exiting ? 'pointer-events-none' : ''
        }`}
      >
        {/* Subtle atmospheric twilight depth — open gradient, no box or circle borders */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.75, 0.9] }}
          transition={{ duration: 4.5, ease: 'easeOut' }}
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 75% 55% at 50% 44%, rgba(166, 132, 86, 0.14) 0%, rgba(18, 22, 30, 0.55) 48%, rgba(8, 9, 12, 1) 100%)',
          }}
        />

        {/* Free-floating grand architectural residence drawing + handwritten/editorial brand reveal */}
        <motion.div
          initial={{ scale: 0.97 }}
          animate={{ scale: 1.02 }}
          transition={{ duration: 5.8, ease: 'easeOut' }}
          className="relative z-10 w-full max-w-[980px] px-4 sm:px-8 flex flex-col items-center justify-center"
        >
          {/* Large free-form architectural residence perspective elevation (no enclosing circle or square) */}
          <svg
            viewBox="0 0 960 410"
            className="w-full h-auto max-h-[54vh] overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              {/* Fading horizon gradients so lines dissolve freely into open space */}
              <linearGradient id="horizonFade" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D7BE96" stopOpacity="0" />
                <stop offset="18%" stopColor="#D7BE96" stopOpacity="0.45" />
                <stop offset="82%" stopColor="#D7BE96" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#D7BE96" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="bronzeStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F4E9D7" />
                <stop offset="50%" stopColor="#D7BE96" />
                <stop offset="100%" stopColor="#9D7B4F" />
              </linearGradient>

              <linearGradient id="glassWarmGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E9BA72" stopOpacity="0.34" />
                <stop offset="65%" stopColor="#C98D46" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#1B1F27" stopOpacity="0.06" />
              </linearGradient>

              <linearGradient id="poolReflection" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#D7BE96" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#08090C" stopOpacity="0" />
              </linearGradient>

              <filter id="softArchitectGlow" x="-15%" y="-15%" width="130%" height="130%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Open fading ground & perspective extension lines (free-floating, no box) */}
            <motion.line
              x1="10"
              y1="322"
              x2="950"
              y2="322"
              stroke="url(#horizonFade)"
              strokeWidth="1.1"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.4, delay: 0.05, ease: CINEMATIC_EASE }}
            />
            <motion.line
              x1="60"
              y1="336"
              x2="900"
              y2="336"
              stroke="url(#horizonFade)"
              strokeWidth="0.7"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.55 }}
              transition={{ duration: 1.5, delay: 0.2, ease: CINEMATIC_EASE }}
            />

            {/* Warm interior twilight light emerging inside the residence glass bays */}
            <motion.polygon
              points="358,158 706,158 706,244 358,244"
              fill="url(#glassWarmGlow)"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.95] }}
              transition={{ duration: 1.6, delay: 2.3, ease: 'easeOut' }}
            />
            <motion.polygon
              points="376,244 734,244 734,322 376,322"
              fill="url(#glassWarmGlow)"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.85] }}
              transition={{ duration: 1.6, delay: 2.55, ease: 'easeOut' }}
            />

            {/* Infinity reflection pool subtle shimmer */}
            <motion.polygon
              points="160,322 695,322 655,368 125,368"
              fill="url(#poolReflection)"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.85] }}
              transition={{ duration: 1.5, delay: 2.8, ease: 'easeOut' }}
            />

            {/* Left organic highland pine silhouettes (Caçador Araucária nuance, ultra-subtle strokes) */}
            <motion.path
              d="M 118 322 L 118 195 M 86 218 Q 118 202 150 218 M 96 202 Q 118 188 140 202 M 104 188 Q 118 178 132 188"
              stroke="#9D7B4F"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.3, delay: 1.8, ease: CINEMATIC_EASE }}
            />
            <motion.path
              d="M 848 322 L 848 214 M 822 232 Q 848 220 874 232 M 830 218 Q 848 206 866 218"
              stroke="#9D7B4F"
              strokeOpacity="0.38"
              strokeWidth="1.1"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, delay: 2.0, ease: CINEMATIC_EASE }}
            />

            {/* Main Architectural Roofline & Upper Cantilever */}
            <motion.path
              d="M 176 196 L 456 68 L 762 146 L 762 160 L 342 160 L 342 244 L 194 244 L 194 188"
              stroke="url(#bronzeStroke)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#softArchitectGlow)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.0, delay: 0.35, ease: CINEMATIC_EASE }}
            />

            {/* Upper Sloped Fascia & Architectural Ridge Detail */}
            <motion.path
              d="M 164 190 L 456 54 L 778 138"
              stroke="#F7F6F3"
              strokeOpacity="0.92"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.8, delay: 0.55, ease: CINEMATIC_EASE }}
            />

            {/* Upper Cantilevered Terrace & Glass Balustrade */}
            <motion.path
              d="M 194 218 L 342 218 M 214 218 L 214 244 M 248 218 L 248 244 M 282 218 L 282 244 M 316 218 L 316 244"
              stroke="#D7BE96"
              strokeOpacity="0.72"
              strokeWidth="1.05"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.3, delay: 1.2, ease: CINEMATIC_EASE }}
            />

            {/* Upper Glass Curtain Wall & Mullions */}
            <motion.path
              d="M 358 160 L 358 244 M 428 160 L 428 244 M 498 160 L 498 244 M 568 160 L 568 244 M 638 160 L 638 244 M 706 160 L 706 244"
              stroke="#F4E9D7"
              strokeOpacity="0.82"
              strokeWidth="1.25"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.4, delay: 1.0, ease: CINEMATIC_EASE }}
            />

            {/* Ground Floor Pavilion, Stone Pillar & Volumetric Slab */}
            <motion.path
              d="M 222 244 L 748 244 L 748 322 M 222 244 L 222 322 M 276 244 L 276 322 M 376 244 L 376 322 M 734 244 L 734 322"
              stroke="url(#bronzeStroke)"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.6, delay: 1.15, ease: CINEMATIC_EASE }}
            />

            {/* Lower Floor-to-Ceiling Sliding Glass Bays */}
            <motion.path
              d="M 448 244 L 448 322 M 520 244 L 520 322 M 592 244 L 592 322 M 664 244 L 664 322"
              stroke="#F4E9D7"
              strokeOpacity="0.78"
              strokeWidth="1.15"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.25, delay: 1.65, ease: CINEMATIC_EASE }}
            />

            {/* Stone Wall Texture Accents & Floating Entry Steps */}
            <motion.path
              d="M 228 264 L 270 264 M 228 284 L 270 284 M 228 304 L 270 304 M 700 322 L 786 322 M 716 334 L 774 334"
              stroke="#D7BE96"
              strokeOpacity="0.65"
              strokeWidth="1"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, delay: 1.9, ease: CINEMATIC_EASE }}
            />

            {/* Pool Horizon Water Shimmer Lines */}
            <motion.path
              d="M 180 344 L 330 344 M 380 352 L 580 352 M 235 362 L 420 362"
              stroke="#D7BE96"
              strokeOpacity="0.4"
              strokeWidth="0.9"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.3, delay: 2.35, ease: CINEMATIC_EASE }}
            />
          </svg>

          {/* Site Name Write-On Reveal (Stroke writing -> Luminous fill) */}
          <div className="w-full flex flex-col items-center text-center -mt-2 sm:-mt-4 space-y-3">
            <svg
              viewBox="0 0 920 110"
              className="w-full max-w-[860px] h-auto overflow-visible"
              aria-label={brandName}
            >
              {/* Stroke writing pass */}
              <motion.text
                x="50%"
                y="76"
                textAnchor="middle"
                className="font-display"
                style={{
                  fontSize: 'clamp(42px, 6.2vw, 70px)',
                  fontWeight: 600,
                  letterSpacing: '-0.015em',
                }}
                fill="transparent"
                stroke="#E7D3B0"
                strokeWidth="1.25"
                strokeDasharray="680"
                initial={{ strokeDashoffset: 680, opacity: 0.2 }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{ duration: 2.2, delay: 2.1, ease: CINEMATIC_EASE }}
              >
                {brandName}
              </motion.text>

              {/* Luminous solid fill settling smoothly */}
              <motion.text
                x="50%"
                y="76"
                textAnchor="middle"
                className="font-display"
                style={{
                  fontSize: 'clamp(42px, 6.2vw, 70px)',
                  fontWeight: 600,
                  letterSpacing: '-0.015em',
                }}
                fill="#FFFFFF"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.1, delay: 3.45, ease: 'easeOut' }}
              >
                {brandName}
              </motion.text>
            </svg>

            {/* Editorial Subtitle Sweep */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 3.9, ease: CINEMATIC_EASE }}
              className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#D7BE96]"
            >
              <span>Imóveis em Caçador e Região</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>Compra · Venda · Investimento</span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span>{settings.creci}</span>
            </motion.div>
          </div>
        </motion.div>

        {/* Discreet Skip Control */}
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          whileHover={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          onClick={handleSkip}
          className="fixed bottom-6 right-6 z-20 rounded-full border border-white/15 bg-white/5 backdrop-blur-md px-5 py-2 text-[11px] uppercase tracking-[0.2em] text-white/80 hover:bg-white/15 transition-colors cursor-pointer"
        >
          Pular Intro
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
}
