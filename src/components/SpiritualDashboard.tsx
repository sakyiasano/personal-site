import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Calendar, 
  Flame, 
  Book, 
  PenTool, 
  History, 
  CheckCircle2, 
  Timer,
  MessageSquare
} from 'lucide-react';
import { db } from '../lib/storage.ts';
import { cn, formatDate } from '../lib/utils.ts';

export default function SpiritualDashboard() {
  const devotions = useLiveQuery(() => db.devotions.orderBy('date').reverse().limit(30).toArray());
  const todayDate = new Date().toISOString().split('T')[0];
  const todayDevotion = devotions?.find(d => d.date === todayDate);

  // Simple streak calculation
  const streak = devotions?.filter(d => !!d.completedAt).length || 0;

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between border-b border-brand-border pb-4">
        <h2 className="label-caps !text-brand-text">Spiritual Shield</h2>
        <Book size={14} className="text-brand-muted" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-6 bg-brand-surface border border-brand-border rounded-sm space-y-4">
          <div className="flex items-center gap-2">
            <Flame className="text-brand-accent" size={14} />
            <span className="label-caps tracking-[0.2em]">Active Streak</span>
          </div>
          <div className="text-3xl font-light font-mono">{streak} Days</div>
        </div>
        <div className="p-6 bg-brand-surface border border-brand-border rounded-sm space-y-4">
          <div className="flex items-center gap-2">
            <Timer className="text-brand-muted" size={14} />
            <span className="label-caps tracking-[0.2em]">Daily Alignment</span>
          </div>
          <div className="text-3xl font-light font-mono">1 / 1</div>
        </div>
      </div>

      {/* Today's Status */}
      <section className="space-y-6">
        <h3 className="label-caps !text-brand-dim">Today's Alignment</h3>
        <div className="p-8 bg-brand-surface border border-brand-border rounded-sm space-y-8">
          <div className="flex items-center justify-between border-b border-brand-border pb-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={14} className={todayDevotion ? "text-brand-accent" : "text-brand-dim"} />
              <span className="text-xs uppercase tracking-widest font-bold">Morning Devotion</span>
            </div>
            <span className="text-[9px] uppercase tracking-widest text-brand-dim">{todayDevotion ? 'Secure' : 'Pending'}</span>
          </div>

          <div className="space-y-3">
            <div className="label-caps !text-brand-dim flex items-center gap-2">
              <PenTool size={10} />
              Reflection Note
            </div>
            <p className="text-sm font-serif-italic italic text-brand-text leading-relaxed">
              {todayDevotion?.reflection ? `"${todayDevotion.reflection}"` : "Morning reflection will appear here once locked in."}
            </p>
          </div>
        </div>
      </section>

      {/* Consistency Log */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-brand-border pb-2">
          <h3 className="label-caps !text-brand-dim">Consistency Log</h3>
          <History size={12} className="text-brand-muted" />
        </div>
        
        <div className="space-y-2">
          {devotions?.map(dev => (
            <div key={dev.id} className="flex items-center justify-between p-4 bg-brand-surface border border-brand-border rounded-sm">
              <div className="flex items-center gap-4">
                <div className="text-[10px] font-mono text-brand-muted w-8">{new Date(dev.date).getDate()}</div>
                <div className="text-[9px] uppercase tracking-[0.3em] font-bold text-brand-text">
                  {new Date(dev.date).toLocaleDateString('en-GB', { month: 'short' })}
                </div>
              </div>
              <div className="flex gap-2">
                <StatusDot active={dev.bibleReadingDone} />
                <StatusDot active={dev.prayerDone} />
                <StatusDot active={!!dev.reflection} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Journal Placeholder */}
      <button className="w-full py-4 border border-brand-border border-dashed rounded-sm flex items-center justify-center gap-3 text-brand-muted hover:border-brand-accent hover:text-brand-accent transition-all group">
        <span className="text-[10px] font-bold uppercase tracking-[0.4em]">Initialize Prayer Journal</span>
      </button>
    </div>
  );
}

function StatusDot({ active }: { active: boolean }) {
  return (
    <div className={cn(
      "w-1 h-3",
      active ? "bg-brand-accent shadow-[0_0_8px_rgba(242,125,38,0.3)]" : "bg-brand-border"
    )} />
  );
}
