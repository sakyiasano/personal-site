import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Send, BrainCircuit, Shield, AlertCircle, Loader2 } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/storage.ts';
import { cn } from '../lib/utils.ts';

interface Message {
  role: 'user' | 'guardian';
  content: string;
}

export default function AIMentor() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'guardian', content: 'Sakyi, I am here. Your future is being built today. How can I assist your discipline?' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Get state for context
  const settings = useLiveQuery(() => db.settings.get('user_settings'));
  const transactions = useLiveQuery(() => db.transactions.limit(5).reverse().toArray());
  const devotions = useLiveQuery(() => db.devotions.limit(5).reverse().toArray());

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const context = {
        spendingLimit: settings?.dailySpendingLimit,
        recentTransactions: transactions,
        recentDevotions: devotions?.map(d => ({ date: d.date, completed: !!d.completedAt }))
      };

      const response = await fetch('/api/mentor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, context }),
      });

      const data = await response.json();
      if (data.text) {
        setMessages(prev => [...prev, { role: 'guardian', content: data.text }]);
      } else {
        throw new Error('No response');
      }
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'guardian', 
        content: 'I lost connection to the core system. Re-center yourself and try again Sakyi.' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)]">
      <div className="flex items-center justify-between mb-8 border-b border-brand-border pb-4">
        <div>
          <h2 className="label-caps !text-brand-text">Mentor AI</h2>
          <div className="flex items-center gap-1.5 mt-2">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
            <span className="text-[9px] uppercase tracking-widest text-brand-dim">System Mind Active</span>
          </div>
        </div>
        <BrainCircuit className="text-brand-muted" size={16} />
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-8 pr-2 scrollbar-none"
      >
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "p-6 rounded-sm text-sm leading-relaxed",
              msg.role === 'user' 
                ? "ml-8 bg-brand-surface border border-brand-border text-brand-text" 
                : "mr-8 bg-brand-bg border-l-2 border-brand-accent text-brand-text font-serif-italic italic pl-6"
            )}
          >
            {msg.content}
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-brand-dim ml-1">
            <Loader2 size={12} className="animate-spin" />
            <span className="text-[9px] uppercase tracking-widest font-bold">Processing...</span>
          </div>
        )}
      </div>

      <div className="mt-8 relative">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Consult your discipline..."
          className="w-full bg-brand-surface border border-brand-border rounded-sm py-4 pl-5 pr-14 text-xs font-mono focus:outline-none focus:border-brand-accent transition-colors placeholder:text-brand-dim/50 uppercase tracking-widest font-bold"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          className="absolute right-3 top-2.5 p-2 text-brand-dim hover:text-brand-accent disabled:opacity-50 transition-all"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
