import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BrainCircuit, CheckCircle2, ShieldCheck, PenTool } from 'lucide-react';
import { db } from '../lib/storage.ts';

const QUESTIONS = [
  "What lesson stood out today?",
  "What was today's scripture about?",
  "How can you apply it today?",
  "Did you truly focus during devotion?"
];

export default function DevotionVerification() {
  const [answers, setAnswers] = useState<string[]>(new Array(QUESTIONS.length).fill(''));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    const today = new Date().toISOString().split('T')[0];
    const devotion = await db.devotions.get({ date: today });
    if (devotion) {
      await db.devotions.update(devotion.id!, {
        isVerified: true,
        verificationAnswers: QUESTIONS.map((q, i) => ({ question: q, answer: answers[i] }))
      });
    }
  };

  return (
    <div className="flex-1 px-10 py-12 flex flex-col justify-center space-y-12 bg-brand-bg">
      <div className="space-y-4 text-center border-b border-brand-border pb-8">
        <div className="p-4 bg-brand-accent/5 border border-brand-accent/10 rounded-full w-fit mx-auto">
          <BrainCircuit size={32} className="text-brand-accent" />
        </div>
        <div>
          <h2 className="text-2xl font-light tracking-tight text-white">Accountability Sync</h2>
          <p className="label-caps !text-brand-accent mt-2">Integrity Verification Active</p>
        </div>
      </div>

      <div className="space-y-10">
        {QUESTIONS.map((q, i) => (
          <div key={q} className="space-y-4">
            <label className="label-caps !text-brand-dim">{q}</label>
            <textarea 
              value={answers[i]}
              onChange={(e) => {
                const newAnswers = [...answers];
                newAnswers[i] = e.target.value;
                setAnswers(newAnswers);
              }}
              placeholder="Your reflection..."
              className="w-full bg-brand-bg border border-brand-border rounded-sm p-6 text-sm focus:border-brand-accent focus:outline-none min-h-[100px] resize-none font-serif-italic italic placeholder:text-brand-muted/20"
            />
          </div>
        ))}
      </div>

      <button 
        disabled={answers.some(a => !a.trim()) || isSubmitting}
        onClick={handleSubmit}
        className="serious-button serious-button-primary w-full"
      >
        {isSubmitting ? 'Verifying Integrity...' : 'Confirm Focus'}
      </button>
    </div>
  );
}
