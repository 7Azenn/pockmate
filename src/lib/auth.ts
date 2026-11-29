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
export const DEMO_USER_ID = 'usr-ankit';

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

  ensureDemoUserAnkit(db);

  return azenn;
}

// Ensure demo student user Ankit Kumar exists with 6 accounts & rich financial history
export function ensureDemoUserAnkit(db: DatabaseSchema): User {
  if (!db.users) db.users = [];
  if (!db.sessions) db.sessions = [];

  let ankit = db.users.find(u => u.id === DEMO_USER_ID || u.username === 'ankit' || u.email === 'ankit.kumar@pockmate.app');
  const now = new Date().toISOString();
  const currentMonth = now.slice(0, 7);

  if (!ankit) {
    const salt = generateSalt();
    const passwordHash = hashPassword('student123', salt);
    ankit = {
      id: DEMO_USER_ID,
      email: 'ankit.kumar@pockmate.app',
      username: 'ankit',
      fullName: 'Ankit Kumar',
      passwordHash,
      salt,
      avatar: '/brand/pockmate-icon.svg',
      createdAt: now,
      updatedAt: now,
    };
    db.users.push(ankit);
  }

  // Check if Ankit's 6 accounts exist; if not, seed them
  const ankitAccounts = db.accounts.filter(a => a.userId === DEMO_USER_ID);
  if (ankitAccounts.length < 6) {
    // Remove any incomplete partial set for Ankit
    db.accounts = db.accounts.filter(a => a.userId !== DEMO_USER_ID);
    db.transactions = db.transactions.filter(t => t.userId !== DEMO_USER_ID);
    db.repaymentObligations = db.repaymentObligations.filter(o => o.userId !== DEMO_USER_ID);
    db.repaymentRecords = db.repaymentRecords.filter(r => r.userId !== DEMO_USER_ID);
    db.budgets = db.budgets.filter(b => b.userId !== DEMO_USER_ID);
    db.recurringTransactions = db.recurringTransactions.filter(r => r.userId !== DEMO_USER_ID);
    db.notifications = db.notifications.filter(n => n.userId !== DEMO_USER_ID);

    // 6 Accounts for Ankit Kumar
    const seededAccounts: Account[] = [
      {
        id: 'acc-kotak-ankit',
        userId: DEMO_USER_ID,
        name: 'Kotak Mahindra Bank',
        bankName: 'Kotak Mahindra Bank',
        nickname: 'Kotak Pocket Account',
        accountNumber: '******0602',
        type: 'savings',
        currency: 'INR',
        openingBalance: 6800,
        currentBalance: 6800,
        availableBalance: 6800,
        status: 'active',
        color: '#87A96B',
        icon: 'Landmark',
        notes: 'Primary pocket money & parental allowance account',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'acc-sbi-ankit',
        userId: DEMO_USER_ID,
        name: 'State Bank of India',
        bankName: 'State Bank of India',
        nickname: 'SBI College Reserve',
        accountNumber: '******7727',
        type: 'savings',
        currency: 'INR',
        openingBalance: 4500,
        currentBalance: 4500,
        availableBalance: 4500,
        status: 'active',
        color: '#1E40AF',
        icon: 'Building',
        notes: 'Semester college fees, security deposit and merit scholarship',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'acc-canara-ankit',
        userId: DEMO_USER_ID,
        name: 'Aspire Canara Bank',
        bankName: 'Canara Bank',
        nickname: 'Canara Emergency Reserve',
        accountNumber: '******8841',
        type: 'savings',
        currency: 'INR',
        openingBalance: 3000,
        currentBalance: 3000,
        availableBalance: 3000,
        status: 'active',
        color: '#5A3E2B',
        icon: 'Landmark',
        notes: 'Hostel emergency reserve & medical backup fund',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'acc-pnb-ankit',
        userId: DEMO_USER_ID,
        name: 'Punjab National Bank',
        bankName: 'Punjab National Bank',
        nickname: 'PNB Study & Exam Fund',
        accountNumber: '******3419',
        type: 'savings',
        currency: 'INR',
        openingBalance: 2200,
        currentBalance: 2200,
        availableBalance: 2200,
        status: 'active',
        color: '#A16207',
        icon: 'Building2',
        notes: 'Dedicated fund for engineering certifications, project kits & exam fees',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'acc-jio-ankit',
        userId: DEMO_USER_ID,
        name: 'Jio Payments Bank',
        bankName: 'Jio Payments Bank',
        nickname: 'Campus UPI Wallet',
        accountNumber: '******1940',
        type: 'payments_bank',
        currency: 'INR',
        openingBalance: 1650,
        currentBalance: 1650,
        availableBalance: 1650,
        status: 'active',
        color: '#0284C7',
        icon: 'Smartphone',
        notes: 'Daily campus tea, canteen, metro and xerox UPI spending',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'acc-cash-ankit',
        userId: DEMO_USER_ID,
        name: 'Physical Cash In Hand',
        bankName: 'Physical Wallet',
        nickname: 'Hostel Pocket Cash',
        accountNumber: 'Physical Cash',
        type: 'cash',
        currency: 'INR',
        openingBalance: 1150,
        currentBalance: 1150,
        availableBalance: 1150,
        status: 'active',
        color: '#16A34A',
        icon: 'Wallet',
        notes: 'Physical currency notes & coins in hostel room and wallet for local auto & tea',
        createdAt: now,
        updatedAt: now,
      },
    ];
    db.accounts.push(...seededAccounts);

    // Transactions for Ankit Kumar
    const seededTransactions: Transaction[] = [
      // 1. November Pocket Money
      {
        id: 'tx-ankit-1',
        userId: DEMO_USER_ID,
        title: 'Monthly Pocket Money from Parents',
        amount: 6000,
        type: 'income',
        fromAccountId: null,
        toAccountId: 'acc-kotak-ankit',
        categoryId: 'cat-inc-1',
        categoryName: 'Pocket Money from Parents',
        date: `${currentMonth}-01`,
        time: '10:00',
        paymentMethod: 'UPI',
        notes: 'Monthly student allowance sent by parents',
        tags: ['pocket-money', 'parents'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 2. Transfer to Jio UPI
      {
        id: 'tx-ankit-2',
        userId: DEMO_USER_ID,
        title: 'Weekly Campus UPI Transfer',
        amount: 1500,
        type: 'transfer',
        fromAccountId: 'acc-kotak-ankit',
        toAccountId: 'acc-jio-ankit',
        categoryId: 'cat-transfer',
        categoryName: 'Internal Transfer',
        date: `${currentMonth}-02`,
        time: '11:30',
        paymentMethod: 'UPI',
        notes: 'Transferred spending budget to Jio UPI',
        tags: ['transfer', 'canteen'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 3. College Mess Fee
      {
        id: 'tx-ankit-3',
        userId: DEMO_USER_ID,
        title: 'Monthly Hostel Mess Fee',
        amount: 3300,
        type: 'expense',
        fromAccountId: 'acc-kotak-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-1',
        categoryName: 'Food & Canteen',
        date: `${currentMonth}-05`,
        time: '12:00',
        paymentMethod: 'UPI',
        notes: 'November hostel mess subscription auto-debit',
        tags: ['auto-pay', 'mess'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 4. College Merit Scholarship
      {
        id: 'tx-ankit-4',
        userId: DEMO_USER_ID,
        title: 'College Merit Scholarship Grant',
        amount: 3500,
        type: 'income',
        fromAccountId: null,
        toAccountId: 'acc-sbi-ankit',
        categoryId: 'cat-inc-2',
        categoryName: 'Scholarships & Grants',
        date: `${currentMonth}-06`,
        time: '14:15',
        paymentMethod: 'Net Banking',
        notes: 'Semester academic merit scholarship credit',
        tags: ['scholarship', 'sbi'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 5. Dual SIM Recharges (Auto-Pay)
      {
        id: 'tx-ankit-5',
        userId: DEMO_USER_ID,
        title: 'Monthly Mobile Recharge (Jio SIM 1)',
        amount: 349,
        type: 'expense',
        fromAccountId: 'acc-jio-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-4',
        categoryName: 'Mobile Recharge & Wi-Fi',
        date: `${currentMonth}-07`,
        time: '09:00',
        paymentMethod: 'UPI',
        notes: '28-day 2GB/day student data pack',
        tags: ['auto-pay', 'recharge'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tx-ankit-6',
        userId: DEMO_USER_ID,
        title: 'Monthly Mobile Recharge (Airtel SIM 2)',
        amount: 349,
        type: 'expense',
        fromAccountId: 'acc-canara-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-4',
        categoryName: 'Mobile Recharge & Wi-Fi',
        date: `${currentMonth}-07`,
        time: '09:05',
        paymentMethod: 'UPI',
        notes: 'Secondary SIM talktime and emergency data validity',
        tags: ['auto-pay', 'recharge'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 6. ATM Cash Withdrawal
      {
        id: 'tx-ankit-7',
        userId: DEMO_USER_ID,
        title: 'ATM Cash Withdrawal for Pocket Notes',
        amount: 1000,
        type: 'transfer',
        fromAccountId: 'acc-sbi-ankit',
        toAccountId: 'acc-cash-ankit',
        categoryId: 'cat-transfer',
        categoryName: 'Internal Transfer',
        date: `${currentMonth}-08`,
        time: '16:45',
        paymentMethod: 'Debit Card',
        notes: 'Cash withdrawn for hostel pocket & auto rickshaw',
        tags: ['atm', 'cash'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 7. Engineering Books & Notes
      {
        id: 'tx-ankit-8',
        userId: DEMO_USER_ID,
        title: 'Engineering Reference Textbooks & Notes',
        amount: 750,
        type: 'expense',
        fromAccountId: 'acc-kotak-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-2',
        categoryName: 'Books & Study Material',
        date: `${currentMonth}-10`,
        time: '15:20',
        paymentMethod: 'Debit Card',
        notes: 'Semester textbooks and spiral class registers',
        tags: ['study', 'books'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 8. Canteen Chai & Samosa
      {
        id: 'tx-ankit-9',
        userId: DEMO_USER_ID,
        title: 'Campus Canteen Chai & Samosa Treat',
        amount: 140,
        type: 'expense',
        fromAccountId: 'acc-cash-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-5',
        categoryName: 'Snacks & Chai Hangouts',
        date: `${currentMonth}-11`,
        time: '17:30',
        paymentMethod: 'Cash',
        notes: 'Evening tea with college project teammates',
        tags: ['canteen', 'tea'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 9. Peer Tutoring Stipend
      {
        id: 'tx-ankit-10',
        userId: DEMO_USER_ID,
        title: 'Peer Tutoring & Lab Project Guidance',
        amount: 1500,
        type: 'income',
        fromAccountId: null,
        toAccountId: 'acc-jio-ankit',
        categoryId: 'cat-inc-3',
        categoryName: 'Part-time & Freelance',
        date: `${currentMonth}-12`,
        time: '18:00',
        paymentMethod: 'UPI',
        notes: 'Junior batch Python and DSA tutoring payment',
        tags: ['freelance', 'stipend'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 10. Inter-Bank Advance (Canara -> Jio for Fest)
      {
        id: 'tx-ankit-11',
        userId: DEMO_USER_ID,
        title: 'Repayable Fest Advance: Canara -> Jio UPI',
        amount: 1200,
        type: 'advance',
        fromAccountId: 'acc-canara-ankit',
        toAccountId: 'acc-jio-ankit',
        categoryId: 'cat-transfer',
        categoryName: 'Advance Loan',
        date: `${currentMonth}-13`,
        time: '13:00',
        paymentMethod: 'UPI',
        notes: 'Temporary advance from emergency savings for fest equipment',
        tags: ['advance', 'fest'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 11. Partial Repayment
      {
        id: 'tx-ankit-12',
        userId: DEMO_USER_ID,
        title: 'Repayment Installment 1: Jio -> Canara',
        amount: 600,
        type: 'repayment',
        fromAccountId: 'acc-jio-ankit',
        toAccountId: 'acc-canara-ankit',
        categoryId: 'cat-transfer',
        categoryName: 'Debt Repayment',
        date: `${currentMonth}-15`,
        time: '19:10',
        paymentMethod: 'UPI',
        notes: 'Returned 50% of the fest advance back to Canara emergency reserve',
        tags: ['repayment'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 12. Exam Form & Printouts
      {
        id: 'tx-ankit-13',
        userId: DEMO_USER_ID,
        title: 'Mid-term Exam Form Fee & Printouts',
        amount: 450,
        type: 'expense',
        fromAccountId: 'acc-pnb-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-3',
        categoryName: 'College Fees & Dues',
        date: `${currentMonth}-16`,
        time: '11:00',
        paymentMethod: 'Net Banking',
        notes: 'Official semester exam fee portal payment',
        tags: ['exam', 'college'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
      // 13. Campus Pharmacy
      {
        id: 'tx-ankit-14',
        userId: DEMO_USER_ID,
        title: 'Hostel Pharmacy & First Aid Supplies',
        amount: 160,
        type: 'expense',
        fromAccountId: 'acc-cash-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-8',
        categoryName: 'Medical & Health',
        date: `${currentMonth}-18`,
        time: '20:15',
        paymentMethod: 'Cash',
        notes: 'Cough syrup and Band-Aids from campus dispensary',
        tags: ['medical', 'pharmacy'],
        status: 'completed',
        createdAt: now,
        updatedAt: now,
      },
    ];
    db.transactions.push(...seededTransactions);

    // Repayment Obligation for Ankit
    db.repaymentObligations.push({
      id: 'obl-ankit-1',
      userId: DEMO_USER_ID,
      advanceTransactionId: 'tx-ankit-11',
      sourceAccountId: 'acc-canara-ankit',
      destinationAccountId: 'acc-jio-ankit',
      originalAmount: 1200,
      totalRepaid: 600,
      remainingAmount: 600,
      status: 'partially_repaid',
      advanceDate: `${currentMonth}-13`,
      dueDate: `${currentMonth}-28`,
      notes: 'Fest committee equipment advance from emergency reserve to UPI',
      createdAt: now,
      updatedAt: now,
    });

    db.repaymentRecords.push({
      id: 'rr-ankit-1',
      userId: DEMO_USER_ID,
      obligationId: 'obl-ankit-1',
      repaymentTransactionId: 'tx-ankit-12',
      sourceAccountId: 'acc-jio-ankit',
      destinationAccountId: 'acc-canara-ankit',
      amount: 600,
      repaymentDate: `${currentMonth}-15`,
      notes: 'First 50% installment returned to Canara reserve',
      createdAt: now,
    });

    // 3 Auto-Pay Mandates for Ankit
    db.recurringTransactions.push(
      {
        id: 'rec-mess-ankit',
        userId: DEMO_USER_ID,
        title: 'Hostel Mess Fee (Monthly Auto-Pay)',
        amount: 3300,
        type: 'expense',
        fromAccountId: 'acc-kotak-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-1',
        categoryName: 'Food & Canteen',
        frequency: 'monthly',
        startDate: `${currentMonth}-01`,
        nextOccurrence: `${currentMonth}-05`,
        status: 'active',
        autoConfirm: true,
        notes: 'Hostel mess fee automatically deducted from Kotak pocket money',
        createdAt: now,
      },
      {
        id: 'rec-sim1-ankit',
        userId: DEMO_USER_ID,
        title: 'Jio SIM 1 (28-day 2GB/day Recharge)',
        amount: 349,
        type: 'expense',
        fromAccountId: 'acc-jio-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-4',
        categoryName: 'Mobile Recharge & Wi-Fi',
        frequency: 'monthly',
        startDate: `${currentMonth}-07`,
        nextOccurrence: `${currentMonth}-07`,
        status: 'active',
        autoConfirm: true,
        notes: 'Campus primary data SIM recharge mandate',
        createdAt: now,
      },
      {
        id: 'rec-sim2-ankit',
        userId: DEMO_USER_ID,
        title: 'Airtel SIM 2 (Emergency Secondary SIM)',
        amount: 349,
        type: 'expense',
        fromAccountId: 'acc-canara-ankit',
        toAccountId: null,
        categoryId: 'cat-exp-4',
        categoryName: 'Mobile Recharge & Wi-Fi',
        frequency: 'monthly',
        startDate: `${currentMonth}-07`,
        nextOccurrence: `${currentMonth}-07`,
        status: 'active',
        autoConfirm: true,
        notes: 'Backup SIM recharge from emergency reserve',
        createdAt: now,
      }
    );

    // 4 Budgets for Ankit
    db.budgets.push(
      {
        id: 'bgt-food-ankit',
        userId: DEMO_USER_ID,
        month: currentMonth,
        categoryId: 'cat-exp-1',
        budgetLimit: 3600,
        alertThreshold75: true,
        alertThreshold90: true,
        alertThreshold100: true,
        createdAt: now,
      },
      {
        id: 'bgt-books-ankit',
        userId: DEMO_USER_ID,
        month: currentMonth,
        categoryId: 'cat-exp-2',
        budgetLimit: 1200,
        alertThreshold75: true,
        alertThreshold90: true,
        alertThreshold100: true,
        createdAt: now,
      },
      {
        id: 'bgt-phone-ankit',
        userId: DEMO_USER_ID,
        month: currentMonth,
        categoryId: 'cat-exp-4',
        budgetLimit: 800,
        alertThreshold75: true,
        alertThreshold90: true,
        alertThreshold100: true,
        createdAt: now,
      },
      {
        id: 'bgt-snacks-ankit',
        userId: DEMO_USER_ID,
        month: currentMonth,
        categoryId: 'cat-exp-5',
        budgetLimit: 500,
        alertThreshold75: true,
        alertThreshold90: true,
        alertThreshold100: true,
        createdAt: now,
      }
    );

    // Notifications for Ankit
    db.notifications.push(
      {
        id: 'notif-welcome-ankit',
        userId: DEMO_USER_ID,
        title: 'Welcome to POCKMATE Demo, Ankit!',
        message: 'Your 6 student accounts, hostel auto-pay mandates, and sample campus transactions are fully active.',
        type: 'summary',
        read: false,
        createdAt: now,
      },
      {
        id: 'notif-autopay-ankit',
        userId: DEMO_USER_ID,
        title: 'Auto-Pay Scheduled: Mess Fee ₹3,300',
        message: 'Hostel mess fee auto-debit scheduled from Kotak Mahindra Bank on 5th of each month.',
        type: 'recurring',
        read: false,
        createdAt: now,
      },
      {
        id: 'notif-repay-ankit',
        userId: DEMO_USER_ID,
        title: 'Repayment Received: Fest Advance',
        message: 'Jio Payments Bank returned ₹600 (50%) to Canara emergency reserve. ₹600 remaining.',
        type: 'repayment',
        read: false,
        createdAt: now,
      }
    );
  }

  return ankit;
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

