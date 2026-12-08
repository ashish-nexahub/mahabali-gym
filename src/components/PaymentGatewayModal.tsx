import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  CreditCard,
  IndianRupee,
  Landmark,
  Loader2,
  QrCode,
  Receipt,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import type { GatewayConfig, Member, Plan, Transaction } from '../types';
import { QrMatrix } from './QrMatrix';

interface PaymentGatewayModalProps {
  open: boolean;
  plans: Plan[];
  gateways: GatewayConfig[];
  members: Member[];
  initialPlanId?: string;
  initialMemberId?: string;
  onClose: () => void;
  onComplete: (payload: {
    memberId?: string;
    memberName?: string;
    memberPhone?: string;
    planId: string;
    gatewayId: string;
    methodDetail: string;
  }) => Promise<{ transaction: Transaction; member: Member | null }>;
  onOpenReceipt: (
    transaction: Transaction,
    member?: Member | null,
    onboardingMemberId?: string
  ) => void;
  onAfterSuccess?: (memberId: string) => void;
}

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  open,
  plans,
  gateways,
  members,
  initialPlanId,
  initialMemberId,
  onClose,
  onComplete,
  onOpenReceipt,
  onAfterSuccess,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlanId || plans[1]?.id || plans[0]?.id);
  const [selectedGatewayId, setSelectedGatewayId] = useState(
    gateways.find((g) => g.enabled)?.id || 'razorpay'
  );
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('+91 ');
  const [upiId, setUpiId] = useState('athlete@okicici');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8841');
  const [bankName, setBankName] = useState('HDFC NetBanking');
  const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
  const [completedTxn, setCompletedTxn] = useState<Transaction | null>(null);
  const [completedMember, setCompletedMember] = useState<Member | null>(null);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (open) {
      setStep('form');
      setError('');
      setCompletedTxn(null);
      setCompletedMember(null);
      if (initialPlanId) setSelectedPlanId(initialPlanId);
    }
  }, [open, initialPlanId, initialMemberId]);

  if (!open) return null;

  const targetMember = initialMemberId
    ? members.find((m) => m.id === initialMemberId) || null
    : null;
  const plan = plans.find((p) => p.id === selectedPlanId) || plans[0];
  const enabledGateways = gateways.filter((g) => g.enabled);
  const activeGateway =
    enabledGateways.find((g) => g.id === selectedGatewayId) || enabledGateways[0] || gateways[0];

  const getMethodDetail = () => {
    if (activeGateway.id === 'razorpay') return upiId || activeGateway.vpa;
    if (activeGateway.id === 'stripe') return `Card ${cardNumber.slice(-4) || '8841'}`;
    if (activeGateway.id === 'netbanking') return bankName;
    return 'Front Desk Cash / POS';
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!targetMember && (!guestName.trim() || !guestPhone.trim())) {
      setError('Please enter your full name and mobile number.');
      return;
    }

    setStep('processing');
    try {
      await new Promise((r) => setTimeout(r, 900));
      const res = await onComplete({
        memberId: targetMember?.id,
        memberName: targetMember ? undefined : guestName.trim(),
        memberPhone: targetMember ? undefined : guestPhone.trim(),
        planId: plan.id,
        gatewayId: activeGateway.id,
        methodDetail: getMethodDetail(),
      });
      setCompletedTxn(res.transaction);
      setCompletedMember(res.member || targetMember);
      setStep('success');
    } catch (err) {
      setStep('form');
      setError(err instanceof Error ? err.message : 'Payment failed');
    }
  };

  const paidMemberId = completedMember?.id || targetMember?.id || completedTxn?.memberId;
  const needsOnboarding =
    (completedMember && completedMember.onboardingComplete === false) ||
    (targetMember && targetMember.onboardingComplete === false);

  const handleFinishSuccess = () => {
    onClose();
    if (onAfterSuccess && paidMemberId && paidMemberId !== 'WALK-IN') {
      onAfterSuccess(paidMemberId);
    }
  };

  const handleModalDismiss = () => {
    if (step === 'success') {
      handleFinishSuccess();
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
        onClick={handleModalDismiss}
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ type: 'spring', damping: 24, stiffness: 280 }}
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 sm:p-7"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  Mahabali Secure Payment
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Instant Membership Activation &amp; GST Receipt
                </p>
              </div>
            </div>
            <button
              onClick={handleModalDismiss}
              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {step === 'form' && (
            <form onSubmit={handlePay} className="mt-5 space-y-5">
              {/* Target Member Summary OR Guest Details */}
              {targetMember ? (
                <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-50 px-4 py-3 text-xs dark:bg-amber-500/10">
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {targetMember.name}
                    </span>
                    <span className="ml-2 font-mono text-amber-700 dark:text-amber-300">
                      ({targetMember.id})
                    </span>
                  </div>
                  <span className="font-semibold text-zinc-600 dark:text-zinc-300">
                    {targetMember.onboardingComplete === false ? 'New Admission' : 'Renewal'}
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  />
                  <input
                    type="tel"
                    placeholder="Mobile Number *"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  />
                </div>
              )}

              {/* Plan Selection */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  1. Select Package
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {plans.map((p) => {
                    const active = p.id === plan.id;
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => setSelectedPlanId(p.id)}
                        className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                          active
                            ? 'border-amber-500 bg-amber-50 text-zinc-900 dark:bg-amber-500/15 dark:text-white'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold">{p.name}</p>
                          <p className="text-[11px] text-zinc-500">{p.durationDays} days validity</p>
                        </div>
                        <span className="font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">
                          ₹{p.price.toLocaleString('en-IN')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Gateway Selector */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  2. Choose Payment Method
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {enabledGateways.map((gw) => {
                    const active = gw.id === activeGateway.id;
                    const Icon =
                      gw.id === 'razorpay'
                        ? Smartphone
                        : gw.id === 'stripe'
                          ? CreditCard
                          : gw.id === 'netbanking'
                            ? Landmark
                            : Wallet;
                    return (
                      <button
                        key={gw.id}
                        type="button"
                        onClick={() => setSelectedGatewayId(gw.id)}
                        className={`flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition ${
                          active
                            ? 'border-amber-500 bg-amber-50 text-zinc-900 dark:bg-amber-500/15 dark:text-white'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-400'
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${active ? 'text-amber-500' : 'text-zinc-400'}`} />
                        <span className="text-xs font-bold leading-tight">{gw.name}</span>
                        <span className="text-[10px] text-zinc-500">{gw.mode}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Gateway Specific Input */}
                <div className="mt-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                  {activeGateway.id === 'razorpay' && (
                    <div className="flex flex-col items-center gap-4 sm:flex-row">
                      <QrMatrix
                        value={`upi://pay?pa=${activeGateway.vpa}&pn=MahabaliGym&am=${plan.price}`}
                        size={96}
                        className="border border-zinc-200"
                      />
                      <div className="w-full space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                          <QrCode className="h-4 w-4" />
                          <span>Scan UPI QR or Enter UPI ID (GPay / PhonePe / Paytm)</span>
                        </div>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@okaxis"
                          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                        <p className="text-[11px] text-zinc-500">
                          Merchant VPA:{' '}
                          <span className="font-mono text-zinc-800 dark:text-zinc-200">
                            {activeGateway.vpa}
                          </span>
                        </p>
                      </div>
                    </div>
                  )}

                  {activeGateway.id === 'stripe' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-zinc-500">
                        <span>Card Number (Visa / Mastercard / RuPay)</span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400">
                          3D Secure Ready
                        </span>
                      </div>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          defaultValue="09/29"
                          placeholder="MM/YY"
                          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                        <input
                          type="password"
                          defaultValue="842"
                          placeholder="CVV"
                          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                        />
                      </div>
                    </div>
                  )}

                  {activeGateway.id === 'netbanking' && (
                    <div className="space-y-2">
                      <label className="text-xs text-zinc-500">Select Bank Portal</label>
                      <select
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                      >
                        <option>HDFC NetBanking</option>
                        <option>ICICI Corporate NetBanking</option>
                        <option>State Bank of India (SBI)</option>
                        <option>Axis Bank Retail</option>
                      </select>
                    </div>
                  )}

                  {activeGateway.id === 'cash' && (
                    <div className="text-xs text-zinc-600 dark:text-zinc-300">
                      Collect cash or swipe at Front Desk POS Terminal ({activeGateway.merchantId}).
                      Instant GST receipt slip will be issued immediately.
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300">
                  {error}
                </div>
              )}

              <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800 sm:flex-row">
                <div>
                  <p className="text-xs text-zinc-500">Payable Amount (incl. 18% GST)</p>
                  <p className="flex items-center font-mono text-2xl font-black text-amber-600 dark:text-amber-400">
                    <IndianRupee className="h-5 w-5" />
                    {plan.price.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 sm:w-auto"
                >
                  Pay ₹{plan.price.toLocaleString('en-IN')} &amp; Continue
                </button>
              </div>
            </form>
          )}

          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="relative flex h-20 w-20 items-center justify-center">
                <span className="animate-pulse-ring absolute inset-0 rounded-full border-2 border-amber-500" />
                <Loader2 className="h-10 w-10 animate-spin text-amber-500" />
              </div>
              <h4 className="mt-5 text-lg font-bold text-zinc-900 dark:text-white">
                Verifying with {activeGateway.name}...
              </h4>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Updating membership validity &amp; generating GST slip
              </p>
            </div>
          )}

          {step === 'success' && completedTxn && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center py-8 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h4 className="mt-4 text-xl font-extrabold text-zinc-900 dark:text-white">
                Payment Captured Successfully!
              </h4>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Receipt <span className="font-mono text-amber-600 dark:text-amber-400">{completedTxn.receiptNo}</span> •{' '}
                {completedTxn.memberName}
              </p>
              <div className="mt-5 w-full max-w-sm rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left text-xs dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="flex justify-between py-1">
                  <span className="text-zinc-500">Package</span>
                  <span className="font-semibold text-zinc-900 dark:text-white">{completedTxn.item}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-500">Gateway</span>
                  <span className="font-semibold text-zinc-900 dark:text-white">{completedTxn.gateway}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-zinc-500">Total Paid</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{completedTxn.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {needsOnboarding && onAfterSuccess && paidMemberId && (
                  <button
                    onClick={handleFinishSuccess}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-extrabold text-zinc-950 transition hover:bg-emerald-400"
                  >
                    Fill Personal Details &amp; Health Declaration →
                  </button>
                )}
                <button
                  onClick={() => {
                    onClose();
                    onOpenReceipt(
                      completedTxn,
                      completedMember,
                      paidMemberId && paidMemberId !== 'WALK-IN' ? paidMemberId : undefined
                    );
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400"
                >
                  <Receipt className="h-4 w-4" />
                  View Receipt Slip
                </button>
                <button
                  onClick={handleFinishSuccess}
                  className="rounded-xl border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  {needsOnboarding ? 'Continue to Form' : 'Done'}
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
