import React from 'react';
import { motion } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Shield, 
  Flame, 
  Wallet, 
  Target, 
  ChevronRight,
  Zap,
  BarChart3
} from 'lucide-react';
import { db } from '../lib/storage.ts';
import { formatCurrency } from '../lib/utils.ts';

export default function Dashboard() {
  const settings = useLiveQuery(() => db.settings.get('user_settings'));
  const transactions = useLiveQuery(() => 
    db.transactions.where('date').above(new Date(new Date().setHours(0,0,0,0))).toArray()
  );
  const devotions = useLiveQuery(() => db.devotions.limit(7).reverse().toArray());
  const goals = useLiveQuery(() => db.goals.where('status').equals('active').toArray());

  // Calculate daily spending
  const totalSpentToday = transactions?.reduce((acc, t) => t.type === 'Expense' ? acc + t.amount : acc, 0) || 0;
  const remaining = (settings?.dailySpendingLimit || 0) - totalSpentToday;

  // Calculate streaks (simplified)
  const devotionStreak = devotions?.filter(d => !!d.completedAt).length || 0;

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="flex justify-between items-end pb-6 border-b border-brand-border">
        <div>
          <h1 className="text-[10px] uppercase tracking-[0.4em] text-brand-muted mb-2">Sakyi System v1.0</h1>
          <div className="text-3xl font-light text-white tracking-tight">Personal Operating System</div>
        </div>
        <div className="text-right">
          <div className="text-xl font-mono text-white mb-1">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
          <div className="text-[10px] uppercase tracking-widest text-brand-accent">Status: Disciplined</div>
        </div>
      </div>

      {/* Financial Guardrail Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-brand-surface border border-brand-border p-6 rounded-sm space-y-8"
      >
        <div className="flex justify-between items-start">
          <h2 className="label-caps">Financial Control</h2>
          <span className="px-2 py-1 bg-brand-border text-brand-accent text-[9px] font-bold uppercase tracking-tighter border border-[#222]">
            MoMo Intercept: Active
          </span>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-brand-dim mb-1">Daily Limit</p>
            <p className="text-2xl text-white font-mono">{formatCurrency(settings?.dailySpendingLimit || 0)}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-widest text-brand-dim mb-1">Available Today</p>
            <p className="text-2xl text-brand-accent font-mono">{formatCurrency(remaining)}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-[2px] bg-brand-border w-full">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((totalSpentToday / (settings?.dailySpendingLimit || 1)) * 100, 100)}%` }}
            className={cn(
              "h-full transition-all duration-1000",
              totalSpentToday > (settings?.dailySpendingLimit || 0) * 0.8 ? "bg-red-500" : "bg-brand-accent"
            )}
          />
        </div>
      </motion.div>

      {/* Status Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatusCard 
          icon={<Flame size={14} className="text-brand-accent" />} 
          label="Spiritual Streak" 
          value={`${devotionStreak} Days`} 
        />
        <StatusCard 
          icon={<BarChart3 size={14} className="text-brand-accent" />} 
          label="Efficiency" 
          value="92%" 
        />
      </div>

      {/* Active Focus */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-brand-border pb-2">
          <h3 className="label-caps">Core Objectives</h3>
          <Target size={12} className="text-brand-muted" />
        </div>
        <div className="space-y-2">
          {goals?.length === 0 ? (
            <p className="text-xs text-brand-muted font-serif-italic py-4 text-center border border-dashed border-brand-border">
              "No active goals. Define your future."
            </p>
          ) : (
            goals?.map(goal => (
              <div key={goal.id} className="flex items-center justify-between p-4 bg-brand-surface border border-brand-border rounded-sm group transition-all hover:border-brand-accent">
                <span className="text-sm tracking-tight">{goal.title}</span>
                <ChevronRight size={14} className="text-brand-dim group-hover:text-brand-accent transition-colors" />
              </div>
            ))
          )}
        </div>
      </section>

      {/* Primary Directive */}
      <div className="mt-auto pt-6 border-t border-brand-border">
        <div className="text-[9px] uppercase text-brand-dim mb-2 tracking-[0.2em]">Primary Directive</div>
        <div className="text-xs text-brand-muted font-serif-italic uppercase tracking-widest">
          Build, Don't Waste.
        </div>
      </div>
    </div>
  );
}

function StatusCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="p-5 bg-brand-surface border border-brand-border rounded-sm space-y-4">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-[10px] uppercase font-bold tracking-widest text-brand-muted">{label}</span>
      </div>
      <div className="text-xl font-light text-white tracking-tight">{value}</div>
    </div>
  );
}

import { cn } from '../lib/utils.ts';
