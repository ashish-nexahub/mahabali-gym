import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Dumbbell, Flame, Sparkles, Timer, Zap } from 'lucide-react';

interface BajrangBaliShowcaseProps {
  coachesCount: number;
}

const PILLARS = [
  {
    id: 'strength',
    label: 'Strength',
    sanskrit: 'बल',
    title: 'Calibrated Iron & Power Pit',
    mantra: 'True strength begins where comfort ends.',
    glow: 'from-amber-500/35 via-orange-500/20 to-transparent',
    ring: 'border-amber-400/50',
    accent: 'text-amber-400',
    statIdx: 0,
  },
  {
    id: 'discipline',
    label: 'Discipline',
    sanskrit: 'नियम',
    title: 'Coach-Guided Transformation',
    mantra: 'Every single rep is an offering of consistency.',
    glow: 'from-orange-600/35 via-rose-500/20 to-transparent',
    ring: 'border-orange-400/50',
    accent: 'text-orange-400',
    statIdx: 1,
  },
  {
    id: 'energy',
    label: 'Recovery',
    sanskrit: 'तेज',
    title: 'Steam, Sauna & Hygiene First',
    mantra: 'Train with fire. Recover with serenity.',
    glow: 'from-emerald-500/30 via-amber-500/20 to-transparent',
    ring: 'border-emerald-400/50',
    accent: 'text-emerald-400',
    statIdx: 2,
  },
  {
    id: 'devotion',
    label: 'Dedication',
    sanskrit: 'निष्ठा',
    title: '14,000 Sq. Ft. Sector 18 Arena',
    mantra: 'Rise at 5 AM. Honor the temple of fitness.',
    glow: 'from-yellow-400/35 via-amber-600/20 to-transparent',
    ring: 'border-yellow-400/50',
    accent: 'text-yellow-300',
    statIdx: -1,
  },
] as const;

