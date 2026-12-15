import React, { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Interactive 3D perspective card with pointer tilt and specular highlight.
 * Smooth on desktop hover and tactile tap spring on mobile.
 */
export function TiltCard3D({
  children,
  className = '',
  intensity = 7,
  onClick,
  delay = 0,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setTilt({
      rx: (0.5 - py) * intensity,
      ry: (px - 0.5) * intensity,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const reset = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  return (
    <div className="perspective-1000">
      <motion.div
        initial={{ opacity: 0, y: 16, rotateX: 6 }}
        animate={{
          opacity: 1,
          y: 0,
          rotateX: tilt.rx,
          rotateY: tilt.ry,
        }}
        whileTap={onClick ? { scale: 0.985 } : undefined}
        transition={{
          opacity: { duration: 0.35, delay },
          y: { duration: 0.4, delay },
          rotateX: { type: 'spring', stiffness: 260, damping: 22 },
          rotateY: { type: 'spring', stiffness: 260, damping: 22 },
        }}
        onPointerMove={handleMove}
        onPointerLeave={reset}
        onClick={onClick}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative overflow-hidden transition-shadow duration-300 ${
          onClick ? 'cursor-pointer' : ''
        } ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(243, 190, 84, 0.16), transparent 55%)`,
          }}
        />
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 3D depth transition container for route/tab switches.
 */
export function PageTransition3D({ pageKey, children }) {
  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 14, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.99 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5 md:space-y-6"
    >
      {children}
    </motion.div>
  );
}

/**
 * Semantic pill status badge matching Stitch design system.
 */
export function StatusBadge({ value }) {
  const styles = {
    Delayed:
      'bg-rose-500/12 text-rose-700 border-rose-500/25 dark:bg-rose-500/20 dark:text-rose-300',
    Rejected:
      'bg-rose-500/12 text-rose-700 border-rose-500/25 dark:bg-rose-500/20 dark:text-rose-300',
    'Ready for Delivery':
      'bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/20 dark:text-emerald-300',
    Approved:
      'bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/20 dark:text-emerald-300',
    'Quality Check':
      'bg-sky-500/12 text-sky-700 border-sky-500/25 dark:bg-sky-500/20 dark:text-sky-300',
  };

  const cls =
    styles[value] ||
    'bg-amber-500/14 text-amber-800 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-300';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide whitespace-nowrap ${cls}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {value}
    </span>
  );
}
