import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Printer, ShieldCheck, X, Award } from 'lucide-react';
import type { GymInfo, SlipPayload } from '../types';
import { QrMatrix } from './QrMatrix';

interface SlipModalProps {
  slip: SlipPayload | null;
  gymInfo: GymInfo;
  onClose: () => void;
}

export const SlipModal: React.FC<SlipModalProps> = ({ slip, gymInfo, onClose }) => {
  const slipRef = useRef<HTMLDivElement>(null);

  if (!slip) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    if (!slipRef.current) return;
    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Mahabali Gym Official Slip</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; background: #f8fafc; color: #0f172a; }
    .card { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 28px; }
    h1 { margin: 0 0 4px; font-size: 24px; letter-spacing: 1px; }
    table { width: 100%; border-collapse: collapse; margin: 18px 0; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    .badge { display: inline-block; padding: 4px 10px; background: #fef3c7; color: #92400e; border-radius: 999px; font-weight: 700; font-size: 12px; }
  </style>
</head>
<body>
  <div class="card">
    ${slipRef.current.innerHTML}
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const filename =
      slip.type === 'payment'
        ? `${slip.transaction.receiptNo}.html`
        : slip.type === 'salary'
          ? `${slip.slip.id}.html`
          : slip.type === 'gatepass'
            ? `${slip.member.id}-gatepass.html`
            : slip.type === 'itsupport'
              ? `${slip.ticket.id}-nexahub.html`
              : `${slip.issue.id}-clearance.html`;
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ type: 'spring', damping: 24, stiffness: 280 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl"
        >
          {/* Action Toolbar */}
          <div className="no-print sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-950/95 px-5 py-3.5 backdrop-blur">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Official Verified Mahabali Slip</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadHtml}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-500/60 hover:text-amber-300"
              >
                <Download className="h-3.5 w-3.5" />
                Download Slip
              </button>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-zinc-950 transition hover:bg-amber-400"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                aria-label="Close slip"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Printable Slip Canvas */}
          <div
            ref={slipRef}
            className="print-only-area m-4 rounded-xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-inner sm:m-6 sm:p-8"
          >
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 border-b-2 border-zinc-900 pb-5 sm:flex-row sm:items-start">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-950 text-amber-400">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-black tracking-wider text-zinc-950">
                      {gymInfo.name}
                    </h2>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-700">
                      {gymInfo.tagline}
                    </p>
                  </div>
                </div>
                <p className="mt-2 max-w-sm text-xs text-zinc-600">{gymInfo.address}</p>
                <p className="text-xs font-medium text-zinc-700">
                  GSTIN: <span className="font-mono">{gymInfo.gstin}</span> • {gymInfo.phone}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                  {slip.type === 'payment' && 'Tax Invoice & Fee Slip'}
                  {slip.type === 'salary' && 'Payroll & Salary Slip'}
                  {slip.type === 'gatepass' && 'Digital Access Pass'}
                  {slip.type === 'maintenance' && 'Equipment & Duty Slip'}
                  {slip.type === 'itsupport' && 'NexaHub IT Ticket Slip'}
                </span>
                <p className="mt-2 font-mono text-xs font-bold text-zinc-900">
                  {slip.type === 'payment' && slip.transaction.receiptNo}
                  {slip.type === 'salary' && slip.slip.id}
                  {slip.type === 'gatepass' && slip.member.qrToken}
                  {slip.type === 'maintenance' && slip.issue.id}
                  {slip.type === 'itsupport' && slip.ticket.id}
                </p>
                <p className="text-[11px] text-zinc-500">
                  Issued: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Payment Receipt Slip Body */}
            {slip.type === 'payment' && (
              <div className="mt-5 space-y-5">
                <div className="grid grid-cols-1 gap-4 rounded-lg bg-zinc-50 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-zinc-500">Billed To</p>
                    <p className="mt-1 text-sm font-bold text-zinc-900">{slip.transaction.memberName}</p>
                    <p className="font-mono text-zinc-600">ID: {slip.transaction.memberId}</p>
                    {slip.member && <p className="text-zinc-600">Valid Until: {slip.member.expiryDate}</p>}
                  </div>
                  <div className="sm:text-right">
                    <p className="font-semibold uppercase tracking-wider text-zinc-500">Gateway Settlement</p>
                    <p className="mt-1 text-sm font-bold text-zinc-900">{slip.transaction.gateway}</p>
                    <p className="font-mono text-zinc-600">{slip.transaction.methodDetail}</p>
                    <p className="font-semibold text-emerald-700">Status: {slip.transaction.status}</p>
                  </div>
                </div>

                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-zinc-300 text-left text-xs uppercase text-zinc-500">
                      <th className="py-2">Description</th>
                      <th className="py-2 text-right">Taxable</th>
                      <th className="py-2 text-right">GST (18%)</th>
                      <th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-zinc-200">
                      <td className="py-3 font-semibold text-zinc-900">{slip.transaction.item}</td>
                      <td className="py-3 text-right font-mono">
                        ₹{slip.transaction.baseAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-right font-mono">
                        ₹{slip.transaction.gstAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 text-right font-mono font-bold">
                        ₹{slip.transaction.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-4 sm:flex-row">
                  <div className="flex items-center gap-3">
                    <QrMatrix value={`${slip.transaction.receiptNo}|${slip.transaction.amount}`} size={84} className="border border-zinc-300" />
                    <div className="text-xs text-zinc-600">
                      <p className="font-bold text-zinc-900">Digitally Signed Receipt</p>
                      <p>Ref: {slip.transaction.id}</p>
                      <p>Scan QR at reception for verification</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase text-zinc-500">Grand Total Paid</p>
                    <p className="font-mono text-2xl font-black text-zinc-950">
                      ₹{slip.transaction.amount.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Salary Payout Slip Body */}
            {slip.type === 'salary' && (
              <div className="mt-5 space-y-5">
                <div className="grid grid-cols-1 gap-4 rounded-lg bg-zinc-50 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-zinc-500">Employee Details</p>
                    <p className="mt-1 text-sm font-bold text-zinc-900">{slip.slip.staffName}</p>
                    <p className="font-mono text-zinc-600">
                      {slip.slip.staffId} • {slip.slip.role.toUpperCase()}
                    </p>
                    {slip.staff && <p className="text-zinc-600">{slip.staff.title}</p>}
                  </div>
                  <div className="sm:text-right">
                    <p className="font-semibold uppercase tracking-wider text-zinc-500">Pay Period</p>
                    <p className="mt-1 text-sm font-bold text-zinc-900">{slip.slip.month}</p>
                    <p className="text-zinc-600">{slip.slip.paymentMode}</p>
                    <p className="font-semibold text-emerald-700">Disbursed ({slip.slip.status})</p>
                  </div>
                </div>

                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-zinc-300 text-left text-xs uppercase text-zinc-500">
                      <th className="py-2">Earnings / Deductions Component</th>
                      <th className="py-2 text-right">Amount (INR)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-zinc-200">
                      <td className="py-2.5">Basic Monthly Retainer</td>
                      <td className="py-2.5 text-right font-mono">
                        ₹{slip.slip.basePay.toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-200">
                      <td className="py-2.5">
                        {slip.slip.role === 'coach'
                          ? 'PT Sessions & Transformation Commission'
                          : 'Hygiene Compliance & Shift Allowance'}
                      </td>
                      <td className="py-2.5 text-right font-mono text-emerald-700">
                        + ₹{slip.slip.bonusOrCommission.toLocaleString('en-IN')}
                      </td>
                    </tr>
                    <tr className="border-b border-zinc-200">
                      <td className="py-2.5">TDS / Welfare Deductions</td>
                      <td className="py-2.5 text-right font-mono text-rose-600">
                        - ₹{slip.slip.deductions.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="flex items-center justify-between rounded-xl bg-zinc-950 p-4 text-white">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-zinc-400">Net Take-Home Payout</p>
                    <p className="text-xs text-amber-400">Authorized by Mahabali Admin Desk</p>
                  </div>
                  <p className="font-mono text-2xl font-black text-amber-400">
                    ₹{slip.slip.netPay.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            )}

            {/* Digital Gate Pass Slip */}
            {slip.type === 'gatepass' && (
              <div className="mt-5 flex flex-col items-center justify-between gap-6 rounded-xl border border-zinc-200 bg-zinc-50 p-5 sm:flex-row">
                <div className="space-y-2 text-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                    Official Arena Gate Pass
                  </p>
                  <h3 className="text-xl font-black text-zinc-950">{slip.member.name}</h3>
                  <p className="font-mono text-xs text-zinc-600">
                    Member ID: {slip.member.id} • Status: {slip.member.status}
                  </p>
                  <p className="text-xs text-zinc-700">
                    Plan: <strong>{slip.member.planName}</strong> (Valid till {slip.member.expiryDate})
                  </p>
                  <p className="text-xs text-zinc-700">Assigned Coach: {slip.member.coachName}</p>
                  <p className="text-xs text-zinc-500">Attendance Streak: {slip.member.streakDays} Days</p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <QrMatrix value={slip.member.qrToken} size={124} className="border border-zinc-300 shadow-sm" />
                  <span className="font-mono text-[11px] font-bold text-zinc-700">{slip.member.qrToken}</span>
                </div>
              </div>
            )}

            {/* Housekeeping / Maintenance Slip */}
            {slip.type === 'maintenance' && (
              <div className="mt-5 space-y-4 text-sm">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-zinc-900">{slip.issue.equipment}</span>
                    <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-xs font-bold text-amber-400">
                      {slip.issue.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600">Zone: {slip.issue.zone}</p>
                  <p className="mt-3 text-zinc-800">{slip.issue.description}</p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg border border-zinc-200 p-3">
                    <p className="text-zinc-500">Reported By</p>
                    <p className="font-bold text-zinc-900">{slip.issue.reportedBy}</p>
                  </div>
                  <div className="rounded-lg border border-zinc-200 p-3">
                    <p className="text-zinc-500">Severity</p>
                    <p className="font-bold text-zinc-900">{slip.issue.severity}</p>
                  </div>
                  <div className="rounded-lg border border-zinc-200 p-3">
                    <p className="text-zinc-500">Est. Repair</p>
                    <p className="font-mono font-bold text-zinc-900">
                      ₹{slip.issue.estimatedCost.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* NexaHub IT Support Ticket Slip */}
            {slip.type === 'itsupport' && (
              <div className="mt-5 space-y-4 text-sm">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-zinc-950">{slip.ticket.title}</span>
                    <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-xs font-bold text-amber-400">
                      {slip.ticket.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600">
                    Category: {slip.ticket.category} • Escalated Vendor: <strong>{slip.ticket.assignedVendor}</strong>
                  </p>
                  <p className="mt-3 whitespace-pre-line text-zinc-800">{slip.ticket.description}</p>
                </div>
                <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                  <div className="rounded-lg border border-zinc-200 p-3">
                    <p className="text-zinc-500">Raised By</p>
                    <p className="font-bold text-zinc-900">{slip.ticket.raisedByName}</p>
                    <p className="font-mono text-zinc-500">{slip.ticket.raisedByRole} • {slip.ticket.raisedById}</p>
                  </div>
                  <div className="rounded-lg border border-zinc-200 p-3">
                    <p className="text-zinc-500">Priority</p>
                    <p className="font-bold text-zinc-900">{slip.ticket.priority}</p>
                  </div>
                  <div className="rounded-lg border border-zinc-200 p-3">
                    <p className="text-zinc-500">Logged At</p>
                    <p className="font-mono font-bold text-zinc-900">{slip.ticket.createdAt}</p>
                  </div>
                </div>
                {slip.ticket.resolutionNote && (
                  <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-950">
                    <span className="font-bold">NexaHub / Admin Resolution Note: </span>
                    {slip.ticket.resolutionNote}
                  </div>
                )}
              </div>
            )}

            <p className="mt-6 border-t border-dashed border-zinc-300 pt-3 text-center text-[11px] text-zinc-500">
              System-generated verified slip from Mahabali Gym Operations OS • No physical signature required.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
