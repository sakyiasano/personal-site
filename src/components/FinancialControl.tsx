import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowUpRight, 
  Wallet, 
  HelpCircle, 
  AlertTriangle, 
  ShieldAlert,
  ArrowRight,
  TrendingDown,
  History
} from 'lucide-react';
import { db, type Transaction } from '../lib/storage.ts';
import { formatCurrency, cn } from '../lib/utils.ts';
import { useLiveQuery } from 'dexie-react-hooks';

const CATEGORIES = ['Food', 'Transport', 'Family', 'Business', 'Data', 'Emergency', 'Waste', 'Entertainment', 'Investment'] as const;

export default function FinancialControl() {
  const [frictionalStep, setFrictionalStep] = useState<'input' | 'reflection' | 'structure'>('input');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Transaction['category']>('Food');
  const [reason, setReason] = useState('');
  const [answers, setAnswers] = useState({
    needVsWant: '',
    matterIn30Days: '',
    wasPlanned: false
  });

  const settings = useLiveQuery(() => db.settings.get('user_settings'));
  const transactions = useLiveQuery(() => db.transactions.orderBy('date').reverse().limit(10).toArray());

  const handleSubmit = async () => {
    await db.transactions.add({
      date: new Date(),
      amount: parseFloat(amount),
      category,
      type: category === 'Investment' || category === 'Emergency' ? 'Savings' : 'Expense',
      reason,
      isImpulsive: answers.needVsWant === 'Want' && !answers.wasPlanned,
      isPlanned: answers.wasPlanned,
      impact30Days: answers.matterIn30Days
    });
    // Reset
    setAmount('');
    setReason('');
    setFrictionalStep('input');
  };

  const isLocked = parseFloat(amount) > (settings?.dailySpendingLimit || 0) * 1.5;

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between border-b border-brand-border pb-4">
        <h2 className="label-caps !text-brand-text">Capital Release</h2>
        <History size={14} className="text-brand-muted" />
      </div>

      <AnimatePresence mode="wait">
        {frictionalStep === 'input' ? (
          <motion.div 
            key="input"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-10"
          >
            <div className="p-10 rounded-sm bg-brand-surface border border-brand-border flex flex-col items-center gap-6">
              <div className="label-caps !text-brand-dim">Amount (GHS)</div>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="text-6xl font-light bg-transparent text-center focus:outline-none w-full tracking-tighter font-mono"
              />
              <div className="text-[10px] uppercase tracking-widest text-brand-accent px-3 py-1 bg-brand-accent/10 border border-brand-accent/20">
                MoMo Protocol Active
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat as any)}
                  className={cn(
                    "p-3 text-[9px] font-bold uppercase tracking-widest border transition-all",
                    category === cat ? "bg-brand-accent text-white border-brand-accent" : "bg-brand-surface border-brand-border text-brand-dim"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button 
              disabled={!amount || parseFloat(amount) <= 0}
              onClick={() => setFrictionalStep('reflection')}
              className="serious-button serious-button-primary w-full"
            >
              Verify Intent
              <ArrowRight size={14} />
            </button>
          </motion.div>
        ) : (
          <motion.div 
            key="reflection"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-10"
          >
            <div className="p-4 bg-brand-accent/10 border border-brand-accent/20 rounded-sm flex items-center gap-4">
              <ShieldAlert className="text-brand-accent" size={20} />
              <div className="text-[10px] font-bold text-brand-accent uppercase tracking-widest leading-loose">
                Intercepting Impulse.<br/>Future Sakyi is watching.
              </div>
            </div>

            <div className="space-y-8">
              <FrictionQuestion 
                label="Classification" 
                options={['Need', 'Want']} 
                value={answers.needVsWant}
                onChange={(v) => setAnswers(prev => ({ ...prev, needVsWant: v }))}
              />
              
              <div className="space-y-4">
                <label className="label-caps">Long-term consequence</label>
                <textarea 
                  placeholder="Will this spend matter in 30 days? State your reason."
                  className="w-full bg-brand-bg border border-brand-border rounded-sm p-6 text-sm focus:outline-none min-h-[140px] resize-none font-serif-italic italic placeholder:text-brand-muted/20"
                  value={answers.matterIn30Days}
                  onChange={(e) => setAnswers(prev => ({ ...prev, matterIn30Days: e.target.value }))}
                />
              </div>

              <div className="flex items-center justify-between p-5 bg-brand-surface border border-brand-border rounded-sm">
                <span className="text-xs uppercase tracking-widest font-medium text-brand-muted">Strategic Planning</span>
                <div className="flex items-center gap-3">
                  <span className="text-[9px] uppercase tracking-widest text-brand-dim">Planned 24h ago?</span>
                  <input 
                    type="checkbox" 
                    checked={answers.wasPlanned}
                    onChange={(e) => setAnswers(prev => ({ ...prev, wasPlanned: e.target.checked }))}
                    className="w-4 h-4 accent-brand-accent"
                  />
                </div>
              </div>
            </div>

            {isLocked ? (
              <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-sm space-y-4">
                <div className="flex items-center gap-2 text-red-500">
                  <AlertTriangle size={18} />
                  <span className="font-bold uppercase tracking-widest text-[9px]">Threshold Blocked</span>
                </div>
                <p className="text-[11px] leading-relaxed text-red-500/80 uppercase tracking-wider">
                  Release denied. Consult your mentor or wait for cooldown.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <button 
                  onClick={handleSubmit}
                  className="serious-button serious-button-secondary w-full !text-brand-accent border-brand-accent !bg-brand-accent/5"
                >
                  Confirm and Release
                </button>
                <button 
                  onClick={() => setFrictionalStep('input')}
                  className="w-full text-[9px] font-bold uppercase tracking-widest text-brand-dim py-2"
                >
                  Cancel Transaction
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <section className="pt-10 space-y-6">
        <h3 className="label-caps border-b border-brand-border pb-2">Recent Allocation History</h3>
        <div className="space-y-2">
          {transactions?.map(t => (
            <div key={t.id} className="flex items-center justify-between p-5 bg-brand-surface border border-brand-border rounded-sm">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-1 h-8 rounded-full",
                  t.type === 'Savings' ? "bg-brand-accent shadow-[0_0_8px_rgba(242,125,38,0.3)]" : "bg-brand-dim"
                )} />
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest">{t.category}</div>
                  <div className="text-[9px] text-brand-dim uppercase tracking-widest">{new Date(t.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div>
                </div>
              </div>
              <div className="text-sm font-mono font-medium text-white">
                {t.type === 'Expense' ? '-' : '+'}{formatCurrency(t.amount)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function FrictionQuestion({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-4">
      <label className="label-caps">{label}</label>
      <div className="flex gap-2">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={cn(
              "flex-1 p-4 rounded-sm border text-[10px] uppercase font-bold tracking-widest transition-all",
              value === opt ? "bg-white border-white text-black" : "bg-brand-surface border-brand-border text-brand-dim"
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
