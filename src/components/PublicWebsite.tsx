import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  Dumbbell,
  Flame,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Timer,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AuthSession, GymState } from '../types';
import { api } from '../api';
import { PasswordInput } from './PasswordInput';
import { BajrangBaliShowcase } from './BajrangBaliShowcase';

interface PublicWebsiteProps {
  state: GymState;
  onLoginSuccess: (session: AuthSession) => void;
  onMemberRegistered: () => Promise<void>;
  onJoinPlanPay: (planId: string, memberId?: string) => void;
}

export const PublicWebsite: React.FC<PublicWebsiteProps> = ({
  state,
  onLoginSuccess,
  onMemberRegistered,
  onJoinPlanPay,
}) => {
  const coaches = state.staff.filter((s) => s.role === 'coach');

  // New Member Registration Form State
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('+91 ');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regPlanId, setRegPlanId] = useState(state.plans[1]?.id || 'yoddha-quarterly');
  const [regGoal, setRegGoal] = useState('Strength & Lean Muscle');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState('');
  const [createdInfo, setCreatedInfo] = useState<{
    memberId: string;
    name: string;
    planId: string;
    planName: string;
  } | null>(null);

  // Existing User Login Form State (Member, Coach, Housekeeping, Admin)
  const [loginMode, setLoginMode] = useState<'login' | 'forgot'>('login');
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [forgotContact, setForgotContact] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState('');

  const [careerNotice, setCareerNotice] = useState('');

  const arenas = [
    {
      title: 'Iron & Power Pit',
      tag: 'Calibrated Plates • 6 Racks',
      desc: 'Competition barbells, deadlift platforms, chalk stations & dumbbells up to 60 kg.',
      icon: Dumbbell,
    },
    {
      title: 'Combat & Turf Zone',
      tag: '35m Sled Track • Heavy Bags',
      desc: 'Pro turf lane, competition kettlebells, prowler sleds, SkiErgs & metabolic circuits.',
      icon: Flame,
    },
    {
      title: 'Cardio Telemetry Deck',
      tag: 'Assault Bikes • Curved Treads',
      desc: 'Heart-rate synced treadmills, RowErgs, stair climbers & live zone tracking.',
      icon: Activity,
    },
    {
      title: 'Steam & Recovery',
      tag: 'Sanitized Hourly • Ice Plunge',
      desc: 'Eucalyptus steam rooms, cedar sauna & verified housekeeping hygiene standards.',
      icon: ShieldCheck,
    },
  ];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    if (!regName.trim() || !regPhone.trim() || !regPassword) {
      setRegError('Please enter your Name, Mobile Number, and Password.');
      return;
    }
    if (regPassword.length < 4) {
      setRegError('Password must be at least 4 characters long.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match.');
      return;
    }

    setRegLoading(true);
    try {
      const res = await api.registerMember({
        name: regName.trim(),
        phone: regPhone.trim(),
        email: regEmail.trim() || undefined,
        password: regPassword,
        planId: regPlanId,
        goal: regGoal,
      });
      await onMemberRegistered();
      setCreatedInfo({
        memberId: res.member.id,
        name: res.member.name,
        planId: res.member.planId,
        planName: res.member.planName,
      });
      setLoginId(res.member.id);
      setRegName('');
      setRegPhone('+91 ');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setRegLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSuccess('');
    if (!loginId.trim() || !loginPassword) {
      setLoginError('Enter your User ID and Password.');
      return;
    }
    setLoginLoading(true);
    try {
      const res = await api.login({ userId: loginId.trim(), password: loginPassword });
      setLoginPassword('');
      onLoginSuccess(res.session);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid ID or Password');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginSuccess('');
    if (!loginId.trim() || !forgotContact.trim() || !forgotNewPassword) {
      setLoginError('Enter your User ID, registered Phone/Email, and New Password.');
      return;
    }
    setLoginLoading(true);
    try {
      const res = await api.forgotPassword({
        userId: loginId.trim(),
        phoneOrEmail: forgotContact.trim(),
        newPassword: forgotNewPassword,
      });
      setLoginSuccess(`Password updated for ${res.name} (${res.userId}). Please login now.`);
      setForgotNewPassword('');
      setLoginPassword('');
      setLoginMode('login');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="space-y-16 pb-12">
      {/* HERO: About Mahabali Gym */}
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white px-5 py-12 shadow-sm dark:border-zinc-800 dark:bg-gradient-to-br dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 sm:px-10 sm:py-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-5 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              Mahabali Gym • Sector 18 Arena
            </div>

            <h1 className="font-display text-5xl leading-[0.95] tracking-wide text-zinc-950 dark:text-white sm:text-7xl">
              WELCOME TO <span className="text-amber-500">MAHABALI GYM</span>.
              <br />
              FORGE UNBREAKABLE STRENGTH.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
              Explore our strength arenas and benefit packages below. New athletes can register in
              seconds, complete payment &amp; health onboarding, and start with a guided Week-1
              training plan before our Admin assigns your dedicated Coach.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#join-or-login"
                className="group inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400"
              >
                Join &amp; Create Account
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </a>
              <a
                href="#join-or-login"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-50 px-5 py-3.5 text-sm font-bold text-zinc-900 transition hover:border-amber-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
              >
                <LogIn className="h-4 w-4 text-amber-500" />
                Existing User Login
              </a>
            </div>
          </motion.div>

          {/* Interactive BajrangBali Hero Showcase (No Live User Count Shown to Guests/Members) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <BajrangBaliShowcase coachesCount={coaches.length} />
          </motion.div>
        </div>
      </section>

      {/* GYM BENEFITS & ARENAS */}
      <section id="benefits" className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Why Join Mahabali Gym
          </p>
          <h2 className="font-display mt-1 text-4xl tracking-wide text-zinc-950 dark:text-white">
            WORLD-CLASS ARENAS &amp; MEMBER BENEFITS
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {arenas.map((arena, idx) => {
            const Icon = arena.icon;
            return (
              <motion.div
                key={arena.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  {arena.tag}
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-zinc-900 dark:text-white">
                  {arena.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {arena.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* BENEFIT PACKAGES */}
      <section id="packages" className="space-y-6">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Membership Packages &amp; Benefits
          </p>
          <h2 className="font-display mt-1 text-4xl tracking-wide text-zinc-950 dark:text-white">
            CHOOSE YOUR STRENGTH PACKAGE
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {state.plans.map((plan) => {
            const featured = Boolean(plan.isRecommended);
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
                  featured
                    ? 'border-amber-500 bg-amber-50/70 shadow-lg dark:bg-amber-500/10'
                    : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        featured
                          ? 'bg-amber-500 text-zinc-950'
                          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      {featured ? 'Most Recommended' : plan.badge}
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      {plan.durationDays} Days
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-extrabold text-zinc-900 dark:text-white">
                    {plan.name}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {plan.description}
                  </p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-mono text-3xl font-black text-zinc-950 dark:text-white">
                      ₹{plan.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-zinc-500">incl. GST</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#join-or-login"
                  onClick={() => setRegPlanId(plan.id)}
                  className={`mt-6 block w-full rounded-xl py-3 text-center text-xs font-extrabold uppercase tracking-wider transition ${
                    featured
                      ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                      : 'border border-zinc-300 bg-zinc-50 text-zinc-900 hover:border-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white'
                  }`}
                >
                  Select &amp; Create Account →
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* DUAL SECTION: NEW MEMBER SIGN-UP + EXISTING USER LOGIN */}
      <section id="join-or-login" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: NEW MEMBER REGISTRATION */}
        <div className="rounded-3xl border border-amber-500/30 bg-white p-6 shadow-sm dark:bg-zinc-900/60 lg:col-span-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                New Member Registration
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Create your account &amp; choose a package. Admin assigns your Coach after admission.
              </p>
            </div>
          </div>

          {createdInfo && (() => {
            const alreadyPaid = state.transactions.some((t) => t.memberId === createdInfo.memberId);
            return (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 rounded-2xl border border-emerald-500/40 bg-emerald-50 p-4 dark:bg-emerald-500/10"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="flex-1 space-y-2 text-xs">
                  <p className="text-sm font-extrabold text-zinc-900 dark:text-white">
                    Welcome, {createdInfo.name}! Your Member ID is{' '}
                    <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono font-bold text-amber-400">
                      {createdInfo.memberId}
                    </span>
                  </p>
                  {alreadyPaid ? (
                    <>
                      <p className="text-zinc-700 dark:text-zinc-300">
                        Payment confirmed for {createdInfo.planName}! Continue to complete your
                        personal details &amp; health declaration.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onLoginSuccess({
                            role: 'member',
                            userId: createdInfo.memberId,
                            name: createdInfo.name,
                          })
                        }
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400"
                      >
                        Open Admission &amp; Health Form →
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-zinc-700 dark:text-zinc-300">
                        Next step: Complete your package payment ({createdInfo.planName}) to fill
                        out your physical &amp; health declaration and unlock your Week-1 Gym Guide.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onJoinPlanPay(createdInfo.planId, createdInfo.memberId)}
                          className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-extrabold text-zinc-950 hover:bg-amber-400"
                        >
                          Complete Payment &amp; Admission Form →
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
            );
          })()}

          <form onSubmit={handleRegister} className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                Full Name *
              </label>
              <input
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Enter full name"
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                Mobile Number *
              </label>
              <input
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                Email Address
              </label>
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                Password *
              </label>
              <PasswordInput
                autoComplete="new-password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Create sensitive password"
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                Confirm Password *
              </label>
              <PasswordInput
                autoComplete="new-password"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                Membership Package
              </label>
              <select
                value={regPlanId}
                onChange={(e) => setRegPlanId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                {state.plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ₹{p.price.toLocaleString('en-IN')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                Primary Fitness Goal
              </label>
              <input
                type="text"
                value={regGoal}
                onChange={(e) => setRegGoal(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            {regError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 sm:col-span-2 dark:text-rose-300">
                {regError}
              </div>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={regLoading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 text-sm font-extrabold text-zinc-950 shadow-md transition hover:bg-amber-400 disabled:opacity-50"
              >
                {regLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                Create Account &amp; Continue
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT: EXISTING USER LOGIN (NO DEMO ACCOUNTS) */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-amber-400 dark:bg-amber-500/15">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                  {loginMode === 'login' ? 'Existing User Login' : 'Reset Password'}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Member, Coach, Housekeeping &amp; Admin Portal Sign-In
                </p>
              </div>
            </div>

            {loginSuccess && (
              <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {loginSuccess}
              </div>
            )}

            {loginMode === 'login' ? (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                    User ID or Mobile Number
                  </label>
                  <input
                    type="text"
                    autoComplete="username"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="User ID or 10-digit Mobile No."
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 font-mono text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMode('forgot');
                        setLoginError('');
                        setLoginSuccess('');
                      }}
                      className="text-xs font-semibold text-amber-600 hover:underline dark:text-amber-400"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <PasswordInput
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>

                {loginError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3.5 text-sm font-extrabold text-white transition hover:bg-zinc-800 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400"
                >
                  {loginLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogIn className="h-4 w-4" />
                  )}
                  Login with ID &amp; Password
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                    User ID or Mobile Number
                  </label>
                  <input
                    type="text"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    placeholder="User ID or 10-digit Mobile No."
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 font-mono text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                    Registered Phone or Email
                  </label>
                  <input
                    type="text"
                    value={forgotContact}
                    onChange={(e) => setForgotContact(e.target.value)}
                    placeholder="Registered phone or email"
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-600 dark:text-zinc-400">
                    New Password
                  </label>
                  <PasswordInput
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                    placeholder="Create new password"
                    className="mt-1 w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>

                {loginError && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 text-sm font-extrabold text-zinc-950 transition hover:bg-amber-400"
                >
                  {loginLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reset Password'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginMode('login');
                    setLoginError('');
                  }}
                  className="w-full text-center text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  ← Back to Login
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            <p className="font-bold text-zinc-900 dark:text-white">Need Help Signing In?</p>
            <p className="mt-1 leading-relaxed">
              Members receive their User ID upon registration. Coaches, Housekeeping, and Admin
              staff should contact the Mahabali Front Desk for credential resets.
            </p>
          </div>
        </div>
      </section>

      {/* BOTTOM FOOTER */}
      <footer className="rounded-3xl border border-zinc-200 bg-white px-6 py-10 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:px-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & About */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-zinc-950">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display text-xl tracking-wider text-zinc-950 dark:text-white">
                  MAHABALI GYM
                </h4>
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  {state.gymInfo.tagline}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              14,000 sq. ft. strength, combat conditioning, cardio telemetry, and recovery sanctuary
              built for committed athletes and everyday fitness champions.
            </p>
            <p className="font-mono text-[11px] text-zinc-500">
              GSTIN: {state.gymInfo.gstin}
            </p>
          </div>

          {/* Address & Hours */}
          <div className="space-y-2.5 text-xs">
            <h5 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white">
              Arena Address &amp; Hours
            </h5>
            <p className="flex items-start gap-2 text-zinc-600 dark:text-zinc-400">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <span>{state.gymInfo.address}</span>
            </p>
            <p className="text-zinc-600 dark:text-zinc-400">
              <strong>Mon – Sat:</strong> 5:00 AM – 11:00 PM
            </p>
            <p className="text-zinc-600 dark:text-zinc-400">
              <strong>Sunday:</strong> 6:00 AM – 8:00 PM
            </p>
          </div>

          {/* Contact & Quick Links */}
          <div className="space-y-2.5 text-xs">
            <h5 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white">
              Contact &amp; Information
            </h5>
            <p className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
              <Phone className="h-3.5 w-3.5 text-amber-500" />
              <span>{state.gymInfo.phone}</span>
            </p>
            <p className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
              <Mail className="h-3.5 w-3.5 text-amber-500" />
              <span>{state.gymInfo.email}</span>
            </p>
            <div className="flex flex-wrap gap-3 pt-1 font-semibold text-amber-600 dark:text-amber-400">
              <a href="#benefits" className="hover:underline">
                Facilities
              </a>
              <a href="#packages" className="hover:underline">
                Packages
              </a>
              <a href="#join-or-login" className="hover:underline">
                Admissions
              </a>
            </div>
          </div>

          {/* Careers & Hiring */}
          <div className="space-y-2.5 text-xs">
            <h5 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white">
              <Briefcase className="h-3.5 w-3.5 text-amber-500" />
              Careers at Mahabali
            </h5>
            <p className="text-zinc-600 dark:text-zinc-400">
              We&apos;re hiring Certified Strength Coaches, Sports Nutritionists, Front Desk
              Coordinators &amp; Hygiene Supervisors.
            </p>
            <button
              type="button"
              onClick={() =>
                setCareerNotice(
                  'Send your CV & certifications to careers@mahabaligym.in or visit Sector 18 Front Desk.'
                )
              }
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
            >
              View Open Positions →
            </button>
            {careerNotice && (
              <p className="rounded-lg bg-zinc-100 p-2 text-[11px] text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                {careerNotice}
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 sm:flex-row">
          <p>© {new Date().getFullYear()} Mahabali Gym. All rights reserved. Safety &amp; Terms apply.</p>
          <p className="font-semibold text-zinc-700 dark:text-zinc-300">
            Website developed by{' '}
            <span className="font-extrabold text-amber-600 dark:text-amber-400">NexaHub</span>
          </p>
        </div>
      </footer>
    </div>
  );
};
