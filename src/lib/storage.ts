import Dexie, { type Table } from 'dexie';

export interface Devotion {
  id?: number;
  date: string; // YYYY-MM-DD
  bibleReadingDone: boolean;
  prayerDone: boolean;
  reflection: string;
  completedAt: Date;
  isVerified: boolean;
  verificationAnswers?: { question: string; answer: string }[];
}

export interface Transaction {
  id?: number;
  date: Date;
  amount: number;
  category: 'Food' | 'Transport' | 'Family' | 'Business' | 'Data' | 'Emergency' | 'Waste' | 'Entertainment' | 'Investment';
  type: 'Expense' | 'Savings' | 'Income';
  reason: string;
  isImpulsive: boolean;
  isPlanned: boolean;
  impact30Days: string;
}

export interface Goal {
  id?: number;
  title: string;
  category: 'Spiritual' | 'Financial' | 'Focus';
  status: 'active' | 'completed';
  targetDate?: Date;
}

export interface DailyLimit {
  id?: string; // YYYY-MM-DD
  limit: number;
  remaining: number;
}

export interface Settings {
  id: string; // 'user_settings'
  dailySpendingLimit: number;
  allocation: {
    savings: number;
    daily: number;
    emergency: number;
    giving: number;
  };
  missionStatement: string;
}

export class SakyiDatabase extends Dexie {
  devotions!: Table<Devotion>;
  transactions!: Table<Transaction>;
  goals!: Table<Goal>;
  dailyLimits!: Table<DailyLimit>;
  settings!: Table<Settings>;

  constructor() {
    super('SakyiSystemDB');
    this.version(1).stores({
      devotions: '++id, date',
      transactions: '++id, date, category',
      goals: '++id, category, status',
      dailyLimits: 'id',
      settings: 'id'
    });
  }
}

export const db = new SakyiDatabase();

export async function checkPendingVerification() {
  const today = new Date().toISOString().split('T')[0];
  const devotion = await db.devotions.get({ date: today });
  
  if (devotion && devotion.completedAt && !devotion.isVerified) {
    const elapsedMs = new Date().getTime() - new Date(devotion.completedAt).getTime();
    return elapsedMs > 60 * 60 * 1000; // 1 hour
  }
  return false;
}

// Initial seed function
export async function initializeDefaults() {
  const settingsCount = await db.settings.count();
  if (settingsCount === 0) {
    await db.settings.add({
      id: 'user_settings',
      dailySpendingLimit: 100, // example
      allocation: {
        savings: 50,
        daily: 20,
        emergency: 20,
        giving: 10,
      },
      missionStatement: "Protect your future Sakyi. Build, don't waste. Discipline creates freedom."
    });
  }
}
