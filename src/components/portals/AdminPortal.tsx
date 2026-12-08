import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import * as XLSX from 'xlsx';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  Edit3,
  FileSpreadsheet,
  FileText,
  Globe,
  Headphones,
  IndianRupee,
  LocateFixed,
  MapPin,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react';
import type { GymState, Member, Plan, SlipPayload } from '../../types';
import { ReportsCenter } from '../ReportsCenter';
import { ItSupportPanel } from '../ItSupportPanel';
import { captureDeviceGps } from '../../utils/location';

interface AdminPortalProps {
  state: GymState;
  onCreateMember: (payload: {
    name: string;
    phone: string;
    planId: string;
    coachId: string;
    goal?: string;
  }) => Promise<void>;
  onUpdateMember: (id: string, payload: Record<string, unknown>) => Promise<void>;
  onCreateStaff: (payload: {
    role: 'coach' | 'housekeeping';
    name: string;
    title?: string;
    phone?: string;
    shift?: string;
    baseSalary?: number;
  }) => Promise<void>;
  onGenerateSalarySlip: (payload: {
    staffId: string;
    month: string;
    bonusOrCommission?: number;
    deductions?: number;
    paymentMode?: string;
  }) => Promise<void>;
  onToggleGateway: (id: string, payload: Record<string, unknown>) => Promise<void>;
  onUpdateMaintenance: (id: string, status: string) => Promise<void>;
  onUpdateMaterialStatus: (id: string, status: string) => Promise<void>;
  onReviewAttendanceRequest: (calendarId: string, decision: 'Approved' | 'Rejected') => Promise<void>;
  onSavePlan: (payload: {
    id?: string;
    name: string;
    durationDays: number;
    price: number;
    badge: string;
    description: string;
    features: string[] | string;
    isRecommended: boolean;
  }) => Promise<void>;
  onDeletePlan: (planId: string) => Promise<void>;
  onRaiseItTicket: (payload: {
    title: string;
    category: string;
    priority: string;
    description: string;
    raisedById: string;
    raisedByName: string;
    raisedByRole: string;
  }) => Promise<void>;
  onUpdateItTicket: (
    ticketId: string,
    payload: { status: string; resolutionNote?: string }
  ) => Promise<void>;
  onUpdateGeofence: (payload: {
    lat: number;
    lng: number;
    geofenceRadiusMeters: number;
  }) => Promise<void>;
  onSetStaffOpenLocation: (staffId: string, openLocationAllowed: boolean) => Promise<void>;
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
  onRestoreRecord: (entityType: string, recordId: string) => Promise<void>;
  itSupportSignal?: number;
  onOpenPayment: (memberId?: string, planId?: string) => void;
  onOpenSlip: (slip: SlipPayload) => void;
  onResetDemo: () => Promise<void>;
}

type AdminTab = 'movement' | 'members' | 'plans' | 'staff' | 'geofence' | 'gateways' | 'reports' | 'maintenance' | 'itsupport';