export const BajrangBaliShowcase: React.FC<BajrangBaliShowcaseProps> = ({ coachesCount }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, spotX: 50, spotY: 50 });
  const [activePillarId, setActivePillarId] = useState<string>('strength');
  const [boostPulse, setBoostPulse] = useState(0);

  const activePillar = PILLARS.find((p) => p.id === activePillarId) || PILLARS[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      x: (0.5 - py) * 10,
      y: (px - 0.5) * 10,
      spotX: Math.round(px * 100),
      spotY: Math.round(py * 100),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, spotX: 50, spotY: 50 });
  };

  const stats = [
    { icon: Dumbbell, value: '4 Zones', label: 'Training Arenas', color: 'text-amber-500' },
    { icon: Award, value: `${coachesCount}+`, label: 'Pro Coaches', color: 'text-emerald-500' },
    { icon: Timer, value: '99%', label: 'Hygiene Score', color: 'text-sky-500' },
  ];

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX: tilt.x,
        rotateY: tilt.y,
      }}
      transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      style={{ transformStyle: 'preserve-3d' }}
      className="relative rounded-3xl border border-amber-500/35 bg-white/95 p-4 shadow-2xl shadow-amber-500/15 dark:border-amber-500/25 dark:bg-zinc-950/95 sm:p-5"
    >
      {/* Interactive Artwork Stage */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-[#09090b]">
        {/* Dynamic Cursor Spotlight */}
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            background: `radial-gradient(280px circle at ${tilt.spotX}% ${tilt.spotY}%, rgba(245, 158, 11, 0.22), transparent 65%)`,
          }}
        />

        {/* Rotating Aura Rings */}
        <div
          className={`pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed ${activePillar.ring} opacity-60 animate-[spin_36s_linear_infinite]`}
        />
        <div
          className={`pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr ${activePillar.glow} blur-2xl`}
        />

        {/* Boost Pulse Ring */}
        <AnimatePresence>
          {boostPulse > 0 && (
            <motion.div
              key={boostPulse}
              initial={{ scale: 0.6, opacity: 0.85 }}
              animate={{ scale: 1.55, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-400"
            />
          )}
        </AnimatePresence>

        {/* Top Arena HUD Pill */}
        <div className="relative z-20 flex items-center justify-between px-4 pt-3.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-zinc-950/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-300 backdrop-blur">
            <Flame className="h-3 w-3 text-orange-400" />
            Shri BajrangBali • Patron of Strength
          </span>
          <span className="rounded-full bg-zinc-900/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-zinc-300 backdrop-blur">
            5 AM – 11 PM
          </span>
        </div>

        {/* Center BajrangBali Image */}
        <div className="relative z-10 mx-auto flex max-w-[330px] items-center justify-center px-3 pt-1">
          <motion.img
            key={boostPulse}
            src="/bajrangbali-hero.jpg"
            alt="Shri BajrangBali — Mahabali Gym Strength Emblem"
            initial={{ scale: 0.98 }}
            animate={{ scale: boostPulse > 0 ? [1, 1.04, 1] : 1 }}
            transition={{ duration: 0.5 }}
            className="h-[270px] w-full rounded-xl object-cover object-top drop-shadow-[0_12px_32px_rgba(245,158,11,0.3)] sm:h-[295px]"
          />
          {/* Smooth bottom fade into caption */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09090b] via-[#09090b]/75 to-transparent" />
        </div>

        {/* Bottom Caption Overlay + Interactive Boost CTA */}
        <div className="relative z-20 -mt-7 flex items-end justify-between gap-2 px-4 pb-3.5">
          <div>
            <p className={`text-[11px] font-bold uppercase tracking-wider ${activePillar.accent}`}>
              {activePillar.sanskrit} • {activePillar.title}
            </p>
            <p className="mt-0.5 text-xs font-medium text-zinc-200">
              &ldquo;{activePillar.mantra}&rdquo;
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setBoostPulse((c) => c + 1);
              const nextIdx = (PILLARS.findIndex((p) => p.id === activePillarId) + 1) % PILLARS.length;
              setActivePillarId(PILLARS[nextIdx].id);
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-[11px] font-extrabold text-zinc-950 shadow-lg shadow-amber-500/30 transition hover:scale-105"
          >
            <Zap className="h-3.5 w-3.5" />
            Jai BajrangBali
          </button>
        </div>
      </div>

      {/* Interactive 4-Pillar Aura Selector */}
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {PILLARS.map((pillar) => {
          const isActive = pillar.id === activePillarId;
          return (
            <button
              key={pillar.id}
              type="button"
              onClick={() => setActivePillarId(pillar.id)}
              className={`rounded-xl border px-2 py-2 text-center transition ${
                isActive
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 shadow-sm dark:text-amber-300'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-amber-400/60 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400'
              }`}
            >
              <span className="block text-[11px] font-extrabold">{pillar.sanskrit}</span>
              <span className="block text-[10px] font-semibold">{pillar.label}</span>
            </button>
          );
        })}
      </div>

      {/* Arena Quick Metrics */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {stats.map((st, idx) => {
          const Icon = st.icon;
          const highlighted = activePillar.statIdx === idx;
          return (
            <div
              key={st.label}
              className={`rounded-xl border p-2.5 transition ${
                highlighted
                  ? 'border-amber-500/60 bg-amber-50/80 dark:bg-amber-500/10'
                  : 'border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50'
              }`}
            >
              <Icon className={`mx-auto h-4 w-4 ${st.color}`} />
              <p className="mt-1 font-mono text-base font-bold text-zinc-900 dark:text-white">
                {st.value}
              </p>
              <p className="text-[10px] text-zinc-500">{st.label}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">
        <Sparkles className="h-3 w-3 text-amber-500" />
        <span>Hover or click Jai BajrangBali &amp; Pillars to interact</span>
      </div>
    </motion.div>
  );
};
