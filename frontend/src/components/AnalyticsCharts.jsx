import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { money } from '../lib/api';

/**
 * Responsive 3D-styled SaaS chart panel showing either Order Cashflow
 * (Paid vs Outstanding) or Inventory Weight Breakdown (Available vs Reserved).
 */
export function CashflowChart({ orders = [] }) {
  const data = orders.map((o) => ({
    name: o.order_code,
    Paid: Math.round(o.paid || 0),
    Outstanding: Math.round(o.outstanding || 0),
  }));

  if (!data.length) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4 text-[11px] font-semibold text-ink-muted dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" /> Paid
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-gold" /> Outstanding
        </span>
      </div>
      <div className="h-60 w-full sm:h-68">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
            <XAxis
              dataKey="name"
              interval={0}
              angle={data.length > 5 ? -28 : 0}
              textAnchor={data.length > 5 ? 'end' : 'middle'}
              height={data.length > 5 ? 46 : 26}
              tick={{ fontSize: 10, fill: '#817664' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#817664' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
            />
            <Tooltip
              formatter={(val) => money(val)}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid rgba(212,162,58,0.28)',
                background: 'rgba(15,23,42,0.94)',
                color: '#f8fafc',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="Paid" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
            <Bar dataKey="Outstanding" stackId="a" fill="#d4a23a" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function InventoryWeightChart({ inventory = [] }) {
  const data = inventory.map((i) => ({
    name: i.item_name.split(' ').slice(0, 2).join(' '),
    Available: Number(i.available_net_weight || 0),
    Reserved: Number(i.reserved_weight || 0),
  }));

  if (!data.length) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4 text-[11px] font-semibold text-ink-muted dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-gold" /> Available Net
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-slate-700 dark:bg-slate-400" /> Reserved
        </span>
      </div>
      <div className="h-60 w-full sm:h-68">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
            <XAxis
              dataKey="name"
              interval={0}
              angle={data.length > 4 ? -28 : 0}
              textAnchor={data.length > 4 ? 'end' : 'middle'}
              height={data.length > 4 ? 52 : 26}
              tick={{ fontSize: 10, fill: '#817664' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#817664' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${v}g`}
            />
            <Tooltip
              formatter={(val) => `${val} g`}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid rgba(212,162,58,0.28)',
                background: 'rgba(15,23,42,0.94)',
                color: '#f8fafc',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="Available" fill="#d4a23a" radius={[6, 6, 0, 0]} />
            <Bar dataKey="Reserved" fill="#334155" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
