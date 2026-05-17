import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, BookOpen, Heart, PenLine, Calendar, Clock, ChevronRight } from 'lucide-react';
import { db, type Settings } from '../lib/storage.ts';
import { cn, formatDate } from '../lib/utils.ts';

interface MorningLockProps {
  settings: Settings;
}

type Step = 'welcome' | 'bible' | 'prayer' | 'reflection';

export default function MorningLock({ settings }: MorningLockProps) {
  const [step, setStep] = useState<Step>('welcome');
  const [reflection, setReflection] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const completeFlow = async () => {
    setIsSubmitting(true);
    const today = new Date().toISOString().split('T')[0];
    await db.devotions.add({
      date: today,
      bibleReadingDone: true,
      prayerDone: true,
      reflection,
      completedAt: new Date(),
      isVerified: false,
    });
    setIsSubmitting(false);
  };

  const steps = {
    welcome: (
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="flex flex-col items-center text-center space-y-12"
      >
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 text-brand-muted">
            <Calendar size={14} />
            <span className="text-[10px] uppercase tracking-[0.4em]">{formatDate(now)}</span>
          </div>
          <h1 className="text-6xl font-light tracking-tighter text-white font-mono">{timeStr}</h1>
          <div className="text-[10px] uppercase tracking-widest text-brand-accent">System Status: Locked</div>
        </div>

        <div className="space-y-6 max-w-xs">
          <Shield size={48} className="mx-auto text-brand-accent opacity-20" />
          <p className="text-xl text-brand-text leading-relaxed font-serif-italic">
            "{settings.missionStatement}"
          </p>
        </div>

        <button 
          onClick={() => setStep('bible')}
          className="serious-button serious-button-primary w-full group"
        >
          Begin Morning Protection
          <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>
    ),
    bible: (
      <motion.div 
        initial={{ opacity: 0, x: 20 }} 
        animate={{ opacity: 1, x: 0 }} 
        exit={{ opacity: 0, x: -20 }}
        className="space-y-8"
      >
        <div className="flex items-center gap-4 text-brand-accent border-b border-brand-border pb-4">
          <BookOpen size={20} />
          <h2 className="label-caps !text-brand-accent">Word of Life</h2>
        </div>
        
        <div className="p-8 rounded-sm bg-brand-surface border border-brand-border space-y-6">
          <p className="text-xl leading-relaxed text-white font-serif-italic">
            "Watch over your heart with all diligence, for from it flow the springs of life."
          </p>
          <p className="text-[10px] font-bold text-brand-accent uppercase tracking-[0.3em]">Proverbs 4:23</p>
        </div>

        <div className="space-y-4">
          <p className="text-[10px] text-brand-muted uppercase tracking-[0.2em] italic">Commit 15 minutes to immersion.</p>
          <button 
            onClick={() => setStep('prayer')}
            className="serious-button serious-button-primary w-full"
          >
            Spirit Fed
          </button>
        </div>
      </motion.div>
    ),
    prayer: (
      <motion.div 
        initial={{ opacity: 0, x: 20 }} 
        animate={{ opacity: 1, x: 0 }} 
        exit={{ opacity: 0, x: -20 }}
        className="space-y-8 text-center"
      >
        <div className="flex flex-col items-center gap-6">
          <div className="p-4 bg-brand-accent/10 rounded-full border border-brand-accent/20">
            <Heart size={24} className="text-brand-accent" />
          </div>
          <h2 className="label-caps tracking-[0.5em] !text-brand-text">Presence</h2>
        </div>
        
        <p className="text-brand-muted leading-relaxed font-serif-italic text-lg px-4 italic">
          The world is loud, but your purpose is clear. Connect with the Creator. Align your heart with eternity.
        </p>

        <div className="space-y-6 py-12">
          <div className="flex flex-col items-center gap-2">
            <div className="w-[1px] h-24 bg-gradient-to-b from-brand-accent to-transparent" />
            <span className="text-[9px] text-brand-dim uppercase tracking-[0.4em]">Silence Protocol</span>
          </div>
        </div>

        <button 
          onClick={() => setStep('reflection')}
          className="serious-button serious-button-primary w-full"
        >
          Soul Still
        </button>
      </motion.div>
    ),
    reflection: (
      <motion.div 
        initial={{ opacity: 0, x: 20 }} 
        animate={{ opacity: 1, x: 0 }} 
        className="space-y-8"
      >
        <div className="flex items-center gap-4 text-brand-accent border-b border-brand-border pb-4">
          <PenLine size={20} />
          <h2 className="label-caps !text-brand-accent">Reflection</h2>
        </div>
        
        <div className="space-y-4">
          <label className="text-[9px] uppercase tracking-[0.3em] text-brand-muted font-bold block mb-2">
            State your focus for today:
          </label>
          <textarea 
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Today I will protect my future by..."
            className="w-full h-48 bg-brand-bg border border-brand-border rounded-sm p-6 text-brand-text focus:outline-none focus:border-brand-accent resize-none placeholder:text-brand-muted/20 text-sm font-serif-italic italic"
          />
        </div>

        <button 
          disabled={!reflection || isSubmitting}
          onClick={completeFlow}
          className="serious-button serious-button-primary w-full disabled:opacity-50"
        >
          {isSubmitting ? 'Securing...' : 'Lock In'}
        </button>
      </motion.div>
    )
  };

  return (
    <div className="flex-1 flex flex-col justify-center px-8 bg-brand-bg relative z-50">
      <AnimatePresence mode="wait">
        {steps[step]}
      </AnimatePresence>
      
      {/* Progress Indicator */}
      {step !== 'welcome' && (
        <div className="absolute bottom-12 left-0 right-0 flex justify-center gap-2">
          {Object.keys(steps).slice(1).map((s, idx) => (
            <div 
              key={s} 
              className={cn(
                "h-1 transition-all duration-500 rounded-full",
                Object.keys(steps).indexOf(step) > idx ? "w-8 bg-brand-accent" : "w-4 bg-brand-border"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
