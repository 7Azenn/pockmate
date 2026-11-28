# POCKMATE — Personal Finance & Multi-Bank Wallet Manager

<div align="center">
  <img src="public/brand/pockmate-primary.png" alt="POCKMATE" width="480" />
  <p><strong>Your pocket money, in control.</strong></p>
  <p><em>Friendly · Smart · Student-first · Minimal</em></p>
</div>

---

## 🌟 About POCKMATE
**POCKMATE** is a modern, student-first personal finance and multi-bank wallet management system built with Next.js 14, React 18, TypeScript, Tailwind CSS, Recharts, and an ACID transactional ledger engine.

It connects all your bank accounts, pocket money allowances, campus spending (canteen, UPI, printouts, books), internal transfers, repayable advances, and monthly budgets into one centralized command center.

---

## ✨ Key Features

- **Connected Student Bank Accounts & Physical Cash**:
  - **Kotak Mahindra Bank** `(******0602)` — ₹47.53
  - **State Bank of India** `(******7727)` — ₹1,865
  - **Aspire Canara Bank** `(******7727)` — ₹45,274.77
  - **Canara Bank** `(******7727)` — ₹1.74
  - **Jio Payments Bank** `(******0602)` — ₹35.20
  - **Airtel Payments Bank** `(******0121)` Airtel Wallet — ₹1,166.90
  - **Physical Cash In Hand** — ₹4,500 (Wallet notes & coins tracker with denomination counter)
- **Physical Cash In Hand Section**:
  - Real-time pocket cash tracking with interactive denomination steppers (₹500, ₹200, ₹100, ₹50, ₹20, ₹10, and coins).
  - 1-Click ATM Cash Withdrawals from bank to physical wallet.
  - Quick Cash Expense logging for auto rickshaws, canteen tea/snacks, and photocopy Xerox.
- **Auto-Pay & Monthly Mandates**:
  - Campus Hostel Mess Fee: ₹3,300/mo auto-pay mandate from Kotak.
  - Dual SIM Mobile Recharges: ₹349 (Jio) + ₹349 (Airtel)/mo auto-pay mandates.
  - 1-Click Batch Execution directly from dashboard and `/recurring`.
- **Advanced Repayment Tracker**:
  - Tracks inter-bank borrowings and repayable advances.
  - Partial and full repayment settlements with real-time obligation status transitions (`pending` $\rightarrow$ `partially_repaid` $\rightarrow$ `fully_repaid`).
  - Never pollutes income or expenditure metrics.
- **Smart Cash Flow & Budgeting**:
  - Monthly category spending caps with alerts at 75%, 90%, and 100%+ thresholds.
  - Excludes internal transfers and repayment transfers from income/expense calculations for accurate savings rates.
- **Financial Analytics & Health Scorecard**:
  - Available funds calculation, emergency runway, asset-to-debt ratio, and inter-bank transfer flow graphs.
- **Statements & Exporting**:
  - PDF Statement Generation using `jsPDF`.
  - Excel and CSV exports using `xlsx`.
  - CSV Statement Importer with column mapping & duplicate transaction detection.
  - JSON database backup and restore.
- **Security & Branding**:
  - Optional 4-digit PIN lock screen with auto-session protection.
  - Custom brand suite: SVG & multi-resolution ICO favicons, PWA web manifest.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Documents & Data**: jsPDF, jsPDF-AutoTable, SheetJS (xlsx)
- **Database**: ACID JSON Ledger Engine with file serialization

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/7Azenn/pockmate.git

# Navigate into the project directory
cd pockmate

# Install dependencies
npm install

# Run the development server
npm run dev

# Or build and run for production
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) (or configured port) to see your wallet live!

---

## 📄 License
ISC License
