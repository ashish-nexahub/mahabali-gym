import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Flame,
  Home,
  Loader2,
  LogIn,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  User,
  Users,
} from 'lucide-react';
import { api } from './api';
import type { AuthSession, GymState, Member, SlipPayload } from './types';
import { PublicWebsite } from './components/PublicWebsite';
import { MemberPortal } from './components/portals/MemberPortal';
import { CoachPortal } from './components/portals/CoachPortal';
import { HousekeepingPortal } from './components/portals/HousekeepingPortal';
import { AdminPortal } from './components/portals/AdminPortal';
import { PaymentGatewayModal } from './components/PaymentGatewayModal';
import { SlipModal } from './components/SlipModal';
import { NotificationCenter, filterNotificationsForUser } from './components/NotificationCenter';
import { LoginModal } from './components/LoginModal';
import { MemberOnboardingModal } from './components/MemberOnboardingModal';
import { SupportChatbot } from './components/SupportChatbot';

export function App() {
  const [state, setState] = useState<GymState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('mahabali_theme');
    return saved === 'light' || saved === 'dark' ? saved : 'light';
  });

  const [session, setSession] = useState<AuthSession | null>(() => {
    try {
      const saved = localStorage.getItem('mahabali_session');
      if (!saved) return null;
      const parsed = JSON.parse(saved) as AuthSession;
      if (!parsed?.token) {
        localStorage.removeItem('mahabali_session');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });
  const [viewMode, setViewMode] = useState<'portal' | 'public'>(() =>
    session ? 'portal' : 'public'
  );

  const [loginOpen, setLoginOpen] = useState(false);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentPlanId, setPaymentPlanId] = useState<string | undefined>(undefined);
  const [paymentMemberId, setPaymentMemberId] = useState<string | undefined>(undefined);

  const [onboardingMember, setOnboardingMember] = useState<Member | null>(null);
  const [pendingMemberAfterSlip, setPendingMemberAfterSlip] = useState<string | null>(null);
  const [pendingSessionAfterPayment, setPendingSessionAfterPayment] = useState<AuthSession | null>(null);

  const [activeSlip, setActiveSlip] = useState<SlipPayload | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [itSupportSignal, setItSupportSignal] = useState(0);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = theme === 'dark';
    root.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark', isDark);
    root.style.colorScheme = theme;
    localStorage.setItem('mahabali_theme', theme);
  }, [theme]);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  }, []);

  const refreshState = useCallback(async () => {
    try {
      const data = await api.getState();
      setState(data);
      setError('');
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to Mahabali Server');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshState().then((fresh) => {
      if (fresh && session?.role === 'member') {
        const m = fresh.members.find((x) => x.id === session.userId);
        if (m && !m.onboardingComplete) {
          setOnboardingMember(m);
        }
      }
    });
  }, [refreshState]);

  const handleLogin = async (newSession: AuthSession) => {
    setSession(newSession);
    localStorage.setItem('mahabali_session', JSON.stringify(newSession));
    setViewMode('portal');
    showToast(`Signed in as ${newSession.name}`);

    if (newSession.role === 'member') {
      const fresh = await refreshState();
      const pool = fresh || state;
      const m = pool?.members.find((x) => x.id === newSession.userId);
      if (m && !m.onboardingComplete) {
        setOnboardingMember(m);
      }
    }
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem('mahabali_session');
    setViewMode('public');
    setNotifOpen(false);
    setOnboardingMember(null);
    showToast('Signed out');
  };

  const openPaymentModal = (memberId?: string, planId?: string) => {
    setPaymentMemberId(memberId);
    setPaymentPlanId(planId);
    setPaymentOpen(true);
  };

  const handleAfterPaymentSuccess = async (memberId: string) => {
    const fresh = await refreshState();
    const target = fresh?.members.find((m) => m.id === memberId);
    if (target) {
      const memberSession: AuthSession =
        pendingSessionAfterPayment && pendingSessionAfterPayment.userId === target.id
          ? pendingSessionAfterPayment
          : session?.userId === target.id && session.token
            ? session
            : {
                role: 'member',
                userId: target.id,
                name: target.name,
              };
      setPendingSessionAfterPayment(null);
      setSession(memberSession);
      localStorage.setItem('mahabali_session', JSON.stringify(memberSession));
      setViewMode('portal');
      if (target && !target.onboardingComplete) {
        setOnboardingMember(target);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 text-zinc-900 dark:bg-[#09090b] dark:text-white">
        <Loader2 className="h-10 w-10 animate-spin text-amber-500" />
        <p className="mt-3 font-display text-2xl tracking-widest text-amber-500">
          LOADING MAHABALI GYM...
        </p>
      </div>
    );
  }

  if (error || !state) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-6 text-center text-zinc-900 dark:bg-[#09090b] dark:text-white">
        <p className="text-lg font-bold text-rose-500">{error || 'Failed to load state'}</p>
        <button
          onClick={refreshState}
          className="mt-4 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-zinc-950"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const unreadCount = session
    ? filterNotificationsForUser(state.notifications, session.role, session.userId).filter(
        (n) => !n.read
      ).length
    : 0;

  const activeRole = session && viewMode === 'portal' ? session.role : 'public';

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors dark:bg-[#09090b] dark:text-zinc-100">
      {/* Header */}
      <header className="no-print sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-[#09090b]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            onClick={() => setViewMode('public')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="relative h-10 w-10 overflow-hidden rounded-xl border-2 border-amber-500 bg-zinc-950 shadow-md shadow-amber-500/20">
              <img
                src="/bajrangbali-hero.jpg"
                alt="Mahabali BajrangBali Emblem"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div>
              <span className="font-display block text-xl leading-none tracking-wider text-zinc-950 dark:text-white sm:text-2xl">
                MAHABALI GYM
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                {session ? `${session.role.toUpperCase()} PORTAL` : 'Strength & Wellness Arena'}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {session && (
              <div className="hidden items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-900 sm:flex">
                <button
                  onClick={() => setViewMode('public')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    viewMode === 'public'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  Gym Website
                </button>
                <button
                  onClick={() => setViewMode('portal')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    viewMode === 'portal'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  My Dashboard
                </button>
              </div>
            )}

            {session && (session.role === 'coach' || session.role === 'admin') && (
              <div className="hidden items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/70 md:flex">
                <Users className="h-3.5 w-3.5 text-emerald-500" />
                <span className="font-mono font-bold">{state.gymInfo.currentOccupancy}</span>
                <span className="text-zinc-500">live</span>
              </div>
            )}

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-bold text-zinc-700 transition hover:border-amber-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-amber-300"
              aria-label="Toggle Light/Dark Mode"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            {/* Notifications ONLY visible when logged in */}
            {session && (
              <button
                onClick={() => setNotifOpen(true)}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition hover:border-amber-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                aria-label="Open notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}

            {session ? (
              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900 lg:flex">
                  <User className="h-3.5 w-3.5 text-amber-500" />
                  <span className="font-bold">{session.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-zinc-800 hover:border-rose-500 hover:text-rose-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-extrabold text-zinc-950 shadow-sm transition hover:bg-amber-400"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeRole}-${session?.userId || 'guest'}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {activeRole === 'public' && (
              <PublicWebsite
                state={state}
                onLoginSuccess={handleLogin}
                onMemberRegistered={async () => {
                  await refreshState();
                }}
                onJoinPlanPay={(planId, memberId) => openPaymentModal(memberId, planId)}
              />
            )}

            {activeRole === 'member' && session && (
              <MemberPortal
                state={state}
                loggedMemberId={session.userId}
                onToggleCheckin={async (memberId) => {
                  const res = await api.toggleCheckin(memberId);
                  await refreshState();
                  showToast(
                    `${res.member.name} ${res.member.checkedIn ? 'checked in' : 'checked out'}`
                  );
                }}
                onToggleWorkout={async (memberId, day) => {
                  await api.toggleWorkout(memberId, day);
                  await refreshState();
                  showToast(`Updated ${day} workout`);
                }}
                onOpenPayment={(memberId, planId) => openPaymentModal(memberId, planId)}
                onOpenOnboarding={(m) => setOnboardingMember(m)}
                onOpenSlip={(s) => setActiveSlip(s)}
              />
            )}

            {activeRole === 'coach' && session && (
              <CoachPortal
                state={state}
                loggedCoachId={session.userId}
                onUpdateMember={async (id, payload) => {
                  await api.updateMember(id, payload);
                  await refreshState();
                  showToast('Synced workout, nutrition & PRs');
                }}
                onPunchLocation={async (staffId, payload) => {
                  const res = await api.punchStaff(staffId, payload);
                  await refreshState();
                  showToast(`${res.punchLog.action} recorded via GPS at ${res.punchLog.time}`);
                }}
                onSubmitAttendanceRequest={async (staffId, payload) => {
                  await api.submitAttendanceRequest(staffId, payload);
                  await refreshState();
                  showToast(`${payload.requestType} request sent to Admin`);
                }}
                onRaiseItTicket={async (payload) => {
                  const res = await api.raiseItTicket(payload);
                  await refreshState();
                  setActiveSlip({ type: 'itsupport', ticket: res.ticket });
                  showToast(`Ticket ${res.ticket.id} raised to NexaHub`);
                }}
                itSupportSignal={itSupportSignal}
                onOpenSlip={(s) => setActiveSlip(s)}
              />
            )}

            {activeRole === 'housekeeping' && session && (
              <HousekeepingPortal
                state={state}
                loggedStaffId={session.userId}
                onToggleTask={async (taskId) => {
                  await api.toggleHousekeepingTask(taskId);
                  await refreshState();
                  showToast('Updated hygiene checklist');
                }}
                onCreateTask={async (payload) => {
                  await api.createHousekeepingTask(payload);
                  await refreshState();
                  showToast('Added cleaning task');
                }}
                onReportIssue={async (payload) => {
                  await api.reportMaintenanceIssue(payload);
                  await refreshState();
                  showToast('Maintenance alert sent to Admin!');
                }}
                onRequestMaterial={async (payload) => {
                  await api.requestMaterialRequirement(payload);
                  await refreshState();
                  showToast('Material requirement sent to Admin!');
                }}
                onPunchLocation={async (staffId, payload) => {
                  const res = await api.punchStaff(staffId, payload);
                  await refreshState();
                  showToast(`${res.punchLog.action} recorded via GPS at ${res.punchLog.time}`);
                }}
                onSubmitAttendanceRequest={async (staffId, payload) => {
                  await api.submitAttendanceRequest(staffId, payload);
                  await refreshState();
                  showToast(`${payload.requestType} request sent to Admin`);
                }}
                onRaiseItTicket={async (payload) => {
                  const res = await api.raiseItTicket(payload);
                  await refreshState();
                  setActiveSlip({ type: 'itsupport', ticket: res.ticket });
                  showToast(`Ticket ${res.ticket.id} raised to NexaHub`);
                }}
                itSupportSignal={itSupportSignal}
                onOpenSlip={(s) => setActiveSlip(s)}
              />
            )}

            {activeRole === 'admin' && session && (
              <AdminPortal
                state={state}
                onCreateMember={async (payload) => {
                  const res = await api.createMember(payload);
                  await refreshState();
                  showToast(`Added ${res.member.name}`);
                }}
                onUpdateMember={async (id, payload) => {
                  await api.updateMember(id, payload);
                  await refreshState();
                  showToast('Member updated');
                }}
                onCreateStaff={async (payload) => {
                  const res = await api.createStaff(payload);
                  await refreshState();
                  showToast(`Added ${res.staff.name}`);
                }}
                onGenerateSalarySlip={async (payload) => {
                  const res = await api.generateSalarySlip(payload);
                  await refreshState();
                  const staffObj = state.staff.find((s) => s.id === res.slip.staffId);
                  setActiveSlip({ type: 'salary', slip: res.slip, staff: staffObj });
                  showToast(`Salary slip ${res.slip.id} issued`);
                }}
                onToggleGateway={async (id, payload) => {
                  await api.updateGateway(id, payload);
                  await refreshState();
                  showToast('Gateway updated');
                }}
                onUpdateMaintenance={async (id, status) => {
                  await api.updateMaintenanceIssue(id, status);
                  await refreshState();
                  showToast(`Ticket ${id} updated`);
                }}
                onUpdateMaterialStatus={async (id, status) => {
                  await api.updateMaterialRequirementStatus(id, status);
                  await refreshState();
                  showToast(`Material request marked ${status}`);
                }}
                onReviewAttendanceRequest={async (calendarId, decision) => {
                  await api.reviewAttendanceRequest(calendarId, decision);
                  await refreshState();
                  showToast(`Attendance request ${decision}`);
                }}
                onSavePlan={async (payload) => {
                  const res = await api.savePlan(payload);
                  await refreshState();
                  showToast(`Saved plan: ${res.plan.name}`);
                }}
                onDeletePlan={async (planId) => {
                  await api.deletePlan(planId);
                  await refreshState();
                  showToast('Plan removed');
                }}
                onRaiseItTicket={async (payload) => {
                  const res = await api.raiseItTicket(payload);
                  await refreshState();
                  setActiveSlip({ type: 'itsupport', ticket: res.ticket });
                  showToast(`Ticket ${res.ticket.id} raised to NexaHub`);
                }}
                onUpdateItTicket={async (ticketId, payload) => {
                  const res = await api.updateItTicket(ticketId, payload);
                  await refreshState();
                  showToast(`Ticket ${res.ticket.id} marked ${res.ticket.status}`);
                }}
                onUpdateGeofence={async (payload) => {
                  const res = await api.updateGeofenceSettings(payload);
                  await refreshState();
                  showToast(`Geofence updated to ${res.gymInfo.geofenceRadiusMeters}m radius`);
                }}
                onSetStaffOpenLocation={async (staffId, openLocationAllowed) => {
                  const res = await api.setStaffOpenLocation(staffId, openLocationAllowed);
                  await refreshState();
                  showToast(
                    res.staff.openLocationAllowed
                      ? `Open Location granted to ${res.staff.name}`
                      : `Geofence enforced for ${res.staff.name}`
                  );
                }}
                onAddExpense={async (payload) => {
                  const res = await api.addExpense(payload);
                  await refreshState();
                  showToast(`Expense ${res.expense.id} saved (₹${res.expense.amount.toLocaleString('en-IN')})`);
                }}
                onDeleteExpense={async (expenseId) => {
                  await api.deleteExpense(expenseId);
                  await refreshState();
                  showToast(`Expense ${expenseId} removed`);
                }}
                onRecordRevenue={async (payload) => {
                  const res = await api.checkoutPayment({
                    memberName: payload.memberName,
                    planId: state.plans[0]?.id || 'warrior-monthly',
                    gatewayId: payload.gatewayId,
                    methodDetail: payload.methodDetail || 'Admin Counter Revenue',
                    customAmount: payload.customAmount,
                    itemLabel: payload.itemLabel,
                  });
                  await refreshState();
                  setActiveSlip({ type: 'payment', transaction: res.transaction });
                  showToast(`Recorded ₹${res.transaction.amount.toLocaleString('en-IN')} (${res.transaction.receiptNo})`);
                }}
                onUpdateTransactionStatus={async (transactionId, status) => {
                  await api.updateTransactionStatus(transactionId, status);
                  await refreshState();
                  showToast(`Transaction marked ${status}`);
                }}
                onRestoreRecord={async (entityType, recordId) => {
                  await api.restoreSoftDeletedRecord(entityType, recordId);
                  await refreshState();
                  showToast(`Restored ${entityType} ${recordId}`);
                }}
                itSupportSignal={itSupportSignal}
                onOpenPayment={(memberId, planId) => openPaymentModal(memberId, planId)}
                onOpenSlip={(s) => setActiveSlip(s)}
                onResetDemo={async () => {
                  await api.resetDemo();
                  await refreshState();
                  showToast('Demo data restored');
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Bar */}
      <nav className="no-print fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200 bg-white/95 px-2 py-1.5 backdrop-blur-xl dark:border-zinc-800 dark:bg-[#09090b]/95 sm:hidden">
        <div className="grid grid-cols-3 gap-1 text-[11px] font-bold">
          <button
            onClick={() => setViewMode('public')}
            className={`flex flex-col items-center py-1.5 ${
              activeRole === 'public' ? 'text-amber-500' : 'text-zinc-500'
            }`}
          >
            <Home className="mb-0.5 h-4 w-4" />
            Home
          </button>
          {session ? (
            <>
              <button
                onClick={() => setViewMode('portal')}
                className={`flex flex-col items-center py-1.5 ${
                  viewMode === 'portal' ? 'text-amber-500' : 'text-zinc-500'
                }`}
              >
                <User className="mb-0.5 h-4 w-4" />
                My Portal
              </button>
              <button
                onClick={handleLogout}
                className="flex flex-col items-center py-1.5 text-rose-500"
              >
                <LogOut className="mb-0.5 h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => openPaymentModal(undefined, 'yoddha-quarterly')}
                className="flex flex-col items-center py-1.5 text-zinc-500"
              >
                <Flame className="mb-0.5 h-4 w-4" />
                Packages
              </button>
              <button
                onClick={() => setLoginOpen(true)}
                className="flex flex-col items-center py-1.5 text-amber-500"
              >
                <LogIn className="mb-0.5 h-4 w-4" />
                Sign In
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Login Modal */}
      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLogin={handleLogin}
      />

      {/* Payment Gateway Modal */}
      <PaymentGatewayModal
        open={paymentOpen}
        plans={state.plans}
        gateways={state.gateways}
        members={state.members}
        initialPlanId={paymentPlanId}
        initialMemberId={paymentMemberId}
        onClose={() => setPaymentOpen(false)}
        onComplete={async (payload) => {
          const res = await api.checkoutPayment(payload);
          if (res.credentials?.token) {
            setPendingSessionAfterPayment(res.credentials);
          }
          await refreshState();
          showToast(`Payment captured: ${res.transaction.receiptNo}`);
          return res;
        }}
        onAfterSuccess={handleAfterPaymentSuccess}
        onOpenReceipt={(txn, member, onboardingMemberId) => {
          if (onboardingMemberId) {
            setPendingMemberAfterSlip(onboardingMemberId);
          }
          setActiveSlip({ type: 'payment', transaction: txn, member: member || undefined });
        }}
      />

      {/* Post-Payment Onboarding & Health Declaration Modal */}
      <MemberOnboardingModal
        open={Boolean(onboardingMember)}
        member={onboardingMember}
        onClose={() => setOnboardingMember(null)}
        onSubmit={async (memberId, payload) => {
          await api.completeOnboarding(memberId, payload);
          await refreshState();
          setOnboardingMember(null);
          showToast('Health declaration signed! Week-1 Starter Guide is active.');
        }}
      />

      {/* Official Slip Modal */}
      <SlipModal
        slip={activeSlip}
        gymInfo={state.gymInfo}
        onClose={() => {
          setActiveSlip(null);
          if (pendingMemberAfterSlip) {
            const targetId = pendingMemberAfterSlip;
            setPendingMemberAfterSlip(null);
            void handleAfterPaymentSuccess(targetId);
          }
        }}
      />

      {/* Notifications Drawer (Logged-in users only) */}
      {session && (
        <NotificationCenter
          open={notifOpen}
          notifications={state.notifications}
          currentRole={session.role}
          loggedUserId={session.userId}
          onClose={() => setNotifOpen(false)}
          onMarkRead={async (id) => {
            await api.markNotificationsRead(id);
            await refreshState();
          }}
          onBroadcast={async (payload) => {
            await api.createNotification(payload);
            await refreshState();
            showToast('Alert broadcasted');
          }}
        />
      )}

      {/* 24/7 Support Chatbot (All Users) */}
      <SupportChatbot
        role={activeRole}
        session={session}
        state={state}
        onNavigateToItSupport={
          activeRole === 'coach' || activeRole === 'housekeeping' || activeRole === 'admin'
            ? () => {
                setViewMode('portal');
                setItSupportSignal((n) => n + 1);
              }
            : undefined
        }
        onOpenAuthModal={() => setLoginOpen(true)}
      />

      {/* Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="no-print fixed bottom-24 right-5 z-50 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-zinc-950/95 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl"
          >
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
