import crypto from 'crypto';
import { 
  User, 
  Session, 
  Account, 
  Transaction, 
  RepaymentObligation, 
  RepaymentRecord, 
  Budget, 
  RecurringTransaction, 
  Notification, 
  Category, 
  ExchangeRate, 
  Settings 
} from './types';
import { DatabaseSchema, readDatabase, executeTransaction } from './db';

export const COOKIE_NAME = 'pockmate_session';
export const DEFAULT_USER_ID = 'usr-azenn';

export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha512').toString('hex');
}

export function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

export function generateToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const computed = hashPassword(password, salt);
  return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
}

// Ensure default user Azenn exists in database
export function ensureDefaultUser(db: DatabaseSchema): User {
  if (!db.users) {
    db.users = [];
  }
  if (!db.sessions) {
    db.sessions = [];
  }

  let azenn = db.users.find(u => u.id === DEFAULT_USER_ID || u.username === 'azenn' || u.email === 'azenn@pockmate.app');
  if (!azenn) {
    const salt = generateSalt();
    const passwordHash = hashPassword('password123', salt);
    const now = new Date().toISOString();
    azenn = {
      id: DEFAULT_USER_ID,
      email: 'azenn@pockmate.app',
      username: 'azenn',
      fullName: 'Azenn',
      passwordHash,
      salt,
      avatar: '/brand/pockmate-icon.svg',
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(azenn);
  }

  // Backfill existing accounts, transactions, etc. that do not have a userId
  for (const acc of db.accounts) {
    if (!acc.userId) acc.userId = DEFAULT_USER_ID;
  }
  for (const tx of db.transactions) {
    if (!tx.userId) tx.userId = DEFAULT_USER_ID;
  }
  for (const ro of db.repaymentObligations) {
    if (!ro.userId) ro.userId = DEFAULT_USER_ID;
  }
  for (const rr of db.repaymentRecords) {
    if (!rr.userId) rr.userId = DEFAULT_USER_ID;
  }
  for (const bgt of db.budgets) {
    if (!bgt.userId) bgt.userId = DEFAULT_USER_ID;
  }
  for (const rec of db.recurringTransactions) {
    if (!rec.userId) rec.userId = DEFAULT_USER_ID;
  }
  for (const notif of db.notifications) {
    if (!notif.userId) notif.userId = DEFAULT_USER_ID;
  }
  if (db.settings && !db.settings.userId) {
    db.settings.userId = DEFAULT_USER_ID;
  }

  return azenn;
}

// Extract session token from Request cookies or Authorization header
export function extractToken(request?: Request): string | null {
  if (!request) return null;

  // 1. Authorization header (Bearer <token>)
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    return authHeader.slice(7).trim();
  }

  // 2. Cookie header
  const cookieHeader = request.headers.get('cookie');
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').map(c => c.trim());
    for (const c of cookies) {
      if (c.startsWith(`${COOKIE_NAME}=`)) {
        return decodeURIComponent(c.substring(COOKIE_NAME.length + 1));
      }
    }
  }

  return null;
}

// Get authenticated user from request. If no session, returns null.
export function getAuthenticatedUser(request?: Request): User | null {
  const db = readDatabase();
  ensureDefaultUser(db);

  const token = extractToken(request);
  if (!token) return null;

  const now = new Date().toISOString();
  const session = db.sessions?.find(s => s.token === token && s.expiresAt > now);
  if (!session) return null;

  const user = db.users?.find(u => u.id === session.userId);
  return user || null;
}

// Get user or fallback to Azenn for backward compatibility
export function getCurrentUserOrDefault(request?: Request): User {
  const user = getAuthenticatedUser(request);
  if (user) return user;

  const db = readDatabase();
  return ensureDefaultUser(db);
}

// Create a new session in DB
export function createSession(userId: string): { session: Session; cookieValue: string } {
  const token = generateToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days

  const session: Session = {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    token,
    expiresAt,
    createdAt: now.toISOString(),
  };

  executeTransaction(db => {
    ensureDefaultUser(db);
    // Remove expired sessions
    const curTime = new Date().toISOString();
    db.sessions = (db.sessions || []).filter(s => s.expiresAt > curTime);
    db.sessions.push(session);
  });

  const cookieValue = `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 60 * 60}`;
  return { session, cookieValue };
}

