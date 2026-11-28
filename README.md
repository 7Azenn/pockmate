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

- **Connected Student Bank Accounts**:
  - **Kotak Mahindra Bank** (Primary account receiving pocket money)
  - **Jio Payments Bank** (Daily UPI for college canteen, chai, and xerox)
  - **Airtel Payments Bank** (Recharge & metro wallet)
  - **Canara Bank** (Semester reserve saved from pocket money)
  - **Aspire Canana Bank** (Student savings in INR)
  - **State Bank of India (SBI)** (College semester fees, scholarship & official payments)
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
