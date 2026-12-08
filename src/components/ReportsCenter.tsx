import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import * as XLSX from 'xlsx';
import {
  BarChart3,
  Calculator,
  FileSpreadsheet,
  IndianRupee,
  Landmark,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react';
import type { AuditTrailEntry, GymState, SlipPayload } from '../types';
import { api } from '../api';

interface ReportsCenterProps {
  state: GymState;
  onAddExpense: (payload: {
    expenseDate: string;
    category: string;
    title: string;
    vendor?: string;
    invoiceRef?: string;
    baseAmount: number;
    gstInputAmount?: number;
    paymentMode: string;
    notes?: string;
  }) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
  onRecordRevenue: (payload: {
    memberName: string;
    itemLabel: string;
    customAmount: number;
    gatewayId: string;
    methodDetail?: string;
  }) => Promise<void>;
  onUpdateTransactionStatus: (
    transactionId: string,
    status: 'Captured' | 'Pending' | 'Refunded'
  ) => Promise<void>;
  onRestoreRecord?: (entityType: string, recordId: string) => Promise<void>;
  onOpenSlip: (slip: SlipPayload) => void;
}

type ReportType =
  | 'revenue_expense'
  | 'income_tax'
  | 'audit'
  | 'membership'
  | 'coaching'
  | 'housekeeping';

type EntityRegime = 'proprietorship_new' | 'llp_firm' | 'company_115baa';

const EXPENSE_CATEGORIES = [
  'Rent & Facility Lease',
  'Staff & Coach Payroll',
  'Electricity & Utilities',
  'Equipment Repairs & Maintenance',
  'Housekeeping & Sanitization Supplies',
  'Software & IT Support (NexaHub)',
  'Marketing & Promotions',
  'Supplements & Merch Inventory',
  'Other Business Expense',
];

const PAYMENT_MODES = [
  'Bank Transfer / NEFT',
  'UPI Business',
  'Corporate Card',
  'Cash Counter',
];

function computeIndicativeTax(taxableProfit: number, regime: EntityRegime) {
  const profit = Math.max(0, taxableProfit);
  let basicTax = 0;

  if (regime === 'llp_firm') {
    basicTax = profit * 0.3;
  } else if (regime === 'company_115baa') {
    basicTax = profit * 0.22;
  } else {
    // Individual / Proprietorship Indicative New Tax Regime Slabs (Sec 115BAC)
    const slabs: [number, number, number][] = [
      [0, 400000, 0],
      [400000, 800000, 0.05],
      [800000, 1200000, 0.1],
      [1200000, 1600000, 0.15],
      [1600000, 2000000, 0.2],
      [2000000, 2400000, 0.25],
      [2400000, Infinity, 0.3],
    ];
    for (const [low, high, rate] of slabs) {
      if (profit > low) {
        basicTax += (Math.min(profit, high) - low) * rate;
      }
    }
    if (profit <= 1200000) {
      basicTax = 0; // Sec 87A rebate threshold
    }
  }

  const baseTaxRounded = Math.round(basicTax);
  const cess = Math.round(baseTaxRounded * 0.04);
  return {
    basicTax: baseTaxRounded,
    cess,
    totalTax: baseTaxRounded + cess,
  };
}

export const ReportsCenter: React.FC<ReportsCenterProps> = ({
  state,
  onAddExpense,
  onDeleteExpense,
  onRecordRevenue,
  onUpdateTransactionStatus,
  onRestoreRecord,
  onOpenSlip,
}) => {
  const [reportType, setReportType] = useState<ReportType>('revenue_expense');
  const [dateFilter, setDateFilter] = useState<'fy26_27' | 'today' | '30d' | 'all'>('all');
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'revenue' | 'expense'>('all');

  // Audit Vault state
  const [auditEntries, setAuditEntries] = useState<AuditTrailEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditFilter, setAuditFilter] = useState<'all' | 'deleted'>('all');

  const loadAudit = async () => {
    setAuditLoading(true);
    try {
      const res = await api.getAuditTrail();
      setAuditEntries(res.auditTrail || []);
    } finally {
      setAuditLoading(false);
    }
  };

  useEffect(() => {
    if (reportType === 'audit') {
      void loadAudit();
    }
  }, [reportType, state.expenses.length, state.plans.length, state.transactions.length]);

  // Expense form state
  const todayStr = new Date().toISOString().slice(0, 10);
  const [expDate, setExpDate] = useState(todayStr);
  const [expCategory, setExpCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [expTitle, setExpTitle] = useState('');
  const [expVendor, setExpVendor] = useState('');
  const [expInvoice, setExpInvoice] = useState('');
  const [expBase, setExpBase] = useState('');
  const [expGstInput, setExpGstInput] = useState('0');
  const [expMode, setExpMode] = useState(PAYMENT_MODES[0]);
  const [expNotes, setExpNotes] = useState('');
  const [savingExp, setSavingExp] = useState(false);

  // Misc Revenue form state
  const [revItem, setRevItem] = useState('');
  const [revCustomer, setRevCustomer] = useState('');
  const [revAmount, setRevAmount] = useState('');
  const [revGateway, setRevGateway] = useState(state.gateways[0]?.id || 'counter');
  const [savingRev, setSavingRev] = useState(false);

  // CA Income Tax report options
  const [entityRegime, setEntityRegime] = useState<EntityRegime>('proprietorship_new');
  const [includePayrollInTax, setIncludePayrollInTax] = useState(true);

  const inPeriod = (isoOrDate: string) => {
    const dStr = (isoOrDate || '').slice(0, 10);
    if (dateFilter === 'all') return true;
    if (dateFilter === 'today') return dStr === todayStr;
    if (dateFilter === '30d') {
      const cutoff = Date.now() - 30 * 86400000;
      return new Date(isoOrDate).getTime() >= cutoff;
    }
    // FY 2026-27: 2026-04-01 to 2027-03-31
    return dStr >= '2026-04-01' && dStr <= '2027-03-31';
  };

  const filteredTxns = useMemo(
    () => state.transactions.filter((t) => inPeriod(t.createdAt)),
    [state.transactions, dateFilter, todayStr]
  );

  const filteredExpenses = useMemo(
    () => (state.expenses || []).filter((e) => inPeriod(e.expenseDate || e.createdAt)),
    [state.expenses, dateFilter, todayStr]
  );

  const filteredSalarySlips = useMemo(
    () => state.salarySlips.filter((s) => inPeriod(s.paidAt)),
    [state.salarySlips, dateFilter, todayStr]
  );

  const capturedTxns = useMemo(
    () => filteredTxns.filter((t) => t.status === 'Captured'),
    [filteredTxns]
  );

  const totalRevenueGross = useMemo(
    () => capturedTxns.reduce((sum, t) => sum + t.amount, 0),
    [capturedTxns]
  );
  const totalRevenueBase = useMemo(
    () => capturedTxns.reduce((sum, t) => sum + t.baseAmount, 0),
    [capturedTxns]
  );
  const totalOutputGst = useMemo(
    () => capturedTxns.reduce((sum, t) => sum + t.gstAmount, 0),
    [capturedTxns]
  );

  const operatingExpensesTotal = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );
  const operatingExpensesBase = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.baseAmount, 0),
    [filteredExpenses]
  );
  const totalInputGst = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.gstInputAmount, 0),
    [filteredExpenses]
  );
  const totalPayrollOutflow = useMemo(
    () =>
      filteredSalarySlips
        .filter((s) => s.status === 'Paid')
        .reduce((sum, s) => sum + s.netPay, 0),
    [filteredSalarySlips]
  );

  const totalCombinedExpenseGross =
    operatingExpensesTotal + (includePayrollInTax ? totalPayrollOutflow : 0);
  const totalCombinedExpenseBase =
    operatingExpensesBase + (includePayrollInTax ? totalPayrollOutflow : 0);

  // Total Earning (Profit): Cash Basis (Gross Revenue - Gross Outflows) and Taxable PBT (Ex-GST Turnover - Ex-GST Expenses)
  const totalNetEarning = totalRevenueGross - totalCombinedExpenseGross;
  const taxableNetProfit = totalRevenueBase - totalCombinedExpenseBase;
  const netGstPayable = totalOutputGst - totalInputGst;

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, { base: number; gst: number; total: number; count: number }>();
    for (const ex of filteredExpenses) {
      const prev = map.get(ex.category) || { base: 0, gst: 0, total: 0, count: 0 };
      map.set(ex.category, {
        base: prev.base + ex.baseAmount,
        gst: prev.gst + ex.gstInputAmount,
        total: prev.total + ex.amount,
        count: prev.count + 1,
      });
    }
    if (includePayrollInTax && totalPayrollOutflow > 0) {
      const key = 'Staff & Coach Salary Slips (Paid)';
      const prev = map.get(key) || { base: 0, gst: 0, total: 0, count: 0 };
      map.set(key, {
        base: prev.base + totalPayrollOutflow,
        gst: prev.gst,
        total: prev.total + totalPayrollOutflow,
        count: prev.count + filteredSalarySlips.filter((s) => s.status === 'Paid').length,
      });
    }
    return Array.from(map.entries()).map(([category, vals]) => ({
      category,
      ...vals,
    }));
  }, [filteredExpenses, includePayrollInTax, totalPayrollOutflow, filteredSalarySlips]);

  const taxEstimate = useMemo(
    () => computeIndicativeTax(taxableNetProfit, entityRegime),
    [taxableNetProfit, entityRegime]
  );

  const expiringOrOverdue = useMemo(
    () => state.members.filter((m) => m.status === 'Expiring Soon' || m.status === 'Overdue'),
    [state.members]
  );
  const coaches = useMemo(() => state.staff.filter((s) => s.role === 'coach'), [state.staff]);
  const completedTasks = state.housekeepingTasks.filter((t) => t.completed).length;
  const hygieneScore = Math.round(
    (completedTasks / Math.max(1, state.housekeepingTasks.length)) * 100
  );

  const handleAddExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const base = Math.round(Number(expBase));
    const gst = Math.round(Number(expGstInput || 0));
    if (!expTitle.trim() || !Number.isFinite(base) || base <= 0) return;
    setSavingExp(true);
    try {
      await onAddExpense({
        expenseDate: expDate,
        category: expCategory,
        title: expTitle.trim(),
        vendor: expVendor.trim(),
        invoiceRef: expInvoice.trim(),
        baseAmount: base,
        gstInputAmount: gst >= 0 ? gst : 0,
        paymentMode: expMode,
        notes: expNotes.trim(),
      });
      setExpTitle('');
      setExpVendor('');
      setExpInvoice('');
      setExpBase('');
      setExpGstInput('0');
      setExpNotes('');
    } finally {
      setSavingExp(false);
    }
  };

  const handleRecordRevenueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(revAmount));
    if (!revItem.trim() || !Number.isFinite(amt) || amt <= 0) return;
    setSavingRev(true);
    try {
      await onRecordRevenue({
        memberName: revCustomer.trim() || 'Walk-in / Direct Client',
        itemLabel: revItem.trim(),
        customAmount: amt,
        gatewayId: revGateway,
        methodDetail: 'Admin Revenue Entry',
      });
      setRevItem('');
      setRevCustomer('');
      setRevAmount('');
    } finally {
      setSavingRev(false);
    }
  };

  const buildRows = (type: ReportType): Record<string, string | number>[] => {
    if (type === 'revenue_expense') {
      const revRows = filteredTxns.map((t) => ({
        EntryType: 'REVENUE',
        RefID: t.receiptNo,
        Date: t.createdAt.slice(0, 10),
        Party_Vendor: t.memberName,
        Category_Item: t.item,
        Base_INR: t.baseAmount,
        GST_INR: t.gstAmount,
        Total_INR: t.amount,
        Mode: t.gateway,
        Status: t.status,
      }));
      const expRows = filteredExpenses.map((ex) => ({
        EntryType: 'EXPENSE',
        RefID: ex.id,
        Date: ex.expenseDate,
        Party_Vendor: ex.vendor || '-',
        Category_Item: `${ex.category}: ${ex.title}`,
        Base_INR: ex.baseAmount,
        GST_INR: ex.gstInputAmount,
        Total_INR: ex.amount,
        Mode: ex.paymentMode,
        Status: 'Paid',
      }));
      return [...revRows, ...expRows].sort((a, b) =>
        String(b.Date).localeCompare(String(a.Date))
      );
    }
    if (type === 'income_tax') {
      return [
        { LineItem: 'Entity Name', Head: state.gymInfo.name, Amount_INR: state.gymInfo.gstin },
        { LineItem: 'Financial Period', Head: dateFilter.toUpperCase(), Amount_INR: todayStr },
        { LineItem: 'Gross Taxable Revenue (Turnover Excl. GST)', Head: 'Income', Amount_INR: totalRevenueBase },
        { LineItem: 'Output GST Collected (18%)', Head: 'GST Liability', Amount_INR: totalOutputGst },
        { LineItem: 'Gross Collections (Incl. GST)', Head: 'Gross Inflow', Amount_INR: totalRevenueGross },
        ...expenseByCategory.map((c) => ({
          LineItem: `Expense: ${c.category}`,
          Head: 'Deductible Business Expense',
          Amount_INR: c.base,
        })),
        { LineItem: 'Total Deductible Expenses (Excl. GST ITC)', Head: 'Total Expenses', Amount_INR: totalCombinedExpenseBase },
        { LineItem: 'Input GST Credit Available', Head: 'GST ITC', Amount_INR: totalInputGst },
        { LineItem: 'Net GST Payable (Output - Input)', Head: 'Net GST', Amount_INR: netGstPayable },
        { LineItem: 'Net Profit / Taxable Earning Before Tax', Head: 'Net Profit (PBT)', Amount_INR: taxableNetProfit },
        { LineItem: `Estimated Income Tax (${entityRegime})`, Head: 'Basic Tax', Amount_INR: taxEstimate.basicTax },
        { LineItem: 'Health & Education Cess (4%)', Head: 'Cess', Amount_INR: taxEstimate.cess },
        { LineItem: 'Total Indicative Income Tax Liability', Head: 'Tax + Cess', Amount_INR: taxEstimate.totalTax },
      ];
    }
    if (type === 'membership') {
      return state.members.map((m) => ({
        MemberID: m.id,
        Name: m.name,
        Phone: m.phone,
        Plan: m.planName,
        Status: m.status,
        InGymNow: m.checkedIn ? 'Yes' : 'No',
        Coach: m.coachName,
        ExpiryDate: m.expiryDate,
        StreakDays: m.streakDays,
        TotalCheckins: m.totalCheckins,
      }));
    }
    if (type === 'coaching') {
      return coaches.map((c) => ({
        StaffID: c.id,
        CoachName: c.name,
        OnDuty: c.onDuty ? 'Yes' : 'No',
        Shift: c.shift,
        Rating: c.rating,
        SessionsCompleted: c.sessionsCompletedMonth,
        BaseSalaryINR: c.baseSalary,
        CommissionINR: c.commission,
        NetEstimateINR: c.baseSalary + c.commission - c.deductions,
      }));
    }
    return state.maintenanceIssues.map((i) => ({
      TicketID: i.id,
      Zone: i.zone,
      Equipment: i.equipment,
      Severity: i.severity,
      Status: i.status,
      ReportedBy: i.reportedBy,
      EstRepairINR: i.estimatedCost,
      CreatedAt: i.createdAt.slice(0, 10),
    }));
  };

  const exportCaIncomeTaxWorkbook = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(buildRows('income_tax')),
      'CA_PnL_Tax_Computation'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        filteredTxns.map((t) => ({
          ReceiptNo: t.receiptNo,
          Date: t.createdAt.slice(0, 10),
          Member_Client: t.memberName,
          Item: t.item,
          Gateway: t.gateway,
          Taxable_Base_INR: t.baseAmount,
          Output_GST_18Pct_INR: t.gstAmount,
          Gross_Total_INR: t.amount,
          Status: t.status,
        }))
      ),
      'Revenue_GST_Register'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        filteredExpenses.map((ex) => ({
          ExpenseID: ex.id,
          ExpenseDate: ex.expenseDate,
          IncomeTaxHead_Category: ex.category,
          Title: ex.title,
          Vendor: ex.vendor,
          InvoiceRef: ex.invoiceRef,
          BaseAmount_INR: ex.baseAmount,
          Input_GST_INR: ex.gstInputAmount,
          TotalPaid_INR: ex.amount,
          PaymentMode: ex.paymentMode,
          Notes: ex.notes,
        }))
      ),
      'Expense_ITC_Register'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        filteredSalarySlips.map((s) => ({
          SlipID: s.id,
          StaffID: s.staffId,
          StaffName: s.staffName,
          Role: s.role,
          Month: s.month,
          BasePay_INR: s.basePay,
          Bonus_INR: s.bonusOrCommission,
          TDS_Deductions_INR: s.deductions,
          NetPaid_INR: s.netPay,
          Status: s.status,
          PaymentMode: s.paymentMode,
        }))
      ),
      'Payroll_TDS_Register'
    );
    XLSX.writeFile(wb, `mahabali-CA-income-tax-report-${todayStr}.xlsx`);
  };

  const exportSingleExcel = () => {
    if (reportType === 'income_tax') {
      exportCaIncomeTaxWorkbook();
      return;
    }
    if (reportType === 'audit') {
      const wb = XLSX.utils.book_new();
      const sheetRows = auditEntries.map((a) => ({
        EntityType: a.entityType,
        RecordID: a.recordId,
        Summary: a.recordLabel,
        Status: a.isDeleted ? 'Soft-Deleted (Protected)' : 'Active',
        CreatedAt: a.createdAt || '',
        CreatedBy: a.createdBy,
        ModifiedDate: a.modifiedDate || '',
        ModifiedBy: a.modifiedBy || '',
        DeletedDate: a.deletedDate || '',
        DeletedBy: a.deletedBy || '',
      }));
      XLSX.utils.book_append_sheet(
        wb,
        XLSX.utils.json_to_sheet(sheetRows.length ? sheetRows : [{ Message: 'No audit rows' }]),
        'AUDIT_TRAIL'
      );
      XLSX.writeFile(wb, `mahabali-audit-trail-${todayStr}.xlsx`);
      return;
    }
    const rows = buildRows(reportType);
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Message: 'No records' }]);
    XLSX.utils.book_append_sheet(wb, ws, reportType.toUpperCase());
    XLSX.writeFile(wb, `mahabali-${reportType}-${todayStr}.xlsx`);
  };

  const exportFullWorkbookExcel = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(buildRows('income_tax')),
      'CA_PnL_Tax_Summary'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(buildRows('revenue_expense')),
      'Revenue_And_Expenses'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(buildRows('membership')),
      'Members'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        state.staffPunchLogs.map((p) => ({
          PunchID: p.id,
          Staff: p.staffName,
          Role: p.role,
          Action: p.action,
          Date: p.date,
          Time: p.time,
          Location: p.locationLabel,
          Lat: p.latitude,
          Lng: p.longitude,
        }))
      ),
      'Staff_GPS_Punches'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(buildRows('housekeeping')),
      'Maintenance'
    );
    XLSX.writeFile(wb, `mahabali-complete-gym-report-${todayStr}.xlsx`);
  };

  const tabs: {
    id: ReportType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'revenue_expense', label: 'Revenue, Expenses & Earnings', icon: IndianRupee },
    { id: 'income_tax', label: 'CA Income Tax Report', icon: Landmark },
    { id: 'audit', label: 'Audit Vault & Data Protection', icon: ShieldCheck },
    { id: 'membership', label: 'Members & Expiry', icon: Users },
    { id: 'coaching', label: 'Coaches & Payroll', icon: BarChart3 },
    { id: 'housekeeping', label: 'Housekeeping & Repairs', icon: Wrench },
  ];

  const rows = buildRows(reportType);

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="no-print flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
            Finance, Expense &amp; CA Income Tax Report Center
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Manage gym Revenue &amp; Expenses, inspect Total Earnings, and generate CA-ready ITR &amp; GST workbooks.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={dateFilter}
            onChange={(e) =>
              setDateFilter(e.target.value as 'fy26_27' | 'today' | '30d' | 'all')
            }
            className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="all">All Time</option>
            <option value="fy26_27">FY 2026-27 (Apr–Mar)</option>
            <option value="30d">Last 30 Days</option>
            <option value="today">Today Only</option>
          </select>
          <button
            onClick={exportSingleExcel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Active Tab (.xlsx)
          </button>
          <button
            onClick={exportFullWorkbookExcel}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Full Gym Workbook (.xlsx)
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="no-print grid grid-cols-2 gap-2.5 sm:grid-cols-6">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = reportType === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setReportType(t.id)}
              className={`flex items-center gap-2 rounded-xl border p-3 text-left transition ${
                active
                  ? 'border-amber-500 bg-amber-50 text-zinc-900 dark:bg-amber-500/15 dark:text-white'
                  : 'border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-amber-500' : 'text-zinc-400'}`} />
              <span className="text-xs font-bold">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Live Financial Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase text-zinc-500">Gross Revenue</p>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-1 font-mono text-xl font-black text-emerald-600 dark:text-emerald-400">
            ₹{totalRevenueGross.toLocaleString('en-IN')}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-500">
            Base ₹{totalRevenueBase.toLocaleString('en-IN')} + Output GST ₹{totalOutputGst.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase text-zinc-500">Total Expenses</p>
            <TrendingDown className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-1 font-mono text-xl font-black text-rose-600 dark:text-rose-400">
            ₹{totalCombinedExpenseGross.toLocaleString('en-IN')}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-500">
            Ops ₹{operatingExpensesTotal.toLocaleString('en-IN')} + Payroll ₹
            {(includePayrollInTax ? totalPayrollOutflow : 0).toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-50/70 p-4 dark:bg-amber-500/10">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase text-amber-800 dark:text-amber-300">
              Total Net Earnings
            </p>
            <IndianRupee className="h-4 w-4 text-amber-500" />
          </div>
          <p
            className={`mt-1 font-mono text-xl font-black ${
              totalNetEarning >= 0
                ? 'text-zinc-900 dark:text-white'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {totalNetEarning < 0 ? '-' : ''}₹{Math.abs(totalNetEarning).toLocaleString('en-IN')}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-600 dark:text-zinc-400">
            Pre-Tax Profit (Ex-GST): ₹{taxableNetProfit.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase text-zinc-500">Net GST Position</p>
            <Calculator className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-1 font-mono text-xl font-black text-indigo-600 dark:text-indigo-400">
            ₹{netGstPayable.toLocaleString('en-IN')}
          </p>
          <p className="mt-0.5 text-[10px] text-zinc-500">
            Input ITC Available: ₹{totalInputGst.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* TAB 1: REVENUE, EXPENSES & EARNINGS MANAGEMENT */}
      {reportType === 'revenue_expense' && (
        <div className="space-y-6">
          <div className="no-print grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Add Business Expense Form */}
            <form
              onSubmit={handleAddExpenseSubmit}
              className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5 dark:border-zinc-800">
                <h4 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                  <Plus className="h-4 w-4 text-rose-500" />
                  Add Business Expense (Saved to SQL Server)
                </h4>
                <span className="text-[11px] text-zinc-500">Deductible for CA / ITR</span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500">Date</label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-zinc-500">
                    Expense Category (Tax Head)
                  </label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Expense Title * (e.g., Treadmill Belt)"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Vendor / Payee"
                  value={expVendor}
                  onChange={(e) => setExpVendor(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500">
                    Base Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="5000"
                    value={expBase}
                    onChange={(e) => setExpBase(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase text-zinc-500">
                      Input GST (₹)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const base = Number(expBase) || 0;
                        setExpGstInput(String(Math.round(base * 0.18)));
                      }}
                      className="text-[10px] font-bold text-amber-600 hover:underline dark:text-amber-400"
                    >
                      +18%
                    </button>
                  </div>
                  <input
                    type="number"
                    min="0"
                    value={expGstInput}
                    onChange={(e) => setExpGstInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500">
                    Invoice #
                  </label>
                  <input
                    type="text"
                    placeholder="INV-001"
                    value={expInvoice}
                    onChange={(e) => setExpInvoice(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500">Mode</label>
                  <select
                    value={expMode}
                    onChange={(e) => setExpMode(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-2 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  placeholder="Optional remarks for CA / Audit..."
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={savingExp}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-500 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {savingExp ? 'Saving...' : 'Save Expense'}
                </button>
              </div>
            </form>

            {/* Record Direct / Misc Revenue Form */}
            <form
              onSubmit={handleRecordRevenueSubmit}
              className="space-y-3 rounded-2xl border border-emerald-500/30 bg-emerald-50/40 p-5 lg:col-span-5 dark:bg-emerald-500/5"
            >
              <div className="border-b border-emerald-500/20 pb-2.5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                  <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  Record Misc / Counter Revenue
                </h4>
                <p className="text-[11px] text-zinc-500">
                  Add PT add-ons, locker rental, protein bar, or corporate tie-ups (auto-splits 18% GST).
                </p>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500">
                  Revenue Item / Service *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 10x PT Add-On / Supplement Pack"
                  value={revItem}
                  onChange={(e) => setRevItem(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-zinc-500">
                  Client / Member Name
                </label>
                <input
                  type="text"
                  placeholder="Walk-in / Client Name"
                  value={revCustomer}
                  onChange={(e) => setRevCustomer(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500">
                    Total Received (₹ incl. GST) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="2500"
                    value={revAmount}
                    onChange={(e) => setRevAmount(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-zinc-500">
                    Payment Gateway
                  </label>
                  <select
                    value={revGateway}
                    onChange={(e) => setRevGateway(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  >
                    {state.gateways.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingRev}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" />
                {savingRev ? 'Recording...' : 'Record Revenue & Issue GST Slip'}
              </button>
            </form>
          </div>

          {/* Combined Revenue & Expense Ledger */}
          <div className="print-only-area space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-base font-bold text-zinc-900 dark:text-white">
                Revenue &amp; Expense Ledger
              </h4>
              <div className="no-print flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs dark:border-zinc-800 dark:bg-zinc-900">
                {(
                  [
                    { id: 'all', label: `All (${filteredTxns.length + filteredExpenses.length})` },
                    { id: 'revenue', label: `Revenue (${filteredTxns.length})` },
                    { id: 'expense', label: `Expenses (${filteredExpenses.length})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLedgerFilter(f.id)}
                    className={`rounded-md px-3 py-1 font-bold transition ${
                      ledgerFilter === f.id
                        ? 'bg-amber-500 text-zinc-950'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {ledgerFilter !== 'expense' && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Revenue Transactions ({filteredTxns.length})
                </p>
                <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                        <th className="px-3 py-2.5">Receipt #</th>
                        <th className="px-3 py-2.5">Date</th>
                        <th className="px-3 py-2.5">Member / Client</th>
                        <th className="px-3 py-2.5">Item</th>
                        <th className="px-3 py-2.5 text-right">Base (₹)</th>
                        <th className="px-3 py-2.5 text-right">GST 18%</th>
                        <th className="px-3 py-2.5 text-right">Total (₹)</th>
                        <th className="px-3 py-2.5">Status</th>
                        <th className="no-print px-3 py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                      {filteredTxns.map((t) => {
                        const memberObj = state.members.find((m) => m.id === t.memberId);
                        return (
                          <tr key={t.id}>
                            <td className="px-3 py-2.5 font-mono font-bold text-amber-600 dark:text-amber-300">
                              {t.receiptNo}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-zinc-500">
                              {t.createdAt.slice(0, 10)}
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-zinc-900 dark:text-white">
                              {t.memberName}
                            </td>
                            <td className="px-3 py-2.5 text-zinc-600 dark:text-zinc-300">
                              {t.item}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono">
                              ₹{t.baseAmount.toLocaleString('en-IN')}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono text-zinc-500">
                              ₹{t.gstAmount.toLocaleString('en-IN')}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                              ₹{t.amount.toLocaleString('en-IN')}
                            </td>
                            <td className="px-3 py-2.5">
                              <select
                                value={t.status}
                                onChange={(e) =>
                                  onUpdateTransactionStatus(
                                    t.id,
                                    e.target.value as 'Captured' | 'Pending' | 'Refunded'
                                  )
                                }
                                className="rounded border border-zinc-300 bg-zinc-50 px-2 py-1 text-[11px] font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                              >
                                <option value="Captured">Captured</option>
                                <option value="Pending">Pending</option>
                                <option value="Refunded">Refunded</option>
                              </select>
                            </td>
                            <td className="no-print px-3 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenSlip({
                                    type: 'payment',
                                    transaction: t,
                                    member: memberObj,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded border border-zinc-300 px-2 py-1 text-[11px] font-semibold text-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
                              >
                                <Receipt className="h-3 w-3" />
                                Slip
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {ledgerFilter !== 'revenue' && (
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Business Expenses ({filteredExpenses.length})
                </p>
                <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                        <th className="px-3 py-2.5">Expense #</th>
                        <th className="px-3 py-2.5">Date</th>
                        <th className="px-3 py-2.5">Category</th>
                        <th className="px-3 py-2.5">Title &amp; Vendor</th>
                        <th className="px-3 py-2.5 text-right">Base (₹)</th>
                        <th className="px-3 py-2.5 text-right">Input GST</th>
                        <th className="px-3 py-2.5 text-right">Total Paid</th>
                        <th className="no-print px-3 py-2.5 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                      {filteredExpenses.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-6 text-center text-zinc-500">
                            No expenses recorded for this period.
                          </td>
                        </tr>
                      ) : (
                        filteredExpenses.map((ex) => (
                          <tr key={ex.id}>
                            <td className="px-3 py-2.5 font-mono font-bold text-rose-600 dark:text-rose-300">
                              {ex.id}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-zinc-500">
                              {ex.expenseDate}
                            </td>
                            <td className="px-3 py-2.5 font-medium text-zinc-700 dark:text-zinc-300">
                              {ex.category}
                            </td>
                            <td className="px-3 py-2.5">
                              <p className="font-semibold text-zinc-900 dark:text-white">
                                {ex.title}
                              </p>
                              <p className="text-[11px] text-zinc-500">
                                {[
                                  ex.vendor,
                                  ex.invoiceRef,
                                  ex.paymentMode,
                                  ex.createdBy ? `By ${ex.createdBy}` : '',
                                ]
                                  .filter(Boolean)
                                  .join(' • ')}
                              </p>
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono">
                              ₹{ex.baseAmount.toLocaleString('en-IN')}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono text-zinc-500">
                              ₹{ex.gstInputAmount.toLocaleString('en-IN')}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono font-bold text-rose-600 dark:text-rose-400">
                              ₹{ex.amount.toLocaleString('en-IN')}
                            </td>
                            <td className="no-print px-3 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => onDeleteExpense(ex.id)}
                                className="inline-flex items-center gap-1 rounded border border-rose-500/30 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CA INCOME TAX & AUDIT REPORT */}
      {reportType === 'income_tax' && (
        <div className="space-y-5">
          <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-500/30 bg-indigo-50/60 p-4 dark:bg-indigo-500/10">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Entity Tax Regime (For CA Computation)
                </label>
                <select
                  value={entityRegime}
                  onChange={(e) => setEntityRegime(e.target.value as EntityRegime)}
                  className="mt-1 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                >
                  <option value="proprietorship_new">
                    Proprietorship / Individual (New Regime Sec 115BAC)
                  </option>
                  <option value="llp_firm">Partnership Firm / LLP (30% + 4% Cess)</option>
                  <option value="company_115baa">
                    Domestic Company (Sec 115BAA — 22% + 4% Cess)
                  </option>
                </select>
              </div>
              <label className="mt-3 flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                <input
                  type="checkbox"
                  checked={includePayrollInTax}
                  onChange={(e) => setIncludePayrollInTax(e.target.checked)}
                  className="accent-amber-500"
                />
                Include Issued Staff Salary Slips (₹{totalPayrollOutflow.toLocaleString('en-IN')}) in P&amp;L Expenses
              </label>
            </div>

            <button
              type="button"
              onClick={exportCaIncomeTaxWorkbook}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-500"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export CA 4-Sheet ITR Workbook (.xlsx)
            </button>
          </div>

          <div className="print-only-area space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex flex-col justify-between gap-3 border-b-2 border-zinc-900 pb-4 dark:border-zinc-700 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  Chartered Accountant (CA) Income Tax &amp; P&amp;L Statement
                </p>
                <h3 className="text-xl font-black text-zinc-950 dark:text-white">
                  {state.gymInfo.name} — Computation of Business Income
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  GSTIN: <span className="font-mono font-bold">{state.gymInfo.gstin}</span> •{' '}
                  {state.gymInfo.address}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs font-bold text-zinc-900 dark:text-white">
                  FY 2026-27 / AY 2027-28
                </p>
                <p className="text-[11px] text-zinc-500">Filter: {dateFilter.toUpperCase()}</p>
                <p className="font-mono text-[11px] text-zinc-500">Generated: {todayStr}</p>
              </div>
            </div>

            {/* Part A & Part B Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                <h4 className="border-b border-zinc-200 pb-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:border-zinc-800 dark:text-emerald-400">
                  Part A — Gross Receipts &amp; Output GST Summary
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Captured Receipts Count
                    </span>
                    <span className="font-mono font-bold">{capturedTxns.length} invoices</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Taxable Turnover (Excl. 18% GST)
                    </span>
                    <span className="font-mono font-bold text-zinc-900 dark:text-white">
                      ₹{totalRevenueBase.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-600 dark:text-zinc-400">
                      Output GST Collected (18%)
                    </span>
                    <span className="font-mono font-bold text-zinc-900 dark:text-white">
                      ₹{totalOutputGst.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200 pt-2 font-bold dark:border-zinc-800">
                    <span>Gross Collections (Incl. GST)</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">
                      ₹{totalRevenueGross.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                <h4 className="border-b border-zinc-200 pb-2 text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:border-zinc-800 dark:text-rose-400">
                  Part B — Deductible Expenses by Income Tax Head
                </h4>
                <div className="space-y-2 text-xs">
                  {expenseByCategory.length === 0 ? (
                    <p className="text-zinc-500">No deductible expenses in this period.</p>
                  ) : (
                    expenseByCategory.map((c) => (
                      <div key={c.category} className="flex justify-between gap-2">
                        <span className="text-zinc-600 dark:text-zinc-400">
                          {c.category} ({c.count})
                        </span>
                        <span className="font-mono font-semibold text-zinc-900 dark:text-white">
                          ₹{c.base.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))
                  )}
                  <div className="flex justify-between border-t border-zinc-200 pt-2 font-bold dark:border-zinc-800">
                    <span>Total Allowable Expenses (Excl. Input GST)</span>
                    <span className="font-mono text-rose-600 dark:text-rose-400">
                      ₹{totalCombinedExpenseBase.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Part C — Net Taxable Profit & Tax Liability */}
            <div className="rounded-xl border border-indigo-500/30 bg-zinc-50 p-5 dark:bg-zinc-900">
              <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Part C — Net Taxable Business Profit &amp; Indicative Income Tax
              </h4>
              <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-zinc-500">Net Profit Before Tax (PBT)</p>
                  <p className="mt-1 font-mono text-lg font-black text-zinc-950 dark:text-white">
                    ₹{taxableNetProfit.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Indicative Basic Income Tax</p>
                  <p className="mt-1 font-mono text-lg font-black text-zinc-950 dark:text-white">
                    ₹{taxEstimate.basicTax.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Health &amp; Edu Cess (4%)</p>
                  <p className="mt-1 font-mono text-lg font-black text-zinc-950 dark:text-white">
                    ₹{taxEstimate.cess.toLocaleString('en-IN')}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-500">Total Estimated Income Tax</p>
                  <p className="mt-1 font-mono text-lg font-black text-indigo-600 dark:text-indigo-400">
                    ₹{taxEstimate.totalTax.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 text-[11px] text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                <span>
                  GST Reconciliation: Output ₹{totalOutputGst.toLocaleString('en-IN')} − Input ITC ₹
                  {totalInputGst.toLocaleString('en-IN')} ={' '}
                  <strong className="font-mono text-zinc-900 dark:text-white">
                    Net GST Payable ₹{netGstPayable.toLocaleString('en-IN')}
                  </strong>
                </span>
                <span>
                  * Indicative computation; CA should adjust Sec 32 depreciation &amp; TDS (194J/194C/194I) before filing ITR.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2B: AUDIT TRAIL & SOFT-DELETE PROTECTION VAULT */}
      {reportType === 'audit' && (
        <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-3 dark:border-zinc-800">
            <div>
              <h4 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Audit Trail &amp; Soft-Delete Protection Vault
              </h4>
              <p className="text-xs text-zinc-500">
                All deletions are soft-deleted (`IsDeleted = 1`) with `CreatedAt`, `CreatedBy`, `ModifiedBy`, `ModifiedDate`, and `DeletedBy` preserved in SQL Server.
              </p>
            </div>
            <div className="no-print flex items-center gap-2">
              <div className="flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs dark:border-zinc-800 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setAuditFilter('all')}
                  className={`rounded-md px-3 py-1 font-bold transition ${
                    auditFilter === 'all'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  All ({auditEntries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setAuditFilter('deleted')}
                  className={`rounded-md px-3 py-1 font-bold transition ${
                    auditFilter === 'deleted'
                      ? 'bg-rose-500 text-white'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Deleted Archive ({auditEntries.filter((a) => a.isDeleted).length})
                </button>
              </div>
              <button
                type="button"
                onClick={() => void loadAudit()}
                disabled={auditLoading}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:border-amber-500 dark:border-zinc-700 dark:text-zinc-200"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${auditLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                  <th className="px-3 py-2.5">Entity</th>
                  <th className="px-3 py-2.5">ID</th>
                  <th className="px-3 py-2.5">Record Summary</th>
                  <th className="px-3 py-2.5">State</th>
                  <th className="px-3 py-2.5">Created</th>
                  <th className="px-3 py-2.5">Modified</th>
                  <th className="px-3 py-2.5">Deleted</th>
                  <th className="no-print px-3 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {(auditFilter === 'deleted'
                  ? auditEntries.filter((a) => a.isDeleted)
                  : auditEntries
                ).map((a) => (
                  <tr key={`${a.entityType}-${a.recordId}`}>
                    <td className="px-3 py-2.5 font-bold text-zinc-700 dark:text-zinc-300">
                      {a.entityType}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-amber-600 dark:text-amber-300">
                      {a.recordId}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-zinc-900 dark:text-white">
                      {a.recordLabel}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          a.isDeleted
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {a.isDeleted ? 'Soft-Deleted' : 'Active'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-zinc-500">
                      <p className="font-semibold text-zinc-700 dark:text-zinc-300">{a.createdBy}</p>
                      <p className="font-mono">{a.createdAt ? a.createdAt.slice(0, 16).replace('T', ' ') : '—'}</p>
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-zinc-500">
                      {a.modifiedBy ? (
                        <>
                          <p className="font-semibold text-zinc-700 dark:text-zinc-300">{a.modifiedBy}</p>
                          <p className="font-mono">{a.modifiedDate ? a.modifiedDate.slice(0, 16).replace('T', ' ') : ''}</p>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-rose-600 dark:text-rose-400">
                      {a.deletedBy ? (
                        <>
                          <p className="font-semibold">{a.deletedBy}</p>
                          <p className="font-mono">{a.deletedDate ? a.deletedDate.slice(0, 16).replace('T', ' ') : ''}</p>
                        </>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="no-print px-3 py-2.5 text-right">
                      {a.isDeleted &&
                      (a.entityType === 'Expense' || a.entityType === 'Plan') &&
                      onRestoreRecord ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await onRestoreRecord(a.entityType, a.recordId);
                            await loadAudit();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Restore
                        </button>
                      ) : (
                        <span className="text-[11px] text-zinc-400">Protected</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TABS 3-5: EXISTING TABULAR REPORTS */}
      {reportType !== 'revenue_expense' && reportType !== 'income_tax' && reportType !== 'audit' && (
        <div className="print-only-area space-y-5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          {reportType === 'membership' && expiringOrOverdue.length > 0 && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <span>
                Renewal Follow-Up:{' '}
                {expiringOrOverdue.map((m) => `${m.name} (${m.status})`).join(', ')}
              </span>
            </div>
          )}

          {reportType === 'housekeeping' && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/60">
              Current Sanitization Hygiene Score:{' '}
              <span className="font-mono font-extrabold text-sky-600 dark:text-sky-400">
                {hygieneScore}%
              </span>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/90">
                  {rows[0] &&
                    Object.keys(rows[0]).map((key) => (
                      <th key={key} className="px-3.5 py-3 font-semibold">
                        {key}
                      </th>
                    ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-zinc-500">
                      No records for this date range.
                    </td>
                  </tr>
                ) : (
                  rows.map((row, idx) => (
                    <motion.tr
                      key={idx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                    >
                      {Object.values(row).map((val, cIdx) => (
                        <td key={cIdx} className="px-3.5 py-2.5 text-zinc-800 dark:text-zinc-200">
                          {String(val)}
                        </td>
                      ))}
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
