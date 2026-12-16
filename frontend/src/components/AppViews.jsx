import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Gem,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { formatDate, money, PRODUCTION_STAGES, stageProgress } from '../lib/api';
import { StatusBadge, TiltCard3D } from './Motion3D';
import { CashflowChart, InventoryWeightChart } from './AnalyticsCharts';

export function PanelHead({ title, sub, action, onAction }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h2 className="font-display text-base font-bold tracking-tight text-ink dark:text-white">
          {title}
        </h2>
        {sub && (
          <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">
            {sub}
          </p>
        )}
      </div>
      {action && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-gold-deep transition hover:bg-amber-500/10 dark:text-gold-bright"
        >
          {action}
          <ArrowUpRight size={14} />
        </button>
      )}
    </div>
  );
}

export function InventorySection({ inventory = [], search = '' }) {
  const [metalFilter, setMetalFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inventory.filter((item) => {
      const matchMetal = metalFilter === 'All' || item.metal === metalFilter;
      const matchQuery =
        !q ||
        item.item_name.toLowerCase().includes(q) ||
        item.purity.toLowerCase().includes(q) ||
        item.metal.toLowerCase().includes(q);
      return matchMetal && matchQuery;
    });
  }, [inventory, metalFilter, search]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <TiltCard3D className="glass-card min-w-0 rounded-2xl p-5 xl:col-span-5">
          <PanelHead
            title="Weight Allocation"
            sub="Available net vs. reserved vault weight (grams)"
          />
          <InventoryWeightChart inventory={filtered} />
        </TiltCard3D>

        <div className="glass-card min-w-0 rounded-2xl p-5 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-ink dark:text-white">
                Jewellery Inventory Ledger
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">
                Metal, purity and reserved weight from sample records
              </p>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-slate-900/5 p-1 dark:bg-white/5">
              {['All', 'Gold', 'Silver', 'Platinum'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetalFilter(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    metalFilter === m
                      ? 'bg-white text-ink shadow-sm dark:bg-slate-800 dark:text-gold-bright'
                      : 'text-ink-muted hover:text-ink dark:text-slate-400'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-900/8 bg-white/70 p-3.5 dark:border-white/10 dark:bg-slate-900/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-gold-deep dark:text-gold-bright">
                      <Gem size={17} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-ink dark:text-white">
                        {item.item_name}
                      </div>
                      <div className="text-xs text-ink-muted dark:text-slate-400">
                        {item.metal} · {item.branch || 'Surat Main'}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-gold-deep dark:text-gold-bright">
                    {item.purity}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2 border-t border-slate-900/6 pt-2.5 text-center dark:border-white/10">
                  <div>
                    <div className="text-[10px] text-ink-muted dark:text-slate-400">Gross</div>
                    <div className="text-xs font-semibold tabular-nums">{item.gross_weight}g</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-ink-muted dark:text-slate-400">Stone</div>
                    <div className="text-xs font-semibold tabular-nums">{item.stone_weight}g</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-ink-muted dark:text-slate-400">Reserved</div>
                    <div className="text-xs font-semibold tabular-nums">{item.reserved_weight}g</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gold-deep dark:text-gold-bright">Net Avail</div>
                    <div className="text-xs font-extrabold tabular-nums text-gold-deep dark:text-gold-bright">
                      {item.available_net_weight}g
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-900/8 text-[11px] font-bold tracking-wider text-ink-muted uppercase dark:border-white/10 dark:text-slate-400">
                  <th className="py-3 pr-3">Item</th>
                  <th className="px-3 py-3">Metal</th>
                  <th className="px-3 py-3">Purity</th>
                  <th className="px-3 py-3 text-right">Gross</th>
                  <th className="px-3 py-3 text-right">Stone</th>
                  <th className="px-3 py-3 text-right">Reserved</th>
                  <th className="py-3 pl-3 text-right">Available Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/6 text-xs dark:divide-white/8">
                {filtered.map((i) => (
                  <tr key={i.id} className="transition hover:bg-amber-500/5">
                    <td className="py-3.5 pr-3 font-semibold text-ink dark:text-white">
                      {i.item_name}
                    </td>
                    <td className="px-3 py-3.5 text-ink-muted dark:text-slate-300">{i.metal}</td>
                    <td className="px-3 py-3.5">
                      <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-gold-deep dark:text-gold-bright">
                        {i.purity}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums">{i.gross_weight} g</td>
                    <td className="px-3 py-3.5 text-right tabular-nums">{i.stone_weight} g</td>
                    <td className="px-3 py-3.5 text-right tabular-nums">{i.reserved_weight} g</td>
                    <td className="py-3.5 pl-3 text-right font-bold tabular-nums text-gold-deep dark:text-gold-bright">
                      {i.available_net_weight} g
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!filtered.length && (
            <div className="py-8 text-center text-xs text-ink-muted dark:text-slate-400">
              No matching inventory items.
            </div>
          )}

          <div className="mt-4 rounded-xl bg-slate-900/4 px-3.5 py-2.5 text-[11px] text-ink-muted dark:bg-white/5 dark:text-slate-400">
            Prototype calculation: Available net = Gross weight − Stone weight − Reserved weight.
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrdersSection({ orders = [], owner, search = '' }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);

  const statuses = ['All', 'In Production', 'Quality Check', 'Ready for Delivery', 'Delayed', 'Delivered'];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchQuery =
        !q ||
        o.order_code.toLowerCase().includes(q) ||
        o.item_name.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.stage.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, statusFilter, search]);

  return (
    <>
      <div className="glass-card rounded-2xl p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-ink dark:text-white">
              {owner ? 'All Customer Orders' : 'Your Jewellery Orders'}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted dark:text-slate-400">
              {owner
                ? 'Tap any order to inspect production stage & balance details'
                : 'Live production tracking isolated to your customer account'}
            </p>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {statuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? 'bg-obsidian text-white shadow-sm dark:bg-gold dark:text-obsidian'
                    : 'bg-slate-900/5 text-ink-muted hover:bg-slate-900/10 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Touch Cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filtered.map((o) => {
            const pct = stageProgress(o.stage, o.status);
            return (
              <motion.button
                key={o.id}
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={() => setSelected(o)}
                className="w-full rounded-2xl border border-slate-900/8 bg-white/80 p-4 text-left shadow-sm transition hover:border-gold/40 dark:border-white/10 dark:bg-slate-900/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-extrabold text-ink dark:text-white">
                        {o.order_code}
                      </span>
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-gold-deep dark:text-gold-bright">
                        {o.purity}
                      </span>
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-ink dark:text-slate-200">
                      {o.item_name}
                    </div>
                    <div className="text-xs text-ink-muted dark:text-slate-400">
                      {o.customer_name} · Due {formatDate(o.due_date)}
                    </div>
                  </div>
                  <StatusBadge value={o.status} />
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="font-medium text-ink-muted dark:text-slate-400">
                      Stage: <b className="text-ink dark:text-white">{o.stage}</b>
                    </span>
                    <span className="font-bold tabular-nums text-gold-deep dark:text-gold-bright">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold to-amber-300 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-900/6 pt-2.5 text-xs dark:border-white/10">
                  <span className="text-ink-muted dark:text-slate-400">Outstanding</span>
                  <span className="font-display text-sm font-extrabold tabular-nums text-ink dark:text-white">
                    {money(o.outstanding)}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Desktop SaaS Data Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-900/8 text-[11px] font-bold tracking-wider text-ink-muted uppercase dark:border-white/10 dark:text-slate-400">
                <th className="py-3 pr-3">Order ID</th>
                <th className="px-3 py-3">Customer</th>
                <th className="px-3 py-3">Item</th>
                <th className="px-3 py-3">Production Stage</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Due Date</th>
                <th className="py-3 pl-3 text-right">Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/6 text-xs dark:divide-white/8">
              {filtered.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => setSelected(o)}
                  className="cursor-pointer transition hover:bg-amber-500/6"
                >
                  <td className="py-3.5 pr-3 font-bold text-ink dark:text-white">
                    {o.order_code}
                  </td>
                  <td className="px-3 py-3.5 text-ink-muted dark:text-slate-300">
                    {o.customer_name}
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="font-semibold text-ink dark:text-white">{o.item_name}</div>
                    <div className="text-[11px] text-ink-muted dark:text-slate-400">
                      {o.purity} Gold
                    </div>
                  </td>
                  <td className="px-3 py-3.5 font-medium text-ink dark:text-slate-200">
                    {o.stage}
                  </td>
                  <td className="px-3 py-3.5">
                    <StatusBadge value={o.status} />
                  </td>
                  <td className="px-3 py-3.5 tabular-nums text-ink-muted dark:text-slate-300">
                    {formatDate(o.due_date)}
                  </td>
                  <td className="py-3.5 pl-3 text-right font-bold tabular-nums text-ink dark:text-white">
                    {money(o.outstanding)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!filtered.length && (
          <div className="py-10 text-center text-xs text-ink-muted dark:text-slate-400">
            No orders match the current filter.
          </div>
        )}
      </div>

      {/* Slide-over Order Detail Drawer */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-end justify-end bg-slate-950/45 backdrop-blur-xs sm:items-stretch"
          >
            <motion.div
              initial={{ y: 40, x: 0, opacity: 0 }}
              animate={{ y: 0, x: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-nav w-full rounded-t-3xl p-6 sm:h-full sm:max-w-md sm:rounded-none sm:rounded-l-3xl overflow-y-auto"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-bold tracking-wider text-gold-deep uppercase dark:text-gold-bright">
                    Order Details
                  </span>
                  <h3 className="mt-1 font-display text-xl font-extrabold text-ink dark:text-white">
                    {selected.order_code}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl p-2 text-ink-muted hover:bg-slate-900/10 dark:text-slate-300"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-slate-900/8 bg-white/60 p-4 dark:border-white/10 dark:bg-slate-900/60">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold text-ink dark:text-white">
                      {selected.item_name}
                    </div>
                    <StatusBadge value={selected.status} />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-ink-muted dark:text-slate-400">Customer</div>
                      <div className="font-semibold">{selected.customer_name}</div>
                    </div>
                    <div>
                      <div className="text-ink-muted dark:text-slate-400">Purity</div>
                      <div className="font-semibold">{selected.purity}</div>
                    </div>
                    <div>
                      <div className="text-ink-muted dark:text-slate-400">Due Date</div>
                      <div className="font-semibold tabular-nums">{formatDate(selected.due_date)}</div>
                    </div>
                    <div>
                      <div className="text-ink-muted dark:text-slate-400">Current Stage</div>
                      <div className="font-semibold">{selected.stage}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-900/8 bg-white/60 p-4 dark:border-white/10 dark:bg-slate-900/60">
                  <div className="mb-3 text-xs font-bold text-ink dark:text-white">
                    Karigar Production Pipeline
                  </div>
                  <div className="space-y-2.5">
                    {PRODUCTION_STAGES.map((st, idx) => {
                      const activeIdx = PRODUCTION_STAGES.findIndex(
                        (s) => s.toLowerCase() === (selected.stage || '').toLowerCase()
                      );
                      const done = idx <= (activeIdx === -1 ? 1 : activeIdx);
                      return (
                        <div key={st} className="flex items-center gap-3 text-xs">
                          <div
                            className={`flex h-6 w-6 items-center justify-center rounded-full ${
                              done
                                ? 'bg-gold text-obsidian font-bold'
                                : 'bg-slate-900/10 text-slate-400 dark:bg-white/10'
                            }`}
                          >
                            {done ? <Check size={13} /> : idx + 1}
                          </div>
                          <span
                            className={
                              done
                                ? 'font-semibold text-ink dark:text-white'
                                : 'text-ink-muted dark:text-slate-500'
                            }
                          >
                            {st}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-gold/30 bg-amber-500/10 p-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-muted dark:text-slate-300">Order Value</span>
                    <span className="font-bold tabular-nums">{money(selected.amount)}</span>
                  </div>
                  <div className="mt-1.5 flex justify-between text-xs">
                    <span className="text-ink-muted dark:text-slate-300">Paid</span>
                    <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {money(selected.paid)}
                    </span>
                  </div>
                  <div className="mt-2.5 flex justify-between border-t border-gold/25 pt-2.5 text-sm font-extrabold">
                    <span>Outstanding</span>
                    <span className="tabular-nums text-gold-deep dark:text-gold-bright">
                      {money(selected.outstanding)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function PaymentsSection({ orders = [], search = '' }) {
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(
      (o) =>
        !q ||
        o.order_code.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const totals = useMemo(() => {
    return filtered.reduce(
      (acc, o) => ({
        amount: acc.amount + (o.amount || 0),
        paid: acc.paid + (o.paid || 0),
        outstanding: acc.outstanding + (o.outstanding || 0),
      }),
      { amount: 0, paid: 0, outstanding: 0 }
    );
  }, [filtered]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <TiltCard3D className="glass-card rounded-2xl p-4">
          <div className="text-xs font-medium text-ink-muted dark:text-slate-400">Total Billed</div>
          <div className="mt-1 font-display text-2xl font-extrabold tabular-nums">
            {money(totals.amount)}
          </div>
        </TiltCard3D>
        <TiltCard3D delay={0.05} className="glass-card rounded-2xl p-4">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Collected
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
            {money(totals.paid)}
          </div>
        </TiltCard3D>
        <TiltCard3D delay={0.1} className="glass-card rounded-2xl p-4">
          <div className="text-xs font-medium text-gold-deep dark:text-gold-bright">
            Outstanding
          </div>
          <div className="mt-1 font-display text-2xl font-extrabold tabular-nums text-gold-deep dark:text-gold-bright">
            {money(totals.outstanding)}
          </div>
        </TiltCard3D>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <TiltCard3D className="glass-card min-w-0 rounded-2xl p-5 xl:col-span-5">
          <PanelHead title="Order Cashflow" sub="Paid vs. outstanding balance per order" />
          <CashflowChart orders={filtered} />
        </TiltCard3D>

        <div className="glass-card min-w-0 rounded-2xl p-5 xl:col-span-7">
          <PanelHead
            title="Outstanding Payments"
            sub="Calculated from sample order amount minus paid amount"
          />

          {/* Mobile Payment Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((o) => (
              <div
                key={o.id}
                className="rounded-xl border border-slate-900/8 bg-white/75 p-3.5 dark:border-white/10 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold">{o.order_code}</div>
                    <div className="text-xs text-ink-muted dark:text-slate-400">
                      {o.customer_name} · Due {formatDate(o.due_date)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-ink-muted dark:text-slate-400">Balance</div>
                    <div className="font-display text-sm font-extrabold tabular-nums text-gold-deep dark:text-gold-bright">
                      {money(o.outstanding)}
                    </div>
                  </div>
                </div>
                <div className="mt-2.5 flex justify-between border-t border-slate-900/6 pt-2 text-[11px] text-ink-muted dark:border-white/10 dark:text-slate-400">
                  <span>Value: {money(o.amount)}</span>
                  <span>Paid: {money(o.paid)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-900/8 text-[11px] font-bold tracking-wider text-ink-muted uppercase dark:border-white/10 dark:text-slate-400">
                  <th className="py-3 pr-3">Order</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3 text-right">Order Value</th>
                  <th className="px-3 py-3 text-right">Paid</th>
                  <th className="px-3 py-3 text-right">Outstanding</th>
                  <th className="py-3 pl-3 text-right">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/6 text-xs dark:divide-white/8">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-amber-500/5">
                    <td className="py-3.5 pr-3 font-bold">{o.order_code}</td>
                    <td className="px-3 py-3.5 text-ink-muted dark:text-slate-300">
                      {o.customer_name}
                    </td>
                    <td className="px-3 py-3.5 text-right tabular-nums">{money(o.amount)}</td>
                    <td className="px-3 py-3.5 text-right tabular-nums text-emerald-700 dark:text-emerald-400">
                      {money(o.paid)}
                    </td>
                    <td className="px-3 py-3.5 text-right font-bold tabular-nums text-gold-deep dark:text-gold-bright">
                      {money(o.outstanding)}
                    </td>
                    <td className="py-3.5 pl-3 text-right tabular-nums text-ink-muted dark:text-slate-300">
                      {formatDate(o.due_date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 rounded-xl bg-slate-900/4 px-3.5 py-2.5 text-[11px] text-ink-muted dark:bg-white/5 dark:text-slate-400">
            Demo outstanding = order amount − paid amount. Not a statutory accounting ledger.
          </div>
        </div>
      </div>
    </div>
  );
}

export function AssistantSection({ user, chat, query, setQuery, onAsk, asking }) {
  const owner = user?.role === 'owner';
  const suggestions = owner
    ? [
        'Show available 22K gold stock',
        'Which orders are pending?',
        'Show outstanding payments',
        '22K sona kitna bacha hai?',
      ]
    : [
        'Where is my order SL-26041?',
        'Show my order progress',
        'What is my pending payment?',
      ];

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      <div className="glass-card flex flex-col overflow-hidden rounded-2xl lg:col-span-8">
        <div className="flex items-center justify-between border-b border-slate-900/8 px-4 py-3.5 sm:px-6 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300/40 to-gold/25 text-gold-deep shadow-inner dark:text-gold-bright">
              <Sparkles size={19} />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-ink dark:text-white">
                SocioLedger AI Assistant
              </div>
              <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                {owner ? 'Owner ERP Scope' : 'Customer Scoped Access'} · EN / HI / Hinglish
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck size={13} />
            <span className="hidden sm:inline">Authorized Facts Only</span>
          </span>
        </div>

        <div className="max-h-[420px] min-h-[320px] space-y-4 overflow-y-auto p-4 sm:p-6">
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
                    : 'bg-obsidian text-white dark:bg-gold dark:text-obsidian'
                }`}
              >
                {m.role === 'assistant' ? <Sparkles size={15} /> : user.name[0]}
              </div>
              <div
                className={`max-w-[84%] rounded-2xl px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                  m.role === 'user'
                    ? 'rounded-tr-sm bg-obsidian text-white dark:bg-gold dark:text-obsidian'
                    : 'rounded-tl-sm border border-slate-900/8 bg-white/90 text-ink dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-100'
                }`}
              >
                <div>{m.text}</div>
                {m.meta && (
                  <div className="mt-1.5 text-[10px] opacity-70">{m.meta}</div>
                )}
              </div>
            </motion.div>
          ))}

          {asking && (
            <div className="flex items-center gap-2 text-xs text-ink-muted dark:text-slate-400">
              <Sparkles size={14} className="animate-spin text-gold" />
              Querying authorized ERP records…
            </div>
          )}
        </div>

        <div className="border-t border-slate-900/8 bg-slate-900/3 px-4 py-3 sm:px-6 dark:border-white/10 dark:bg-white/3">
          <div className="mb-2 text-[10px] font-bold tracking-wider text-ink-muted uppercase dark:text-slate-400">
            Try asking
          </div>
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="shrink-0 rounded-full border border-gold/30 bg-white/90 px-3 py-1.5 text-xs font-medium text-gold-deep transition hover:border-gold hover:bg-amber-50 dark:bg-slate-900 dark:text-gold-bright"
              >
                {s}
              </button>
            ))}
          </div>

          <form onSubmit={onAsk} className="flex items-center gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about 22K stock, orders, or pending payments..."
              className="flex-1 rounded-xl border border-slate-900/10 bg-white px-3.5 py-3 text-xs outline-none transition focus:border-gold focus:ring-3 focus:ring-gold/15 sm:text-sm dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={asking}
              aria-label="Send question"
              className="gold-cta flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition active:scale-95 disabled:opacity-60"
            >
              <Send size={17} />
            </button>
          </form>
          <div className="mt-2 text-center text-[10px] text-ink-muted dark:text-slate-400">
            AI explains authorized sample records only. It cannot directly mutate ERP data.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
        <TiltCard3D className="glass-card rounded-2xl p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck size={18} />
          </div>
          <h3 className="mt-3 font-display text-sm font-bold">Permission-aware scope</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted dark:text-slate-400">
            Owner and customer accounts see strictly separated backend data. Customers cannot query business-wide stock or other customer orders.
          </p>
        </TiltCard3D>

        <TiltCard3D delay={0.08} className="glass-card rounded-2xl p-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-gold-deep dark:text-gold-bright">
            <Boxes size={18} />
          </div>
          <h3 className="mt-3 font-display text-sm font-bold">Supported topics</h3>
          <ul className="mt-2 space-y-1.5 text-xs text-ink-muted dark:text-slate-400">
            <li>• Gold & silver net stock weights</li>
            <li>• Order & karigar stage tracking</li>
            <li>• Outstanding payment follow-ups</li>
            <li>• English, Hindi & Hinglish queries</li>
          </ul>
        </TiltCard3D>
      </div>
    </div>
  );
}

export function RequestList({ rows = [], owner, onDecide }) {
  if (!rows.length) {
    return (
      <div className="py-10 text-center text-xs text-ink-muted dark:text-slate-400">
        No change requests yet.
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {rows.map((r) => (
        <div
          key={r.id}
          className="rounded-2xl border border-slate-900/8 bg-white/80 p-4 transition hover:border-gold/35 dark:border-white/10 dark:bg-slate-900/70"
        >
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-gold-deep dark:text-gold-bright">
                <RefreshCw size={16} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-xs font-extrabold text-ink dark:text-white sm:text-sm">
                    {r.order_code}
                  </span>
                  {r.customer_name && (
                    <span className="text-xs font-semibold text-ink-muted dark:text-slate-300">
                      · {r.customer_name}
                    </span>
                  )}
                  {r.order_status && (
                    <span className="rounded-md bg-slate-900/6 px-2 py-0.5 text-[10px] font-semibold text-ink-muted dark:bg-white/10 dark:text-slate-300">
                      {r.order_status}
                      {r.order_stage ? ` · ${r.order_stage}` : ''}
                    </span>
                  )}
                </div>
                {r.item_name && (
                  <div className="text-[11px] text-ink-muted dark:text-slate-400">
                    {r.item_name} {r.purity ? `(${r.purity})` : ''}
                  </div>
                )}
              </div>
            </div>

            <StatusBadge value={r.status} />
          </div>

          {/* Old vs New Requirement Summary */}
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-900/8 bg-slate-900/4 p-3 dark:border-white/10 dark:bg-white/4">
              <div className="text-[10px] font-bold tracking-wider text-ink-muted uppercase dark:text-slate-400">
                Old Requirement
              </div>
              <div className="mt-1 text-xs font-medium leading-relaxed text-ink dark:text-slate-200">
                {r.old_requirement || 'Original order specification'}
              </div>
            </div>

            <div className="rounded-xl border border-gold/30 bg-amber-500/10 p-3">
              <div className="text-[10px] font-bold tracking-wider text-gold-deep uppercase dark:text-gold-bright">
                New Requirement
              </div>
              <div className="mt-1 text-xs font-semibold leading-relaxed text-ink dark:text-white">
                {r.new_requirement || r.request_text}
              </div>
            </div>
          </div>

          {r.decision_note && (
            <p className="mt-2.5 rounded-xl bg-slate-900/4 px-3 py-2 text-[11px] text-ink-muted dark:bg-white/5 dark:text-slate-300">
              <b>Owner note:</b> {r.decision_note}
            </p>
          )}

          {owner && r.status === 'Pending Review' && (
            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-900/6 pt-3 dark:border-white/10">
              <button
                type="button"
                onClick={() => onDecide(r.id, 'Approved')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/25 active:scale-95 dark:text-emerald-300"
              >
                <CheckCircle2 size={14} /> Approve Change
              </button>
              <button
                type="button"
                onClick={() => onDecide(r.id, 'Rejected')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-500/25 active:scale-95 dark:text-rose-300"
              >
                <X size={14} /> Reject Change
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function NewRequestSection({
  orders = [],
  requests = [],
  selectedOrder,
  setSelectedOrder,
  oldRequirement,
  setOldRequirement,
  requestText,
  setRequestText,
  onSubmit,
}) {
  const currentOrder = orders.find((o) => o.order_code === selectedOrder) || orders[0];
  const isEligible = currentOrder?.status === 'In Production';

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="glass-card rounded-2xl p-5 lg:col-span-6">
        <PanelHead
          title="Request an Order Change"
          sub="Only orders currently 'In Production' (Karigar Work / Stone Setting) can be modified."
        />
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-muted dark:text-slate-300">
              Select your order
            </label>
            <select
              value={selectedOrder}
              onChange={(e) => {
                const code = e.target.value;
                setSelectedOrder(code);
                const ord = orders.find((o) => o.order_code === code);
                if (ord) {
                  setOldRequirement(`${ord.item_name} (${ord.purity} · ${ord.stage})`);
                }
              }}
              className="w-full rounded-xl border border-slate-900/10 bg-white px-3.5 py-3 text-sm outline-none focus:border-gold dark:border-white/10 dark:bg-slate-900 dark:text-white"
            >
              {orders.map((o) => {
                const ok = o.status === 'In Production';
                return (
                  <option key={o.id} value={o.order_code}>
                    {o.order_code} · {o.item_name} [{o.status} — {ok ? 'Eligible' : 'Locked'}]
                  </option>
                );
              })}
            </select>
          </div>

          {currentOrder && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                isEligible
                  ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300'
              }`}
            >
              {isEligible ? (
                <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
              ) : (
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              )}
              <div>
                <div className="font-bold">
                  {currentOrder.order_code} · {currentOrder.status} ({currentOrder.stage})
                </div>
                <div className="mt-0.5">
                  {isEligible
                    ? 'Eligible: This order is currently in production, so you can submit a modification request for owner review.'
                    : `Locked: Orders in '${currentOrder.status}' status cannot accept new change requests. Only 'In Production' orders can be modified.`}
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-muted dark:text-slate-300">
              Old / Current Requirement
            </label>
            <input
              required
              disabled={!isEligible}
              maxLength={300}
              value={oldRequirement}
              onChange={(e) => setOldRequirement(e.target.value)}
              placeholder="e.g. 22K Custom Necklace · Matte Yellow Gold finish"
              className="w-full rounded-xl border border-slate-900/10 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-gold disabled:opacity-55 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-muted dark:text-slate-300">
              New Requirement Requested
            </label>
            <textarea
              required
              disabled={!isEligible}
              minLength={8}
              maxLength={500}
              rows={3}
              value={requestText}
              onChange={(e) => setRequestText(e.target.value)}
              placeholder="Example: Change gold colour from yellow gold to rose gold and confirm delivery impact."
              className="w-full rounded-xl border border-slate-900/10 bg-white p-3.5 text-sm outline-none focus:border-gold disabled:opacity-55 dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {isEligible && (oldRequirement.trim() || requestText.trim()) && (
            <div className="rounded-xl border border-gold/30 bg-amber-500/8 p-3 text-xs">
              <div className="mb-1.5 text-[10px] font-bold tracking-wider text-gold-deep uppercase dark:text-gold-bright">
                Change Summary Preview (Visible to You & Owner)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-lg bg-white/75 p-2 dark:bg-slate-900/60">
                  <span className="block text-[10px] font-bold text-ink-muted">OLD</span>
                  <span className="font-medium">{oldRequirement || '—'}</span>
                </div>
                <div className="rounded-lg bg-white/75 p-2 dark:bg-slate-900/60">
                  <span className="block text-[10px] font-bold text-gold-deep dark:text-gold-bright">
                    NEW
                  </span>
                  <span className="font-semibold">{requestText || 'Describe new change above…'}</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300">
            <ShieldCheck size={16} className="mt-0.5 shrink-0" />
            <span>
              Changes are not applied automatically. The owner checks gold stock, cost, and karigar feasibility first.
            </span>
          </div>

          <button
            type="submit"
            disabled={!isEligible}
            className="gold-cta inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
          >
            <Plus size={16} /> Submit for Owner Review
          </button>
        </form>
      </div>

      <div className="glass-card rounded-2xl p-5 lg:col-span-6">
        <PanelHead title="Your Change Request Summary" sub="Old vs. new requirements & approval status" />
        <RequestList rows={requests} />
      </div>
    </div>
  );
}