// Destroy a session
export function destroySession(token: string): string {
  executeTransaction(db => {
    if (db.sessions) {
      db.sessions = db.sessions.filter(s => s.token !== token);
    }
  });

  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

// Seed starter accounts for a newly registered student
export function seedStarterDataForUser(user: User, db: DatabaseSchema): void {
  const now = new Date().toISOString();

  // Create clean starter student accounts for this user
  const userAccounts = [
    {
      id: `acc-kotak-${user.id}`,
      userId: user.id,
      name: 'Kotak Mahindra Bank',
      bankName: 'Kotak Mahindra Bank',
      nickname: 'Kotak Pocket Account',
      accountNumber: '******' + Math.floor(1000 + Math.random() * 9000),
      type: 'savings' as const,
      currency: 'INR' as const,
      openingBalance: 0,
      currentBalance: 0,
      availableBalance: 0,
      status: 'active' as const,
      color: '#87A96B',
      icon: 'Landmark',
      notes: 'Primary pocket money & family allowance account',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `acc-sbi-${user.id}`,
      userId: user.id,
      name: 'State Bank of India',
      bankName: 'State Bank of India',
      nickname: 'SBI College Reserve',
      accountNumber: '******' + Math.floor(1000 + Math.random() * 9000),
      type: 'savings' as const,
      currency: 'INR' as const,
      openingBalance: 0,
      currentBalance: 0,
      availableBalance: 0,
      status: 'active' as const,
      color: '#1E40AF',
      icon: 'Building',
      notes: 'Semester college fees, security deposit and grant account',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `acc-jio-${user.id}`,
      userId: user.id,
      name: 'Jio Payments Bank',
      bankName: 'Jio Payments Bank',
      nickname: 'Campus UPI Wallet',
      accountNumber: '******' + Math.floor(1000 + Math.random() * 9000),
      type: 'payments_bank' as const,
      currency: 'INR' as const,
      openingBalance: 0,
      currentBalance: 0,
      availableBalance: 0,
      status: 'active' as const,
      color: '#5A3E2B',
      icon: 'Smartphone',
      notes: 'Daily campus tea, canteen, metro and xerox UPI spending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: `acc-cash-${user.id}`,
      userId: user.id,
      name: 'Cash In Hand',
      bankName: 'Physical Wallet',
      nickname: 'Cash In Hand',
      accountNumber: 'Physical Cash',
      type: 'cash' as const,
      currency: 'INR' as const,
      openingBalance: 0,
      currentBalance: 0,
      availableBalance: 0,
      status: 'active' as const,
      color: '#16A34A',
      icon: 'Wallet',
      notes: 'Physical currency notes & coins in hostel/pocket',
      createdAt: now,
      updatedAt: now,
    },
  ];

  db.accounts.push(...userAccounts);

  // Starter budgets
  db.budgets.push(
    {
      id: `bgt-food-${user.id}`,
      userId: user.id,
      month: now.slice(0, 7),
      categoryId: 'cat-exp-1',
      budgetLimit: 3000,
      alertThreshold75: true,
      alertThreshold90: true,
      alertThreshold100: true,
      createdAt: now,
    },
    {
      id: `bgt-snacks-${user.id}`,
      userId: user.id,
      month: now.slice(0, 7),
      categoryId: 'cat-exp-5',
      budgetLimit: 1000,
      alertThreshold75: true,
      alertThreshold90: true,
      alertThreshold100: true,
      createdAt: now,
    }
  );

  // Welcome notification
  db.notifications.push({
    id: `notif-welcome-${Date.now()}`,
    userId: user.id,
    title: `Welcome to POCKMATE, ${user.fullName}!`,
    message: 'Your personal student wallet has been set up with isolated accounts. Tap New Entry to start tracking.',
    type: 'summary',
    read: false,
    createdAt: now,
  });
}

export interface ScopedData {
  user: User;
  accounts: Account[];
  transactions: Transaction[];
  repaymentObligations: RepaymentObligation[];
  repaymentRecords: RepaymentRecord[];
  budgets: Budget[];
  recurringTransactions: RecurringTransaction[];
  notifications: Notification[];
  categories: Category[];
  exchangeRates: ExchangeRate[];
  settings: Settings;
}

export function getScopedUserData(request?: Request): { user: User; db: DatabaseSchema; scoped: ScopedData } {
  const db = readDatabase();
  const user = getCurrentUserOrDefault(request);
  const uid = user.id;

  const isUserMatch = (itemUserId?: string) => {
    if (itemUserId === uid) return true;
    if (!itemUserId && uid === DEFAULT_USER_ID) return true;
    return false;
  };

  const scoped: ScopedData = {
    user,
    accounts: (db.accounts || []).filter(a => isUserMatch(a.userId)),
    transactions: (db.transactions || []).filter(t => isUserMatch(t.userId)),
    repaymentObligations: (db.repaymentObligations || []).filter(o => isUserMatch(o.userId)),
    repaymentRecords: (db.repaymentRecords || []).filter(r => isUserMatch(r.userId)),
    budgets: (db.budgets || []).filter(b => isUserMatch(b.userId)),
    recurringTransactions: (db.recurringTransactions || []).filter(r => isUserMatch(r.userId)),
    notifications: (db.notifications || []).filter(n => isUserMatch(n.userId)),
    categories: db.categories || [],
    exchangeRates: db.exchangeRates || [],
    settings: db.settings,
  };

  return { user, db, scoped };
}

