import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  ShieldCheck, 
  Wallet, 
  BookOpen, 
  PlusCircle, 
  Settings as SettingsIcon, 
  TrendingUp,
  BrainCircuit,
  MessageCircle,
  Calendar,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { db, initializeDefaults, type Devotion } from './lib/storage.ts';
import { cn, formatDate, formatCurrency } from './lib/utils.ts';

// Components
import MorningLock from './components/MorningLock.tsx';
import Dashboard from './components/Dashboard.tsx';
import FinancialControl from './components/FinancialControl.tsx';
import SpiritualDashboard from './components/SpiritualDashboard.tsx';
import AIMentor from './components/AIMentor.tsx';
import DevotionVerification from './components/DevotionVerification.tsx';
import { db, initializeDefaults, checkPendingVerification } from './lib/storage.ts';

export default function App() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'finance' | 'spiritual' | 'mentor'>('dashboard');
  
  // App state
  const settings = useLiveQuery(() => db.settings.get('user_settings'));
  const todayDate = new Date().toISOString().split('T')[0];
  const todayDevotion = useLiveQuery(() => db.devotions.get({ date: todayDate }));

  useEffect(() => {
    initializeDefaults().then(async () => {
      const pending = await checkPendingVerification();
      setNeedsVerification(pending);
      setIsInitialized(true);
    });
  }, [todayDevotion]);

  if (!isInitialized || !settings) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-bg text-brand-muted">
        <div className="animate-pulse">Initializing System...</div>
      </div>
    );
  }

  // Mandatory Morning Flow check
  const showMorningLock = !todayDevotion || !todayDevotion.completedAt;

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text max-w-md mx-auto relative overflow-hidden flex flex-col">
      <AnimatePresence mode="wait">
        {showMorningLock ? (
          <MorningLock key="morning-lock" settings={settings} />
        ) : needsVerification ? (
          <DevotionVerification key="verification" />
        ) : (
          <>
            <main className="flex-1 overflow-y-auto pb-24 px-6 pt-12">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === 'dashboard' && <Dashboard />}
                {activeTab === 'finance' && <FinancialControl />}
                {activeTab === 'spiritual' && <SpiritualDashboard />}
                {activeTab === 'mentor' && <AIMentor />}
              </motion.div>
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto glass-panel p-4 flex items-center justify-around border-t border-brand-border z-50">
              <NavButton 
                active={activeTab === 'dashboard'} 
                onClick={() => setActiveTab('dashboard')} 
                icon={<ShieldCheck size={22} />} 
                label="System" 
              />
              <NavButton 
                active={activeTab === 'spiritual'} 
                onClick={() => setActiveTab('spiritual')} 
                icon={<BookOpen size={22} />} 
                label="Soul" 
              />
              <NavButton 
                active={activeTab === 'finance'} 
                onClick={() => setActiveTab('finance')} 
                icon={<Wallet size={22} />} 
                label="Control" 
              />
              <NavButton 
                active={activeTab === 'mentor'} 
                onClick={() => setActiveTab('mentor')} 
                icon={<BrainCircuit size={22} />} 
                label="Mentor" 
              />
            </nav>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all duration-300",
        active ? "text-brand-accent scale-110" : "text-brand-muted hover:text-brand-text"
      )}
    >
      {icon}
      <span className="text-[10px] font-medium uppercase tracking-widest">{label}</span>
      {active && (
        <motion.div 
          layoutId="nav-dot"
          className="w-1 h-1 rounded-full bg-brand-accent mt-1"
        />
      )}
    </button>
  );
}
