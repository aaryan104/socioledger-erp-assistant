import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';

export default function FloatingAIChat({
  open,
  setOpen,
  user,
  orders = [],
  chat,
  query,
  setQuery,
  onAsk,
  asking,
}) {
  const owner = user?.role === 'owner';
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const quickQuestions = useMemo(() => {
    if (owner) {
      return [
        'Show available 22K gold stock',
        'Show 24K, 18K & Silver inventory summary',
        'Which orders are delayed or overdue?',
        'Show all active orders and karigar stages',
        'Show total outstanding payments',
        '22K sona kitna bacha hai?',
      ];
    }
    const firstCode = orders?.[0]?.order_code || 'SL-26041';
    return [
      `Where is my order ${firstCode}?`,
      'Show my order progress and karigar stages',
      'What is my pending payment balance?',
      'Are any of my orders delayed?',
      'Mera order kab tak ready hoga?',
    ];
  }, [owner, orders]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chat, open, asking]);

  const handlePickQuestion = (questionText) => {
    setQuery(questionText);
    setDropdownOpen(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
  };

  return (
    <>
      {/* Persistent Bottom-Right Floating Ask AI Button (Desktop + Mobile, Owner + Customer) */}
      {!open && (
        <motion.button
          type="button"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setOpen(true)}
          aria-label="Open AI Assistant"
          className="gold-cta fixed right-4 bottom-24 z-40 flex items-center gap-2.5 rounded-full px-4 py-3.5 text-xs font-extrabold shadow-2xl md:right-6 md:bottom-6 sm:px-5"
        >
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-obsidian text-gold-bright">
            <Sparkles size={14} />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 animate-ping rounded-full bg-emerald-400" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="font-display tracking-tight">Ask AI</span>
        </motion.button>
      )}

      {/* Unified Floating Chat Interface Modal / Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-end bg-slate-950/35 p-0 backdrop-blur-[2px] sm:p-5"
          >
            <motion.section
              initial={{ opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className={`glass-nav flex w-full flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl ${
                expanded
                  ? 'h-[92vh] sm:h-[84vh] sm:max-w-2xl'
                  : 'h-[86vh] sm:h-[620px] sm:max-w-[440px]'
              }`}
            >
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-slate-900/8 bg-gradient-to-r from-obsidian via-slate-900 to-obsidian px-4 py-3.5 text-white sm:px-5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-gold/20 text-gold-bright">
                    <Sparkles size={19} />
                    <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-obsidian" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-bold">
                      SocioLedger AI Assistant
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-amber-200/90">
                      <ShieldCheck size={12} className="text-emerald-400 shrink-0" />
                      <span className="truncate">
                        {owner ? 'Owner ERP Scope' : 'Customer Scoped'} · EN / HI / Hinglish
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    aria-label={expanded ? 'Compact chat' : 'Expand chat'}
                    className="hidden rounded-xl p-2 text-slate-300 transition hover:bg-white/10 hover:text-white sm:inline-flex"
                  >
                    {expanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close AI chat"
                    className="rounded-xl p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {/* Chat Messages Area */}
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
                {chat.map((m, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex items-start gap-2.5 ${
                      m.role === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        m.role === 'assistant'
                          ? 'bg-amber-500/15 text-gold-deep dark:text-gold-bright'
                          : 'bg-obsidian text-gold-bright dark:bg-gold dark:text-obsidian'
                      }`}
                    >
                      {m.role === 'assistant' ? <Sparkles size={15} /> : user?.name?.[0] || 'U'}
                    </div>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                        m.role === 'user'
                          ? 'rounded-tr-sm bg-obsidian text-white dark:bg-gold dark:text-obsidian'
                          : 'rounded-tl-sm border border-slate-900/8 bg-white/95 text-ink shadow-xs dark:border-white/10 dark:bg-slate-900/85 dark:text-slate-100'
                      }`}
                    >
                      <div className="whitespace-pre-line">{m.text}</div>
                      {m.meta && (
                        <div className="mt-1.5 text-[10px] opacity-65">{m.meta}</div>
                      )}
                    </div>
                  </motion.div>
                ))}

                {asking && (
                  <div className="flex items-center gap-2 text-xs text-ink-muted dark:text-slate-400">
                    <Sparkles size={14} className="animate-spin text-gold" />
                    Checking authorized ERP records…
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Questions Dropdown + Textbox Input */}
              <div className="safe-bottom relative border-t border-slate-900/8 bg-white/80 p-3.5 sm:p-4 dark:border-white/10 dark:bg-slate-950/80">
                {/* Quick Questions Dropdown */}
                <div className="relative mb-2.5">
                  <button
                    type="button"
                    aria-expanded={dropdownOpen}
                    onClick={() => setDropdownOpen((v) => !v)}
                    className="flex w-full items-center justify-between rounded-xl border border-gold/35 bg-amber-500/10 px-3.5 py-2 text-left text-xs font-semibold text-gold-deep transition hover:bg-amber-500/15 dark:text-gold-bright"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles size={13} />
                      Quick Questions (tap to fill textbox)
                    </span>
                    {dropdownOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="glass-nav absolute right-0 bottom-full left-0 z-20 mb-2 max-h-52 overflow-y-auto rounded-2xl p-1.5 shadow-2xl"
                      >
                        {quickQuestions.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => handlePickQuestion(q)}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-ink transition hover:bg-amber-500/15 hover:text-gold-deep dark:text-slate-200 dark:hover:text-gold-bright"
                          >
                            <span>{q}</span>
                            <span className="ml-2 shrink-0 text-[10px] font-bold text-gold-deep dark:text-gold-bright">
                              Fill
                            </span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Chat Input Form */}
                <form onSubmit={onAsk} className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      owner
                        ? 'Ask about 22K stock, orders, or payments...'
                        : 'Ask about your order status or balance...'
                    }
                    className="flex-1 rounded-xl border border-slate-900/12 bg-white px-3.5 py-3 text-xs outline-none transition focus:border-gold focus:ring-3 focus:ring-gold/15 sm:text-sm dark:border-white/10 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={asking || !query.trim()}
                    aria-label="Send message"
                    className="gold-cta flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:scale-95 disabled:opacity-50"
                  >
                    <Send size={17} />
                  </button>
                </form>

                <div className="mt-2 text-center text-[10px] text-ink-muted dark:text-slate-400">
                  Authorized demo records only · AI cannot mutate ERP data
                </div>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
