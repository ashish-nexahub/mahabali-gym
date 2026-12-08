import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  CheckCircle2,
  Circle,
  CreditCard,
  Dumbbell,
  FileCheck2,
  Flame,
  History,
  Mail,
  Phone,
  QrCode,
  Receipt,
  ShieldCheck,
  Trophy,
  User,
  UserCheck,
  Utensils,
} from 'lucide-react';
import type { GymState, Member, SlipPayload, Transaction } from '../../types';
import { QrMatrix } from '../QrMatrix';

interface MemberPortalProps {
  state: GymState;
  loggedMemberId: string;
  onToggleCheckin: (memberId: string) => Promise<void>;
  onToggleWorkout: (memberId: string, day: string) => Promise<void>;
  onOpenPayment: (memberId: string, planId?: string) => void;
  onOpenOnboarding: (member: Member) => void;
  onOpenSlip: (slip: SlipPayload) => void;
}

type MemberPage = 'details' | 'workouts' | 'history';

export const MemberPortal: React.FC<MemberPortalProps> = ({
  state,
  loggedMemberId,
  onToggleCheckin,
  onToggleWorkout,
  onOpenPayment,
  onOpenOnboarding,
  onOpenSlip,
}) => {
  const [page, setPage] = useState<MemberPage>('details');
  const member: Member =
    state.members.find((m) => m.id === loggedMemberId) || state.members[0];

  if (!member) return null;

  const memberTxns: Transaction[] = state.transactions.filter((t) => t.memberId === member.id);
  const myAttendance = state.attendanceLogs.filter((a) => a.memberId === member.id);
  const completedCount = member.workoutPlan.filter((w) => w.completed).length;

  const pages: {
    id: MemberPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'details', label: 'Boarding Pass & Details', icon: User },
    { id: 'workouts', label: 'Week-1 Guide & Workouts', icon: Dumbbell },
    { id: 'history', label: 'History & Slips', icon: History },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Member Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Member Account • {member.id}
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white">
            Welcome, {member.name}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {member.planName} • Coach: {member.coachName}
          </p>
        </div>

        <button
          onClick={() => onOpenPayment(member.id, member.planId)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-zinc-950 transition hover:bg-amber-400"
        >
          <CreditCard className="h-4 w-4" />
          Renew / Upgrade Plan
        </button>
      </div>

      {/* Onboarding Incomplete Gate — Must complete Personal Details, Physical/BPM, Health & T&C before accessing Member Page */}
      {!member.onboardingComplete ? (
        <div className="rounded-3xl border border-amber-500/40 bg-white p-6 shadow-sm dark:bg-zinc-900/60 sm:p-8">
          <div className="mx-auto max-w-xl space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <FileCheck2 className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
              Complete Admission &amp; Health Declaration
            </h3>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-sm">
              Before accessing your Member Pass and Week-1 Gym Guide, please submit your Emergency
              Contact, Aadhaar Card No, Residential Address, Physical &amp; Resting BPM Test record,
              and accept the Health Declaration &amp; Terms &amp; Conditions.
            </p>
            <button
              onClick={() => onOpenOnboarding(member)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-zinc-950 shadow-md transition hover:bg-amber-400"
            >
              Fill Personal Details &amp; Health Declaration →
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* 3-Page Navigation */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {pages.map((p) => {
              const Icon = p.icon;
              const active = page === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setPage(p.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    active
                      ? 'bg-amber-500 text-zinc-950 shadow-sm'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* PAGE 1: MEMBER PASS + MEMBER DETAILS */}
          {page === 'details' && (
            <div className="space-y-5">
              {/* MEMBER PASS CARD (JOIN, VALIDITY & EXPIRY) */}
              <div className="relative overflow-hidden rounded-3xl border border-amber-500/40 bg-white shadow-xl dark:bg-zinc-950">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 px-6 py-3 text-zinc-950">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    <span className="font-display text-lg tracking-widest">
                      MAHABALI GYM • MEMBER PASS
                    </span>
                  </div>
                  <span className="rounded-full bg-zinc-950 px-3 py-0.5 font-mono text-[11px] font-bold text-amber-400">
                    {member.status.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="space-y-5 p-6 lg:col-span-8">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                          Member Name
                        </p>
                        <h3 className="mt-0.5 text-2xl font-black text-zinc-950 dark:text-white">
                          {member.name}
                        </h3>
                        <p className="font-mono text-xs text-amber-600 dark:text-amber-400">
                          ID: {member.id} • {member.planName}
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                          Assigned Coach
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-zinc-900 dark:text-white">
                          {member.coachName}
                        </p>
                      </div>
                    </div>

                    {/* Join Date / Validity / Expiry Date Bar */}
                    <div className="grid grid-cols-3 items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                          Join Date
                        </p>
                        <p className="mt-1 font-mono text-base font-black text-emerald-600 dark:text-emerald-400 sm:text-xl">
                          {member.joinDate}
                        </p>
                      </div>

                      <div className="flex flex-col items-center justify-center text-amber-500">
                        <div className="flex w-full items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          <span className="flex-1 border-t-2 border-dashed border-amber-500/60" />
                          <Dumbbell className="h-5 w-5 shrink-0" />
                          <span className="flex-1 border-t-2 border-dashed border-amber-500/60" />
                          <span className="h-2 w-2 rounded-full bg-rose-500" />
                        </div>
                        <span className="mt-1 font-mono text-[10px] font-bold uppercase text-zinc-500">
                          VALIDITY
                        </span>
                      </div>

                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                          Expiry Date
                        </p>
                        <p className="mt-1 font-mono text-base font-black text-rose-600 dark:text-rose-400 sm:text-xl">
                          {member.expiryDate}
                        </p>
                      </div>
                    </div>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={() => onToggleCheckin(member.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                      member.checkedIn
                        ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                        : 'border border-amber-500 bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-300'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    {member.checkedIn ? 'Checked In (Tap to Check Out)' : 'QR Check-In to Gym'}
                  </button>
                  <button
                    onClick={() => onOpenSlip({ type: 'gatepass', member })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-bold text-zinc-800 hover:border-amber-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    Print Boarding Pass Slip
                  </button>
                </div>
              </div>

              {/* Perforated Stub Right */}
              <div className="relative flex flex-col items-center justify-center border-t-2 border-dashed border-zinc-300 bg-zinc-50 p-6 dark:border-zinc-700 dark:bg-zinc-900/50 lg:col-span-4 lg:border-l-2 lg:border-t-0">
                <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                  Scan at Arena Gate
                </p>
                <QrMatrix value={member.qrToken} size={124} className="border border-zinc-200 shadow" />
                <p className="mt-2.5 font-mono text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {member.qrToken}
                </p>
                <p className="mt-1 text-[10px] text-zinc-500">
                  Streak: {member.streakDays}d • Visits: {member.totalCheckins}
                </p>
              </div>
            </div>
          </div>

          {/* Personal, Physical & KYC Details */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-7">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Member &amp; Admission Profile
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="flex items-center gap-1.5 text-zinc-500">
                    <Phone className="h-3.5 w-3.5" /> Mobile
                  </p>
                  <p className="mt-1 font-mono font-bold text-zinc-900 dark:text-white">
                    {member.phone}
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="flex items-center gap-1.5 text-zinc-500">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </p>
                  <p className="mt-1 font-bold text-zinc-900 dark:text-white">{member.email}</p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="text-zinc-500">Emergency Contact</p>
                  <p className="mt-1 font-bold text-zinc-900 dark:text-white">
                    {member.emergencyContactName || 'Not provided'}{' '}
                    {member.emergencyContactPhone ? `(${member.emergencyContactPhone})` : ''}
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="text-zinc-500">Aadhaar / Address</p>
                  <p className="mt-1 font-mono text-zinc-900 dark:text-white">
                    {member.aadhaarNo ? `•••• ${member.aadhaarNo.slice(-4)}` : 'Pending'} •{' '}
                    {member.address || 'On file'}
                  </p>
                </div>
              </div>
              {member.healthDeclarationAccepted && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  Health Declaration &amp; T&amp;C Signed by {member.signedName}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                <Flame className="h-5 w-5 text-orange-500" />
                <p className="mt-2 font-mono text-2xl font-black text-zinc-900 dark:text-white">
                  {member.weightKg ? `${member.weightKg} kg` : 'Pending'}
                </p>
                <p className="text-xs text-zinc-500">
                  Weight ({member.heightCm ? `${member.heightCm} cm` : 'Height Pending'})
                </p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                <Activity className="h-5 w-5 text-rose-500" />
                <p className="mt-2 font-mono text-2xl font-black text-zinc-900 dark:text-white">
                  {member.restingBpm ? `${member.restingBpm} bpm` : 'Pending'}
                </p>
                <p className="text-xs text-zinc-500">Resting BPM Test</p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                <Award className="h-5 w-5 text-amber-500" />
                <p className="mt-2 font-mono text-2xl font-black text-zinc-900 dark:text-white">
                  {member.streakDays}d
                </p>
                <p className="text-xs text-zinc-500">Active Streak</p>
              </div>
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
                <Utensils className="h-5 w-5 text-sky-500" />
                <p className="mt-2 font-mono text-2xl font-black text-zinc-900 dark:text-white">
                  {member.dietPlan.calories}
                </p>
                <p className="text-xs text-zinc-500">Daily Kcal Target</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAGE 2: WEEK-1 GUIDE & WORKOUTS */}
      {page === 'workouts' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                {member.coachId === 'UNASSIGNED'
                  ? 'Week-1 Basic Gym Instructions & Starter Guide'
                  : 'Coach-Assigned Workout Plan'}{' '}
                ({completedCount}/{member.workoutPlan.length})
              </h3>
              {member.coachId === 'UNASSIGNED' && (
                <span className="rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                  Coach Assigned After Week 1
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {member.workoutPlan.map((w) => (
                <motion.button
                  key={w.day}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => onToggleWorkout(member.id, w.day)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    w.completed
                      ? 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10'
                      : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/70'
                  }`}
                >
                  {w.completed ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400" />
                  )}
                  <div className="flex-1">
                    <span className="text-xs font-extrabold uppercase text-amber-600 dark:text-amber-400">
                      {w.day} • {w.focus}
                    </span>
                    <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">{w.exercises}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">Diet Macros</h3>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="text-[10px] uppercase text-zinc-500">Protein</p>
                  <p className="font-mono text-lg font-black text-emerald-600 dark:text-emerald-400">
                    {member.dietPlan.proteinG}g
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="text-[10px] uppercase text-zinc-500">Carbs</p>
                  <p className="font-mono text-lg font-black text-amber-600 dark:text-amber-400">
                    {member.dietPlan.carbsG}g
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  <p className="text-[10px] uppercase text-zinc-500">Fats</p>
                  <p className="font-mono text-lg font-black text-sky-600 dark:text-sky-400">
                    {member.dietPlan.fatsG}g
                  </p>
                </div>
              </div>
              <p className="mt-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                {member.dietPlan.notes}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <h3 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-white">
                <Trophy className="h-4 w-4 text-amber-500" />
                Personal Records (PRs)
              </h3>
              <div className="mt-3 space-y-2">
                {member.prs.length === 0 ? (
                  <p className="text-xs text-zinc-500">No PRs recorded yet.</p>
                ) : (
                  member.prs.map((pr, idx) => (
                    <div
                      key={`${pr.lift}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                        {pr.lift}
                      </span>
                      <div>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                          {pr.value}
                        </span>
                        <span className="ml-2 text-[10px] text-zinc-500">{pr.date}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAGE 3: ATTENDANCE HISTORY & PAYMENT SLIPS */}
      {page === 'history' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-5">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              My Check-In History
            </h3>
            <div className="mt-3 space-y-2">
              {myAttendance.length === 0 ? (
                <p className="text-xs text-zinc-500">No gate scans recorded yet.</p>
              ) : (
                myAttendance.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          log.type === 'Check-In'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {log.type}
                      </span>
                      <p className="mt-1 text-[11px] text-zinc-500">{log.zone}</p>
                    </div>
                    <div className="text-right font-mono">
                      <p className="font-bold text-zinc-900 dark:text-white">{log.time}</p>
                      <p className="text-[10px] text-zinc-500">{log.date || 'Today'}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-7">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Payment History &amp; Fee Slips
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-[11px] uppercase text-zinc-500 dark:border-zinc-800">
                    <th className="py-2.5">Receipt #</th>
                    <th className="py-2.5">Plan</th>
                    <th className="py-2.5">Amount</th>
                    <th className="py-2.5 text-right">Slip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {memberTxns.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-zinc-500">
                        No transactions yet.
                      </td>
                    </tr>
                  ) : (
                    memberTxns.map((t) => (
                      <tr key={t.id}>
                        <td className="py-3 font-mono font-semibold text-amber-600 dark:text-amber-300">
                          {t.receiptNo}
                          <div className="text-[10px] text-zinc-500">{t.createdAt.slice(0, 10)}</div>
                        </td>
                        <td className="py-3 text-zinc-800 dark:text-zinc-200">
                          {t.item}
                          <div className="text-[10px] text-zinc-500">{t.gateway}</div>
                        </td>
                        <td className="py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          ₹{t.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => onOpenSlip({ type: 'payment', transaction: t, member })}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-[11px] font-semibold text-zinc-800 hover:border-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                          >
                            <Receipt className="h-3 w-3" />
                            View Slip
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};