export const AdminPortal: React.FC<AdminPortalProps> = ({
  state,
  onCreateMember,
  onUpdateMember,
  onCreateStaff,
  onGenerateSalarySlip,
  onToggleGateway,
  onUpdateMaintenance,
  onUpdateMaterialStatus,
  onReviewAttendanceRequest,
  onSavePlan,
  onDeletePlan,
  onRaiseItTicket,
  onUpdateItTicket,
  onUpdateGeofence,
  onSetStaffOpenLocation,
  onAddExpense,
  onDeleteExpense,
  onRecordRevenue,
  onUpdateTransactionStatus,
  onRestoreRecord,
  itSupportSignal,
  onOpenPayment,
  onOpenSlip,
  onResetDemo,
}) => {
  const [tab, setTab] = useState<AdminTab>('movement');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mPlan, setMPlan] = useState(state.plans[1]?.id || 'yoddha-quarterly');
  const [mCoach, setMCoach] = useState(state.staff[0]?.id || 'STF-C01');

  const [sRole, setSRole] = useState<'coach' | 'housekeeping'>('coach');
  const [sName, setSName] = useState('');
  const [sPhone, setSPhone] = useState('');
  const [sSalary, setSSalary] = useState(32000);

  const [slipStaffId, setSlipStaffId] = useState(state.staff[0]?.id || '');
  const [slipMonth, setSlipMonth] = useState('December 2026');
  const [slipBonus, setSlipBonus] = useState(8500);
  const [slipDeduct, setSlipDeduct] = useState(1000);

  // Plan editor / creator state (Max 4 Plans)
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState(2999);
  const [planDays, setPlanDays] = useState(30);
  const [planBadge, setPlanBadge] = useState('Standard');
  const [planDesc, setPlanDesc] = useState('');
  const [planFeatures, setPlanFeatures] = useState('Unlimited Gym Floor\nDigital Member Pass');
  const [planRecommended, setPlanRecommended] = useState(false);
  const [planError, setPlanError] = useState('');

  // Geofencing configuration state
  const [geoLat, setGeoLat] = useState(state.gymInfo.coords?.lat ?? 28.495);
  const [geoLng, setGeoLng] = useState(state.gymInfo.coords?.lng ?? 77.0895);
  const [geoRadius, setGeoRadius] = useState<number>(
    state.gymInfo.geofenceRadiusMeters || 10
  );
  const [geoSaving, setGeoSaving] = useState(false);
  const [geoMessage, setGeoMessage] = useState('');

  React.useEffect(() => {
    setGeoLat(state.gymInfo.coords?.lat ?? 28.495);
    setGeoLng(state.gymInfo.coords?.lng ?? 77.0895);
    setGeoRadius(state.gymInfo.geofenceRadiusMeters || 10);
  }, [state.gymInfo.coords?.lat, state.gymInfo.coords?.lng, state.gymInfo.geofenceRadiusMeters]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const coaches = useMemo(() => state.staff.filter((s) => s.role === 'coach'), [state.staff]);
  const housekeepers = useMemo(
    () => state.staff.filter((s) => s.role === 'housekeeping'),
    [state.staff]
  );

  // Today's Metrics
  const todaysRevenue = useMemo(
    () =>
      state.transactions
        .filter((t) => t.createdAt.slice(0, 10) === todayStr && t.status === 'Captured')
        .reduce((acc, t) => acc + t.amount, 0),
    [state.transactions, todayStr]
  );

  const totalRevenue = useMemo(
    () => state.transactions.reduce((acc, t) => acc + t.amount, 0),
    [state.transactions]
  );

  const membersInNow = useMemo(
    () => state.members.filter((m) => m.checkedIn),
    [state.members]
  );
  const coachesInNow = useMemo(() => coaches.filter((c) => c.onDuty), [coaches]);
  const hkInNow = useMemo(() => housekeepers.filter((h) => h.onDuty), [housekeepers]);

  const todaysMemberLogs = useMemo(
    () => state.attendanceLogs.filter((l) => !l.date || l.date === todayStr),
    [state.attendanceLogs, todayStr]
  );
  const todaysStaffPunches = useMemo(
    () => state.staffPunchLogs.filter((p) => p.date === todayStr),
    [state.staffPunchLogs, todayStr]
  );

  const filteredMembers = useMemo(() => {
    return state.members.filter((m) => {
      const matchesQuery =
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.id.toLowerCase().includes(search.toLowerCase()) ||
        m.phone.includes(search);
      const matchesStatus = statusFilter === 'ALL' || m.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [state.members, search, statusFilter]);

  const handleQuickExcelExport = () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        {
          Date: todayStr,
          TodaysRevenueINR: todaysRevenue,
          TotalRevenueINR: totalRevenue,
          MembersCheckedInNow: membersInNow.length,
          CoachesOnDuty: coachesInNow.length,
          HousekeepingOnDuty: hkInNow.length,
        },
      ]),
      'Today_Summary'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        state.transactions.map((t) => ({
          Receipt: t.receiptNo,
          Member: t.memberName,
          Item: t.item,
          Gateway: t.gateway,
          AmountINR: t.amount,
          Date: t.createdAt.slice(0, 10),
        }))
      ),
      'Revenue'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        state.staffPunchLogs.map((p) => ({
          Staff: p.staffName,
          Role: p.role,
          Action: p.action,
          Date: p.date,
          Time: p.time,
          Location: p.locationLabel,
        }))
      ),
      'Staff_Punches'
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        state.attendanceLogs.map((a) => ({
          Member: a.memberName,
          Action: a.type,
          Date: a.date || todayStr,
          Time: a.time,
        }))
      ),
      'Member_Movement'
    );
    XLSX.writeFile(wb, `mahabali-gym-daily-${todayStr}.xlsx`);
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mPhone.trim()) return;
    await onCreateMember({
      name: mName.trim(),
      phone: mPhone.trim(),
      planId: mPlan,
      coachId: mCoach,
    });
    setMName('');
    setMPhone('');
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    await onCreateStaff({
      role: sRole,
      name: sName.trim(),
      phone: sPhone.trim() || '+91 98110 88220',
      baseSalary: Number(sSalary),
    });
    setSName('');
    setSPhone('');
  };

  const handleIssueSalarySlip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slipStaffId) return;
    await onGenerateSalarySlip({
      staffId: slipStaffId,
      month: slipMonth,
      bonusOrCommission: Number(slipBonus),
      deductions: Number(slipDeduct),
    });
  };

  const startEditPlan = (p: Plan) => {
    setEditingPlanId(p.id);
    setPlanName(p.name);
    setPlanPrice(p.price);
    setPlanDays(p.durationDays);
    setPlanBadge(p.badge);
    setPlanDesc(p.description);
    setPlanFeatures(p.features.join('\n'));
    setPlanRecommended(Boolean(p.isRecommended));
    setPlanError('');
  };

  const resetPlanForm = () => {
    setEditingPlanId(null);
    setPlanName('');
    setPlanPrice(2999);
    setPlanDays(30);
    setPlanBadge('Standard');
    setPlanDesc('');
    setPlanFeatures('Unlimited Gym Floor\nDigital Member Pass');
    setPlanRecommended(false);
    setPlanError('');
  };

  const handlePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlanError('');
    if (!editingPlanId && state.plans.length >= 4) {
      setPlanError('Maximum plan capacity is 4. You cannot add more than 4 plans.');
      return;
    }
    if (!planName.trim() || Number(planPrice) <= 0 || Number(planDays) <= 0) {
      setPlanError('Enter a valid plan name, positive price, and duration days.');
      return;
    }
    try {
      await onSavePlan({
        id: editingPlanId || undefined,
        name: planName.trim(),
        price: Number(planPrice),
        durationDays: Number(planDays),
        badge: planBadge.trim() || (planRecommended ? 'Most Recommended' : 'Standard'),
        description: planDesc.trim() || 'Full Mahabali Gym access.',
        features: planFeatures,
        isRecommended: planRecommended,
      });
      resetPlanForm();
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Unable to save plan');
    }
  };

  React.useEffect(() => {
    if (itSupportSignal && itSupportSignal > 0) {
      setTab('itsupport');
    }
  }, [itSupportSignal]);

  const navTabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'movement', label: 'Live Gym Movement', icon: Activity },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'plans', label: `Plans (${state.plans.length}/4)`, icon: Tag },
    { id: 'staff', label: 'Coaches, HK & Pay Slips', icon: Wallet },
    { id: 'geofence', label: `Geofencing (${state.gymInfo.geofenceRadiusMeters || 10}m)`, icon: MapPin },
    { id: 'gateways', label: 'Payment Gateways', icon: CreditCard },
    { id: 'reports', label: 'Reports, Expense & CA Tax', icon: BarChart3 },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
    { id: 'itsupport', label: 'IT Support (NexaHub)', icon: Headphones },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Admin Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Admin Command Center • {state.gymInfo.name}
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white">
            Whole Gym Movement &amp; Revenue
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Live tracking of Today&apos;s Revenue, Members In, Coaches In, Housekeeping In &amp; Excel Reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleQuickExcelExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-500"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Export Excel (.xlsx)
          </button>
          <button
            onClick={() => onOpenPayment(undefined, 'yoddha-quarterly')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-zinc-950 hover:bg-amber-400"
          >
            <IndianRupee className="h-3.5 w-3.5" />
            Collect Payment
          </button>
          <button
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-700 hover:border-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {navTabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'bg-amber-500 text-zinc-950 shadow-sm'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: WHOLE GYM MOVEMENT & TODAY'S LIVE STATUS */}
      {tab === 'movement' && (
        <div className="space-y-6">
          {/* 4 Headline Live Cards */}
          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-semibold text-zinc-500">Today&apos;s Revenue</p>
              <p className="mt-1.5 font-mono text-2xl font-black text-amber-600 dark:text-amber-400">
                ₹{todaysRevenue.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                Total Ledger: ₹{totalRevenue.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-semibold text-zinc-500">Today&apos;s Members In</p>
              <p className="mt-1.5 font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {membersInNow.length}{' '}
                <span className="text-sm font-normal text-zinc-400">on floor</span>
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {todaysMemberLogs.length} gate scans today
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-semibold text-zinc-500">Coaches In Today</p>
              <p className="mt-1.5 font-mono text-2xl font-black text-sky-600 dark:text-sky-400">
                {coachesInNow.length} / {coaches.length}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">GPS Punch Verified</p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <p className="text-xs font-semibold text-zinc-500">Housekeeping In Today</p>
              <p className="mt-1.5 font-mono text-2xl font-black text-violet-600 dark:text-violet-400">
                {hkInNow.length} / {housekeepers.length}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {state.housekeepingTasks.filter((t) => t.completed).length}/
                {state.housekeepingTasks.length} zones clean
              </p>
            </div>
          </div>

          {/* 3 Live Columns: Members In | Coaches In | Housekeeping In */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Members Currently In */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                <Users className="h-4 w-4 text-emerald-500" />
                Members In Gym Now ({membersInNow.length})
              </h3>
              <div className="mt-3 space-y-2">
                {membersInNow.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-white">{m.name}</p>
                      <p className="text-[11px] text-zinc-500">
                        {m.planName} • Coach {m.coachName}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      IN
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Coaches In Today */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                <Dumbbell className="h-4 w-4 text-sky-500" />
                Coaches On Duty ({coachesInNow.length})
              </h3>
              <div className="mt-3 space-y-2">
                {coaches.map((c) => {
                  const lastPunch = state.staffPunchLogs.find((p) => p.staffId === c.id);
                  return (
                    <div
                      key={c.id}
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-zinc-900 dark:text-white">{c.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            c.onDuty
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}
                        >
                          {c.onDuty ? 'Punched In' : 'Off Shift'}
                        </span>
                      </div>
                      {lastPunch && (
                        <p className="mt-1 flex items-center gap-1 text-[10px] text-zinc-500">
                          <MapPin className="h-3 w-3 text-amber-500" />
                          {lastPunch.time} • {lastPunch.locationLabel}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Housekeeping In Today */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                <Sparkles className="h-4 w-4 text-violet-500" />
                Housekeeping On Duty ({hkInNow.length})
              </h3>
              <div className="mt-3 space-y-2">
                {housekeepers.map((h) => {
                  const lastPunch = state.staffPunchLogs.find((p) => p.staffId === h.id);
                  return (
                    <div
                      key={h.id}
                      className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-zinc-900 dark:text-white">{h.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            h.onDuty
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}
                        >
                          {h.onDuty ? 'Punched In' : 'Off Shift'}
                        </span>
                      </div>
                      {lastPunch && (
                        <p className="mt-1 flex items-center gap-1 text-[10px] text-zinc-500">
                          <MapPin className="h-3 w-3 text-amber-500" />
                          {lastPunch.time} • {lastPunch.locationLabel}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Unified Today's Staff & Member Movement Logs */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                Today&apos;s Coach &amp; Housekeeping GPS Punches
              </h3>
              <div className="mt-3 space-y-2">
                {todaysStaffPunches.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-white">
                        {p.staffName}{' '}
                        <span className="text-[10px] uppercase text-amber-600 dark:text-amber-400">
                          ({p.role})
                        </span>
                      </p>
                      <p className="text-[11px] text-zinc-500">{p.locationLabel}</p>
                    </div>
                    <div className="text-right font-mono">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.action === 'Punch-In'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {p.action}
                      </span>
                      <p className="mt-0.5 text-[11px] text-zinc-500">{p.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                Today&apos;s Member Gate Check-Ins
              </h3>
              <div className="mt-3 space-y-2">
                {todaysMemberLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-white">{log.memberName}</p>
                      <p className="text-[11px] text-zinc-500">{log.zone}</p>
                    </div>
                    <div className="text-right font-mono">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          log.type === 'Check-In'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {log.type}
                      </span>
                      <p className="mt-0.5 text-[11px] text-zinc-500">{log.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MEMBERS */}
      {tab === 'members' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddMember}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 sm:grid-cols-6"
          >
            <div className="sm:col-span-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                <UserPlus className="h-4 w-4 text-amber-500" />
                Add New Member
              </h3>
            </div>
            <input
              type="text"
              placeholder="Full Name"
              value={mName}
              onChange={(e) => setMName(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white sm:col-span-2"
            />
            <input
              type="tel"
              placeholder="Phone"
              value={mPhone}
              onChange={(e) => setMPhone(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <select
              value={mPlan}
              onChange={(e) => setMPlan(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            >
              {state.plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={mCoach}
              onChange={(e) => setMCoach(e.target.value)}
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            >
              {coaches.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-amber-500 px-3 py-2 text-xs font-extrabold text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>

          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                <option value="ALL">All Status</option>
                <option value="Active">Active</option>
                <option value="Expiring Soon">Expiring Soon</option>
                <option value="Overdue">Overdue</option>
                <option value="Frozen">Frozen</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-[11px] uppercase text-zinc-500 dark:border-zinc-800">
                    <th className="py-3">Member</th>
                    <th className="py-3">Plan &amp; Expiry</th>
                    <th className="py-3">Coach</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {filteredMembers.map((m: Member) => (
                    <tr key={m.id}>
                      <td className="py-3">
                        <p className="font-bold text-zinc-900 dark:text-white">{m.name}</p>
                        <p className="font-mono text-[11px] text-zinc-500">{m.id}</p>
                      </td>
                      <td className="py-3">
                        <p className="text-zinc-800 dark:text-zinc-200">{m.planName}</p>
                        <p className="font-mono text-[11px] text-zinc-500">{m.expiryDate}</p>
                      </td>
                      <td className="py-3">
                        <select
                          value={m.coachId}
                          onChange={(e) => onUpdateMember(m.id, { coachId: e.target.value })}
                          className={`rounded-lg border px-2 py-1 text-xs ${
                            m.coachId === 'UNASSIGNED'
                              ? 'border-amber-500 bg-amber-50 font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                              : 'border-zinc-300 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200'
                          }`}
                        >
                          <option value="UNASSIGNED">Pending Assignment</option>
                          {coaches.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <select
                          value={m.status}
                          onChange={(e) => onUpdateMember(m.id, { status: e.target.value })}
                          className="rounded-lg border border-zinc-300 bg-zinc-50 px-2 py-1 text-xs font-bold text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                        >
                          <option value="Active">Active</option>
                          <option value="Expiring Soon">Expiring Soon</option>
                          <option value="Overdue">Overdue</option>
                          <option value="Frozen">Frozen</option>
                        </select>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() => onOpenPayment(m.id, m.planId)}
                            className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-zinc-950"
                          >
                            Renew
                          </button>
                          <button
                            onClick={() => onOpenSlip({ type: 'gatepass', member: m })}
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1 text-[11px] font-semibold text-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
                          >
                            <QrCode className="h-3 w-3" /> Pass
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MEMBERSHIP PLANS (MAX 4 CAPACITY) */}
      {tab === 'plans' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Manage Membership Plans (Capacity: {state.plans.length} / 4)
              </h3>
              <p className="text-xs text-zinc-500">
                Edit plan name, price, duration, and mark one plan as Most Recommended. Maximum 4
                plans allowed.
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                state.plans.length >= 4
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {state.plans.length >= 4
                ? '4 / 4 Maximum Reached'
                : `${4 - state.plans.length} Slot(s) Available`}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Existing Plans Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {state.plans.map((p) => (
                <div
                  key={p.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 ${
                    p.isRecommended
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-500/10'
                      : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          p.isRecommended
                            ? 'bg-amber-500 text-zinc-950'
                            : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        {p.isRecommended ? '★ Most Recommended' : p.badge}
                      </span>
                      <span className="font-mono text-xs text-zinc-500">{p.durationDays}d</span>
                    </div>
                    <h4 className="mt-2.5 text-base font-extrabold text-zinc-900 dark:text-white">
                      {p.name}
                    </h4>
                    <p className="mt-1 font-mono text-xl font-black text-amber-600 dark:text-amber-400">
                      ₹{p.price.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">{p.description}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => startEditPlan(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-800 hover:border-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    {!p.isRecommended && (
                      <button
                        type="button"
                        onClick={() =>
                          onSavePlan({
                            id: p.id,
                            name: p.name,
                            durationDays: p.durationDays,
                            price: p.price,
                            badge: 'Most Recommended',
                            description: p.description,
                            features: p.features,
                            isRecommended: true,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
                      >
                        <Star className="h-3 w-3" /> Set Recommended
                      </button>
                    )}
                    {state.plans.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeletePlan(p.id)}
                        className="ml-auto inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Edit or Add Plan Form */}
            <form
              onSubmit={handlePlanSubmit}
              className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  {editingPlanId ? 'Edit Selected Plan' : 'Add New Plan (Max 4)'}
                </h3>
                {editingPlanId && (
                  <button
                    type="button"
                    onClick={resetPlanForm}
                    className="text-xs font-semibold text-amber-600 hover:underline dark:text-amber-400"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {!editingPlanId && state.plans.length >= 4 && (
                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-semibold text-rose-600 dark:text-rose-300">
                  Maximum plan capacity is 4. You cannot add more than 4 plans—click Edit on any
                  existing plan or delete one first.
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold uppercase text-zinc-500">Plan Name *</label>
                <input
                  type="text"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="e.g. Yoddha Quarterly"
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-bold uppercase text-zinc-500">Price (₹) *</label>
                  <input
                    type="number"
                    value={planPrice}
                    onChange={(e) => setPlanPrice(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-zinc-500">Days *</label>
                  <input
                    type="number"
                    value={planDays}
                    onChange={(e) => setPlanDays(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-zinc-500">Badge</label>
                  <input
                    type="text"
                    value={planBadge}
                    onChange={(e) => setPlanBadge(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-zinc-500">Description</label>
                <input
                  type="text"
                  value={planDesc}
                  onChange={(e) => setPlanDesc(e.target.value)}
                  placeholder="Short package summary"
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase text-zinc-500">
                  Benefits (One per line)
                </label>
                <textarea
                  rows={3}
                  value={planFeatures}
                  onChange={(e) => setPlanFeatures(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={planRecommended}
                  onChange={(e) => setPlanRecommended(e.target.checked)}
                  className="accent-amber-500"
                />
                Mark as Most Recommended Plan
              </label>

              {planError && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300">
                  {planError}
                </div>
              )}

              <button
                type="submit"
                disabled={!editingPlanId && state.plans.length >= 4}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                {editingPlanId ? 'Save Plan Changes' : 'Add Plan'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: STAFF & SALARY SLIPS */}
      {tab === 'staff' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <form
              onSubmit={handleAddStaff}
              className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Add Coach / Housekeeping Staff
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={sRole}
                  onChange={(e) => setSRole(e.target.value as 'coach' | 'housekeeping')}
                  className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                >
                  <option value="coach">Coach</option>
                  <option value="housekeeping">Housekeeping</option>
                </select>
                <input
                  type="number"
                  value={sSalary}
                  onChange={(e) => setSSalary(Number(e.target.value))}
                  className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={sName}
                  onChange={(e) => setSName(e.target.value)}
                  placeholder="Staff Name"
                  className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <input
                  type="tel"
                  value={sPhone}
                  onChange={(e) => setSPhone(e.target.value)}
                  placeholder="Phone"
                  className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5" /> Add Staff
              </button>
            </form>

            <form
              onSubmit={handleIssueSalarySlip}
              className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-50/70 p-5 dark:bg-amber-500/5"
            >
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Generate Salary / Payment Slip
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={slipStaffId}
                  onChange={(e) => setSlipStaffId(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                >
                  {state.staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={slipMonth}
                  onChange={(e) => setSlipMonth(e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  value={slipBonus}
                  onChange={(e) => setSlipBonus(Number(e.target.value))}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <input
                  type="number"
                  value={slipDeduct}
                  onChange={(e) => setSlipDeduct(Number(e.target.value))}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <FileText className="h-3.5 w-3.5" /> Issue Salary Slip
              </button>
            </form>
          </div>

            {/* Staff Leave & Regularize Approval Queue */}
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Staff Leave &amp; Attendance Regularization Requests
              </h3>
              <div className="mt-3 space-y-2.5">
                {(state.staffAttendanceCalendar || []).filter((c) => c.requestType !== 'None').length === 0 ? (
                  <p className="text-xs text-zinc-500">No leave or regularization requests yet.</p>
                ) : (
                  (state.staffAttendanceCalendar || [])
                    .filter((c) => c.requestType !== 'None')
                    .map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                      >
                        <div>
                          <p className="font-bold text-zinc-900 dark:text-white">
                            {c.staffName}{' '}
                            <span className="font-mono text-amber-600 dark:text-amber-400">
                              ({c.requestType} • {c.workDate})
                            </span>
                          </p>
                          <p className="text-[11px] text-zinc-500">
                            {c.role.toUpperCase()} • Reason: {c.reason || '—'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              c.requestStatus === 'Approved'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : c.requestStatus === 'Rejected'
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {c.requestStatus}
                          </span>
                          {c.requestStatus === 'Pending' && (
                            <>
                              <button
                                onClick={() => onReviewAttendanceRequest(c.id, 'Approved')}
                                className="rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-zinc-950 hover:bg-emerald-400"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => onReviewAttendanceRequest(c.id, 'Rejected')}
                                className="rounded-lg bg-rose-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-400"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              All Issued Salary Slips
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {state.salarySlips.map((slip) => {
                const staffObj = state.staff.find((s) => s.id === slip.staffId);
                return (
                  <div
                    key={slip.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400">
                        {slip.role}
                      </span>
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">
                        {slip.staffName}
                      </p>
                      <p className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                        {slip.month} • ₹{slip.netPay.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button
                      onClick={() => onOpenSlip({ type: 'salary', slip, staff: staffObj })}
                      className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:text-white"
                    >
                      Slip
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4B: GEOFENCING & STAFF OPEN LOCATION AUTHORITY */}
      {tab === 'geofence' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Gym Geofence Center & Radius Control */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setGeoSaving(true);
                setGeoMessage('');
                try {
                  await onUpdateGeofence({
                    lat: Number(geoLat),
                    lng: Number(geoLng),
                    geofenceRadiusMeters: Number(geoRadius),
                  });
                  setGeoMessage(`Saved! Strict punch perimeter set to ${geoRadius} meters.`);
                } catch (err) {
                  setGeoMessage(err instanceof Error ? err.message : 'Unable to save geofence');
                } finally {
                  setGeoSaving(false);
                }
              }}
              className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3 dark:border-zinc-800">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-white">
                    <MapPin className="h-4 w-4 text-amber-500" />
                    Gym Geofence Settings
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Control allowed radius (5m–20m) for Staff Punch-In &amp; Punch-Out
                  </p>
                </div>
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-extrabold text-amber-700 dark:text-amber-300">
                  Active: {state.gymInfo.geofenceRadiusMeters || 10}m
                </span>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                  Geofence Punch Radius (Meters)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[5, 10, 15, 20].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setGeoRadius(r)}
                      className={`rounded-xl border py-2.5 font-mono text-xs font-extrabold transition ${
                        geoRadius === r
                          ? 'border-amber-500 bg-amber-500 text-zinc-950 shadow-sm'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-amber-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                      }`}
                    >
                      {r}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-zinc-500">
                    Gym Latitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={geoLat}
                    onChange={(e) => setGeoLat(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-zinc-500">
                    Gym Longitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={geoLng}
                    onChange={(e) => setGeoLng(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  setGeoMessage('');
                  try {
                    const gps = await captureDeviceGps();
                    setGeoLat(gps.latitude);
                    setGeoLng(gps.longitude);
                    setGeoMessage(
                      `Captured device GPS [${gps.latitude}, ${gps.longitude}]. Click Save Geofence Settings to apply.`
                    );
                  } catch (err) {
                    setGeoMessage(err instanceof Error ? err.message : 'Unable to capture GPS');
                  }
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-50 py-2 text-xs font-bold text-zinc-800 hover:border-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              >
                <LocateFixed className="h-3.5 w-3.5 text-amber-500" />
                Use My Current Device GPS Coordinates
              </button>

              {geoMessage && (
                <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-800 dark:text-amber-200">
                  {geoMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={geoSaving}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
              >
                <ShieldCheck className="h-4 w-4" />
                {geoSaving ? 'Saving Geofence...' : 'Save Geofence Settings'}
              </button>
            </form>

            {/* Per-Staff Open Location Authority List */}
            <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-7 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="border-b border-zinc-100 pb-3 dark:border-zinc-800">
                <h3 className="flex items-center gap-2 text-base font-bold text-zinc-900 dark:text-white">
                  <Globe className="h-4 w-4 text-indigo-500" />
                  Staff Open Location Authority
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Staff without Open Location Authority cannot Punch In or Punch Out outside {state.gymInfo.geofenceRadiusMeters || 10}m of Mahabali Arena. Grant Open Location only to authorized field/senior staff.
                </p>
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {state.staff.map((st) => (
                  <div
                    key={st.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-zinc-500">{st.id}</span>
                        <span className="text-sm font-bold text-zinc-900 dark:text-white">
                          {st.name}
                        </span>
                        <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {st.role}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-500">{st.title}</p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          st.openLocationAllowed
                            ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {st.openLocationAllowed
                          ? 'Open Location Authorized'
                          : `Strict Fence (${state.gymInfo.geofenceRadiusMeters || 10}m)`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onSetStaffOpenLocation(st.id, !Boolean(st.openLocationAllowed))
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          st.openLocationAllowed
                            ? 'border border-zinc-300 bg-white text-zinc-800 hover:border-amber-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'
                            : 'bg-indigo-600 text-white hover:bg-indigo-500'
                        }`}
                      >
                        {st.openLocationAllowed ? 'Enforce Fence' : 'Grant Open Location'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Staff Location Punch Audit Logs */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Staff Location &amp; Geofence Punch Audit
            </h3>
            <div className="mt-3 space-y-2 max-h-72 overflow-y-auto">
              {(state.staffPunchLogs || []).slice(0, 15).map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div>
                    <span className="font-bold text-zinc-900 dark:text-white">{log.staffName}</span>{' '}
                    <span className="font-mono text-zinc-500">({log.staffId} • {log.role})</span>
                    <p className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                      {log.locationLabel} • [{log.latitude}, {log.longitude}]
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        log.action === 'Punch-In'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {log.action}
                    </span>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      {log.date} • {log.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PAYMENT GATEWAYS */}
      {tab === 'gateways' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {state.gateways.map((gw) => (
              <div
                key={gw.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-amber-500" />
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">{gw.name}</h4>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">{gw.subtitle}</p>
                    <p className="mt-1.5 font-mono text-[11px] text-zinc-500">
                      {gw.merchantId} • {gw.vpa}
                    </p>
                  </div>
                  <button
                    onClick={() => onToggleGateway(gw.id, { enabled: !gw.enabled })}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      gw.enabled
                        ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                        : 'bg-zinc-200 text-zinc-500 dark:bg-zinc-800'
                    }`}
                  >
                    {gw.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 text-xs dark:border-zinc-800">
                  <span className="text-zinc-500">{gw.settlementCycle}</span>
                  <button
                    onClick={() =>
                      onToggleGateway(gw.id, { mode: gw.mode === 'LIVE' ? 'TEST' : 'LIVE' })
                    }
                    className="rounded-lg border border-zinc-300 px-2.5 py-1 font-mono text-[11px] text-amber-600 dark:border-zinc-700 dark:text-amber-300"
                  >
                    {gw.mode}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Transactions &amp; GST Slips
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 text-[11px] uppercase text-zinc-500 dark:border-zinc-800">
                    <th className="py-2.5">Receipt #</th>
                    <th className="py-2.5">Member</th>
                    <th className="py-2.5">Plan</th>
                    <th className="py-2.5">Amount</th>
                    <th className="py-2.5 text-right">Slip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                  {state.transactions.map((t) => {
                    const memberObj = state.members.find((m) => m.id === t.memberId);
                    return (
                      <tr key={t.id}>
                        <td className="py-3 font-mono font-semibold text-amber-600 dark:text-amber-300">
                          {t.receiptNo}
                        </td>
                        <td className="py-3 font-semibold text-zinc-900 dark:text-white">
                          {t.memberName}
                        </td>
                        <td className="py-3 text-zinc-600 dark:text-zinc-300">{t.item}</td>
                        <td className="py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          ₹{t.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() =>
                              onOpenSlip({ type: 'payment', transaction: t, member: memberObj })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1 text-[11px] font-semibold text-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
                          >
                            <Receipt className="h-3 w-3" /> GST Slip
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: EXCEL REPORTS, EXPENSES & CA INCOME TAX */}
      {tab === 'reports' && (
        <ReportsCenter
          state={state}
          onAddExpense={onAddExpense}
          onDeleteExpense={onDeleteExpense}
          onRecordRevenue={onRecordRevenue}
          onUpdateTransactionStatus={onUpdateTransactionStatus}
          onRestoreRecord={onRestoreRecord}
          onOpenSlip={onOpenSlip}
        />
      )}

      {/* TAB 6: MAINTENANCE & HOUSEKEEPING MATERIAL REQUIREMENTS */}
      {tab === 'maintenance' && (
        <div className="space-y-6">
          {/* Housekeeping Material Requirements Queue */}
          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Housekeeping Material Requirements
            </h3>
            {(state.materialRequirements || []).length === 0 ? (
              <p className="text-xs text-zinc-500">No material requirements submitted.</p>
            ) : (
              (state.materialRequirements || []).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">
                      {req.itemName}{' '}
                      <span className="font-mono text-xs text-amber-600 dark:text-amber-400">
                        ({req.quantity})
                      </span>
                    </p>
                    <p className="text-xs text-zinc-500">
                      {req.category} • {req.urgency} • Requested by {req.requestedBy}
                    </p>
                    {req.notes && (
                      <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">{req.notes}</p>
                    )}
                  </div>
                  <select
                    value={req.status}
                    onChange={(e) => onUpdateMaterialStatus(req.id, e.target.value)}
                    className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Ordered">Ordered</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Equipment Maintenance Tickets
            </h3>
          {state.maintenanceIssues.map((issue) => (
            <div
              key={issue.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center"
            >
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">
                  {issue.equipment} ({issue.id})
                </p>
                <p className="text-xs text-zinc-500">
                  {issue.zone} • Reported by {issue.reportedBy} • {issue.severity}
                </p>
                <p className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">{issue.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={issue.status}
                  onChange={(e) => onUpdateMaintenance(issue.id, e.target.value)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <button
                  onClick={() => onOpenSlip({ type: 'maintenance', issue })}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-amber-600 dark:border-zinc-700 dark:text-amber-300"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Slip
                </button>
              </div>
            </div>
          ))}
          </div>
        </div>
      )}

      {/* TAB 7: IT SUPPORT (NEXAHUB) */}
      {tab === 'itsupport' && (
        <ItSupportPanel
          tickets={state.itSupportTickets || []}
          currentUserId="ADM-001"
          currentUserName="Mahabali Admin Desk"
          currentUserRole="admin"
          onRaiseTicket={onRaiseItTicket}
          onUpdateTicket={onUpdateItTicket}
          onOpenSlip={onOpenSlip}
        />
      )}
    </div>
  );
};
