import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Gem,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import Jewel3DScene from './Jewel3DScene';
import { TiltCard3D } from './Motion3D';

export default function LoginView({ onLogin, error, dark, onToggleDark }) {
  const [email, setEmail] = useState('owner@socioledger.demo');
  const [password, setPassword] = useState('Owner@123');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const demoAccounts = [
    {
      label: 'Owner',
      sub: 'Full ERP + Approvals',
      email: 'owner@socioledger.demo',
      pass: 'Owner@123',
      tone: 'from-amber-500/15 to-amber-500/5 border-amber-500/30',
    },
    {
      label: 'Customer · Riya',
      sub: 'Orders & Requests',
      email: 'riya@example.demo',
      pass: 'Customer@123',
      tone: 'from-sky-500/15 to-sky-500/5 border-sky-500/25',
    },
    {
      label: 'Customer · Karan',
      sub: 'Scoped Portal',
      email: 'karan@example.demo',
      pass: 'Customer@123',
      tone: 'from-emerald-500/15 to-emerald-500/5 border-emerald-500/25',
    },
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onLogin(email, password);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mesh-bg relative min-h-screen overflow-hidden bg-background text-ink transition-colors duration-300 dark:bg-[#090d16] dark:text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* Left: Auth Form */}
        <div className="relative z-10 flex flex-col justify-between px-5 py-6 sm:px-10 lg:col-span-5 lg:px-12 lg:py-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold/40 bg-gradient-to-br from-amber-100 via-amber-50 to-amber-200/70 text-gold-deep shadow-sm dark:from-amber-500/20 dark:to-amber-700/10 dark:text-gold-bright">
                <Gem size={22} />
              </div>
              <div>
                <div className="font-display text-lg font-extrabold tracking-tight">
                  SocioLedger
                </div>
                <div className="text-[10px] font-semibold tracking-[0.2em] text-ink-muted uppercase dark:text-slate-400">
                  Jewellery ERP SaaS
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleDark}
              aria-label="Toggle theme"
              className="glass-card flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted transition hover:text-gold-deep dark:text-slate-300 dark:hover:text-gold-bright"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="my-6 lg:my-8"
          >
            {/* Mobile-only compact 3D stage */}
            <div className="relative mb-6 overflow-hidden rounded-2xl border border-gold/25 bg-gradient-to-br from-obsidian via-slate-900 to-slate-950 p-4 text-white shadow-xl lg:hidden">
              <div className="flex items-center gap-3">
                <div className="h-28 w-28 shrink-0">
                  <Jewel3DScene variant="hero" className="h-full w-full" />
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/15 px-2.5 py-0.5 text-[10px] font-semibold text-gold-bright">
                    <Sparkles size={11} /> 3D Concept Demo
                  </span>
                  <h2 className="mt-2 font-display text-lg font-bold leading-snug">
                    Luxury Jewellery ERP & AI
                  </h2>
                  <p className="mt-1 text-xs text-slate-300">
                    Live stock weights, karigar stages & role-scoped AI assistant.
                  </p>
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-gold-deep uppercase dark:text-gold-bright">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Unofficial Product Concept
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted dark:text-slate-400">
              Sign in as a business owner or customer to explore the interactive 3D ERP workspace.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-muted dark:text-slate-300">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-900/10 bg-white/90 px-3.5 py-3 text-sm outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/15 dark:border-white/10 dark:bg-slate-900/80 dark:text-white"
                  placeholder="owner@socioledger.demo"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-muted dark:text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-900/10 bg-white/90 px-3.5 py-3 pr-11 text-sm outline-none transition focus:border-gold focus:ring-4 focus:ring-gold/15 dark:border-white/10 dark:bg-slate-900/80 dark:text-white"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="gold-cta flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold transition active:scale-[0.99] disabled:opacity-60"
              >
                {submitting ? 'Signing in…' : 'Enter SaaS Workspace'}
                <ArrowUpRight size={17} />
              </button>
            </form>

            {/* Quick demo account switcher */}
            <div className="glass-card mt-6 rounded-2xl p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-bold text-ink dark:text-slate-200">
                  One-tap demo accounts
                </span>
                <span className="text-[10px] font-medium text-ink-muted dark:text-slate-400">
                  Tap to fill
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.pass);
                    }}
                    className={`rounded-xl border bg-gradient-to-br p-2.5 text-left transition hover:-translate-y-0.5 active:scale-95 ${acc.tone}`}
                  >
                    <div className="text-xs font-bold text-ink dark:text-white">
                      {acc.label}
                    </div>
                    <div className="mt-0.5 text-[10px] text-ink-muted dark:text-slate-300">
                      {acc.sub}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          <div className="flex items-center justify-center gap-2 text-xs text-ink-muted dark:text-slate-400 lg:justify-start">
            <ShieldCheck size={15} className="text-emerald-600 dark:text-emerald-400" />
            <span>Sample data only · JWT role-isolated demo</span>
          </div>
        </div>

        {/* Right: 3D Showcase Stage (Desktop) */}
        <div className="relative hidden p-6 lg:col-span-7 lg:flex lg:items-center">
          <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#0b1120] via-[#131d35] to-[#090d16] p-10 text-white shadow-2xl">
            {/* Ambient glow */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-400/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-amber-200 backdrop-blur-md">
                <Sparkles size={14} className="text-gold-bright" />
                Atelier Intelligence · Surat Flagship
              </span>
              <span className="text-xs text-slate-400">Mobile + Web Responsive</span>
            </div>

            {/* Interactive 3D Three.js Stage */}
            <div className="relative z-10 my-4 grid grid-cols-12 items-center gap-4">
              <div className="col-span-7 h-[330px]">
                <Jewel3DScene variant="login" className="h-full w-full cursor-grab" />
              </div>
              <div className="col-span-5 space-y-3">
                <TiltCard3D className="rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-xl">
                  <div className="text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                    24K Gold Vault
                  </div>
                  <div className="mt-1 font-display text-2xl font-bold tabular-nums">
                    268.40 g
                  </div>
                  <div className="mt-1 text-xs text-slate-300">
                    Available net weight across 22K & 18K stock
                  </div>
                </TiltCard3D>
                <TiltCard3D
                  delay={0.1}
                  className="rounded-2xl border border-white/15 bg-white/8 p-4 backdrop-blur-xl"
                >
                  <div className="text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                    Multilingual AI
                  </div>
                  <div className="mt-1 text-sm font-semibold">
                    “22K gold stock kitna hai?”
                  </div>
                  <div className="mt-1 text-xs text-slate-300">
                    Scoped answers in English, Hindi & Hinglish
                  </div>
                </TiltCard3D>
              </div>
            </div>

            <div className="relative z-10 space-y-5">
              <div>
                <h2 className="font-display text-4xl font-extrabold leading-tight tracking-tight">
                  Less follow-up.
                  <br />
                  <span className="bg-gradient-to-r from-amber-200 via-gold-bright to-amber-400 bg-clip-text text-transparent">
                    3D operational clarity.
                  </span>
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
                  A tactile SaaS layer over jewellery ERP workflows — crafted for owners on desktop and customers checking live order stages on mobile.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-xs text-slate-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0 text-gold-bright" />
                  <span>Verified ERP facts</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0 text-gold-bright" />
                  <span>Customer isolation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0 text-gold-bright" />
                  <span>Owner approval gate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
