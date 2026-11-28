import { executeTransaction, readDatabase } from './db';
import { calculateAccountLedger, calculateFinancialSummary } from './ledger';
import { Account, Transaction, RepaymentObligation, RepaymentRecord } from './types';

export interface TestStepResult {
  step: number;
  name: string;
  description: string;
  expected: {
    canaraBalance: number;
    kotakBalance: number;
    consolidatedBalance: number;
    totalExpenses: number;
    totalIncome: number;
    outstandingToCanara: number;
    totalRepaid: number;
    obligationStatus?: string;
  };
  actual: {
    canaraBalance: number;
    kotakBalance: number;
    consolidatedBalance: number;
    totalExpenses: number;
    totalIncome: number;
    outstandingToCanara: number;
    totalRepaid: number;
    obligationStatus?: string;
  };
  passed: boolean;
  details: string;
}

export interface ScenarioSuiteResult {
  timestamp: string;
  allPassed: boolean;
  totalSteps: number;
  passedSteps: number;
  results: TestStepResult[];
}

/**
 * Runs the exact 6 financial scenarios specified in Master Prompt Section 16
 * Can run non-destructively in isolation or applied to a clean test harness.
 */
export function runFinancialScenarios(applyToLiveDb = false): ScenarioSuiteResult {
  const steps: TestStepResult[] = [];
  const now = new Date().toISOString();
  const testDate = '2026-11-28';

  // Work on fresh test environment
  let testAccounts: Account[] = [
    {
      id: 'test-canara',
      name: 'Canara Bank',
      bankName: 'Canara Bank',
      nickname: 'Canara Test',
      type: 'savings',
      currency: 'INR',
      openingBalance: 20000,
      currentBalance: 20000,
      availableBalance: 20000,
      status: 'active',
      color: '#3B82F6',
      icon: 'Building2',
      notes: 'Test Account',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'test-kotak',
      name: 'Kotak Mahindra Bank',
      bankName: 'Kotak Mahindra Bank',
      nickname: 'Kotak Test',
      type: 'savings',
      currency: 'INR',
      openingBalance: 5000,
      currentBalance: 5000,
      availableBalance: 5000,
      status: 'active',
      color: '#87A96B',
      icon: 'Landmark',
      notes: 'Test Account',
      createdAt: now,
      updatedAt: now,
    },
  ];

  let testTransactions: Transaction[] = [];
  let testObligations: RepaymentObligation[] = [];
  let testRepayments: RepaymentRecord[] = [];

  function evaluate(step: number, name: string, desc: string, expected: TestStepResult['expected']): TestStepResult {
    const canara = testAccounts.find(a => a.id === 'test-canara')!;
    const kotak = testAccounts.find(a => a.id === 'test-kotak')!;

    const canaraLedger = calculateAccountLedger(canara, testTransactions, testObligations);
    const kotakLedger = calculateAccountLedger(kotak, testTransactions, testObligations);

    const consolidated = canaraLedger.currentBalance + kotakLedger.currentBalance;

    const totalExpenses = testTransactions
      .filter(t => t.type === 'expense' && t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalIncome = testTransactions
      .filter(t => t.type === 'income' && t.status === 'completed')
      .reduce((sum, t) => sum + t.amount, 0);

    const activeObligation = testObligations.find(o => o.sourceAccountId === 'test-canara');
    const outstandingToCanara = activeObligation ? activeObligation.remainingAmount : 0;
    const totalRepaid = activeObligation ? activeObligation.totalRepaid : 0;
    const obligationStatus = activeObligation ? activeObligation.status : 'none';

    const passed =
      canaraLedger.currentBalance === expected.canaraBalance &&
      kotakLedger.currentBalance === expected.kotakBalance &&
      consolidated === expected.consolidatedBalance &&
      totalExpenses === expected.totalExpenses &&
      totalIncome === expected.totalIncome &&
      outstandingToCanara === expected.outstandingToCanara &&
      totalRepaid === expected.totalRepaid &&
      (!expected.obligationStatus || obligationStatus === expected.obligationStatus);

    return {
      step,
      name,
      description: desc,
      expected,
      actual: {
        canaraBalance: canaraLedger.currentBalance,
        kotakBalance: kotakLedger.currentBalance,
        consolidatedBalance: consolidated,
        totalExpenses,
        totalIncome,
        outstandingToCanara,
        totalRepaid,
        obligationStatus,
      },
      passed,
      details: passed ? 'All assertions passed accurately' : 'Discrepancy detected in calculations',
    };
  }

  // TEST 1: Opening Balances
  // Canara: ₹20,000, Kotak: ₹5,000 -> Consolidated ₹25,000
  steps.push(
    evaluate(1, 'Opening balances', 'Set Canara Bank ₹20,000 and Kotak Mahindra Bank ₹5,000', {
      canaraBalance: 20000,
      kotakBalance: 5000,
      consolidatedBalance: 25000,
      totalExpenses: 0,
      totalIncome: 0,
      outstandingToCanara: 0,
      totalRepaid: 0,
    })
  );

  // TEST 2: Normal internal transfer
  // Transfer ₹5,000 from Canara to Kotak
  testTransactions.push({
    id: 'test-tx-1',
    title: 'Transfer to Kotak Mahindra Bank',
    amount: 5000,
    type: 'transfer',
    fromAccountId: 'test-canara',
    toAccountId: 'test-kotak',
    categoryId: 'cat-transfer',
    categoryName: 'Internal Transfer',
    date: testDate,
    time: '10:00',
    paymentMethod: 'Net Banking',
    notes: 'Normal transfer between own accounts',
    tags: ['transfer'],
    status: 'completed',
    createdAt: now,
    updatedAt: now,
  });

  steps.push(
    evaluate(2, 'Normal internal transfer', 'Transfer ₹5,000 from Canara to Kotak', {
      canaraBalance: 15000,
      kotakBalance: 10000,
      consolidatedBalance: 25000,
      totalExpenses: 0,
      totalIncome: 0,
      outstandingToCanara: 0,
      totalRepaid: 0,
    })
  );

  // TEST 3: Repayable advance
  // Transfer ₹10,000 from Canara to Kotak and mark repayable
  const oblId = 'test-obl-1';
  testTransactions.push({
    id: 'test-tx-2',
    title: 'Advance to Kotak Mahindra Bank (Repayable)',
    amount: 10000,
    type: 'advance',
    fromAccountId: 'test-canara',
    toAccountId: 'test-kotak',
    categoryId: 'cat-advance',
    categoryName: 'Advance (Repayable)',
    date: testDate,
    time: '11:00',
    paymentMethod: 'Net Banking',
    notes: 'Repayable advance to Kotak',
    tags: ['advance', 'repayable'],
    status: 'completed',
    isRepayable: true,
    obligationId: oblId,
    createdAt: now,
    updatedAt: now,
  });

  testObligations.push({
    id: oblId,
    advanceTransactionId: 'test-tx-2',
    sourceAccountId: 'test-canara',
    destinationAccountId: 'test-kotak',
    originalAmount: 10000,
    totalRepaid: 0,
    remainingAmount: 10000,
    status: 'pending',
    advanceDate: testDate,
    notes: 'Advance to be repaid to Canara Bank',
    createdAt: now,
    updatedAt: now,
  });

  steps.push(
    evaluate(3, 'Repayable advance', 'Transfer ₹10,000 from Canara to Kotak marked repayable', {
      canaraBalance: 5000,
      kotakBalance: 20000,
      consolidatedBalance: 25000,
      totalExpenses: 0,
      totalIncome: 0,
      outstandingToCanara: 10000,
      totalRepaid: 0,
      obligationStatus: 'pending',
    })
  );

  // TEST 4: Partial repayment
  // Repay ₹4,000 from Kotak to Canara linked to advance
  const obl = testObligations[0];
  obl.totalRepaid += 4000;
  obl.remainingAmount = obl.originalAmount - obl.totalRepaid;
  obl.status = 'partially_repaid';

  testTransactions.push({
    id: 'test-tx-3',
    title: 'Repayment to Canara Bank',
    amount: 4000,
    type: 'repayment',
    fromAccountId: 'test-kotak',
    toAccountId: 'test-canara',
    categoryId: 'cat-repayment',
    categoryName: 'Repayment',
    date: testDate,
    time: '13:00',
    paymentMethod: 'Net Banking',
    notes: 'Partial repayment',
    tags: ['repayment'],
    status: 'completed',
    obligationId: oblId,
    createdAt: now,
    updatedAt: now,
  });

  testRepayments.push({
    id: 'test-rep-1',
    obligationId: oblId,
    repaymentTransactionId: 'test-tx-3',
    sourceAccountId: 'test-kotak',
    destinationAccountId: 'test-canara',
    amount: 4000,
    repaymentDate: testDate,
    notes: 'First installment',
    createdAt: now,
  });

  steps.push(
    evaluate(4, 'Partial repayment', 'Repay ₹4,000 from Kotak to Canara linked to obligation', {
      canaraBalance: 9000,
      kotakBalance: 16000,
      consolidatedBalance: 25000,
      totalExpenses: 0,
      totalIncome: 0,
      outstandingToCanara: 6000,
      totalRepaid: 4000,
      obligationStatus: 'partially_repaid',
    })
  );

  // TEST 5: Normal expense
  // Spend ₹2,000 from Kotak on shopping
  testTransactions.push({
    id: 'test-tx-4',
    title: 'Weekend Shopping',
    amount: 2000,
    type: 'expense',
    fromAccountId: 'test-kotak',
    toAccountId: null,
    categoryId: 'cat-exp-2',
    categoryName: 'Shopping',
    date: testDate,
    time: '15:00',
    paymentMethod: 'Debit Card',
    notes: 'Clothes and essentials',
    tags: ['shopping'],
    status: 'completed',
    createdAt: now,
    updatedAt: now,
  });

  steps.push(
    evaluate(5, 'Normal expense', 'Spend ₹2,000 from Kotak on shopping', {
      canaraBalance: 9000,
      kotakBalance: 14000,
      consolidatedBalance: 23000,
      totalExpenses: 2000,
      totalIncome: 0,
      outstandingToCanara: 6000,
      totalRepaid: 4000,
      obligationStatus: 'partially_repaid',
    })
  );

  // TEST 6: Final repayment
  // Repay remaining ₹6,000 from Kotak to Canara
  obl.totalRepaid += 6000;
  obl.remainingAmount = 0;
  obl.status = 'fully_repaid';

  testTransactions.push({
    id: 'test-tx-5',
    title: 'Final Repayment to Canara Bank',
    amount: 6000,
    type: 'repayment',
    fromAccountId: 'test-kotak',
    toAccountId: 'test-canara',
    categoryId: 'cat-repayment',
    categoryName: 'Repayment',
    date: testDate,
    time: '17:00',
    paymentMethod: 'Net Banking',
    notes: 'Final repayment settlement',
    tags: ['repayment', 'settled'],
    status: 'completed',
    obligationId: oblId,
    createdAt: now,
    updatedAt: now,
  });

  testRepayments.push({
    id: 'test-rep-2',
    obligationId: oblId,
    repaymentTransactionId: 'test-tx-5',
    sourceAccountId: 'test-kotak',
    destinationAccountId: 'test-canara',
    amount: 6000,
    repaymentDate: testDate,
    notes: 'Final settlement',
    createdAt: now,
  });

  steps.push(
    evaluate(6, 'Final repayment', 'Repay the remaining ₹6,000 from Kotak to Canara', {
      canaraBalance: 15000,
      kotakBalance: 8000,
      consolidatedBalance: 23000,
      totalExpenses: 2000,
      totalIncome: 0,
      outstandingToCanara: 0,
      totalRepaid: 10000,
      obligationStatus: 'fully_repaid',
    })
  );

  const passedCount = steps.filter(s => s.passed).length;

  return {
    timestamp: now,
    allPassed: passedCount === steps.length,
    totalSteps: steps.length,
    passedSteps: passedCount,
    results: steps,
  };
}
