import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CalendarDays,
  Clock,
  Dumbbell,
  FileText,
  Globe,
  Headphones,
  History,
  Loader2,
  MapPin,
  Plus,
  Save,
  ShieldCheck,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import type { GymState, SlipPayload } from '../../types';
import { capturePunchLocation } from '../../utils/location';
import { StaffCalendar } from '../StaffCalendar';
import { ItSupportPanel } from '../ItSupportPanel';

interface CoachPortalProps {
  state: GymState;
  loggedCoachId: string;
  onUpdateMember: (id: string, payload: Record<string, unknown>) => Promise<void>;
  onPunchLocation: (
    staffId: string,
    payload: { latitude: number; longitude: number; locationLabel: string }
  ) => Promise<void>;
  onSubmitAttendanceRequest: (
    staffId: string,
    payload: { workDate: string; requestType: string; reason: string }
  ) => Promise<void>;
  onRaiseItTicket: (payload: {
    title: string;
    category: string;
    priority: string;
    description: string;
    raisedById: string;
    raisedByName: string;
    raisedByRole: string;
  }) => Promise<void>;
  itSupportSignal?: number;
  onOpenSlip: (slip: SlipPayload) => void;
}

type CoachPage = 'punch' | 'calendar' | 'clients' | 'history' | 'itsupport';

export const CoachPortal: React.FC<CoachPortalProps> = ({
  state,
  loggedCoachId,
  onUpdateMember,
  onPunchLocation,
  onSubmitAttendanceRequest,
  onRaiseItTicket,
  itSupportSignal,
  onOpenSlip,
}) => {
  const [page, setPage] = useState<CoachPage>('punch');
  const [punching, setPunching] = useState(false);
  const [punchError, setPunchError] = useState('');

  const coaches = state.staff.filter((s) => s.role === 'coach');
  const coach = coaches.find((c) => c.id === loggedCoachId) || coaches[0];

  const assignedMembers = state.members.filter((m) => m.coachId === coach?.id);
  const [selectedMemberId, setSelectedMemberId] = useState(
    assignedMembers[0]?.id || state.members[0]?.id || ''
  );
  const activeClient =
    assignedMembers.find((m) => m.id === selectedMemberId) ||
    assignedMembers[0] ||
    state.members[0];

  const [day, setDay] = useState('Fri');
  const [focus, setFocus] = useState('Hypertrophy & Core');
  const [exercises, setExercises] = useState(
    'Incline DB Press 4x10, Weighted Pull-ups 4x8, Hanging Leg Raise 3x15'
  );
  const [prLift, setPrLift] = useState('Deadlift');
  const [prValue, setPrValue] = useState('170 kg');
  const [calTarget, setCalTarget] = useState(activeClient?.dietPlan.calories || 2400);
  const [proteinTarget, setProteinTarget] = useState(activeClient?.dietPlan.proteinG || 160);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (activeClient) {
      setCalTarget(activeClient.dietPlan.calories);
      setProteinTarget(activeClient.dietPlan.proteinG);
    }
  }, [activeClient?.id]);

  React.useEffect(() => {
    if (itSupportSignal && itSupportSignal > 0) {
      setPage('itsupport');
    }
  }, [itSupportSignal]);

  if (!coach) return null;

  const mySlips = state.salarySlips.filter((s) => s.staffId === coach.id);
  const myPunchLogs = state.staffPunchLogs.filter((p) => p.staffId === coach.id);
  const latestPunch = myPunchLogs[0];

  const handleGpsPunch = async () => {
    setPunching(true);
    setPunchError('');
    try {
      const gps = await capturePunchLocation(
        state.gymInfo.coords,
        Boolean(coach.openLocationAllowed)
      );
      await onPunchLocation(coach.id, gps);
    } catch (err) {
      setPunchError(
        err instanceof Error
          ? err.message
          : 'Geofence check failed. Move within gym radius or request Open Location Authority.'
      );
    } finally {
      setPunching(false);
    }
  };

  const handleAddWorkoutBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient || !day.trim() || !exercises.trim()) return;
    setSaving(true);
    try {
      const updated = [
        ...activeClient.workoutPlan.filter((w) => w.day !== day),
        { day, focus, exercises, completed: false },
      ];
      await onUpdateMember(activeClient.id, { workoutPlan: updated });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDietAndPr = async () => {
    if (!activeClient) return;
    setSaving(true);
    try {
      await onUpdateMember(activeClient.id, {
        dietPlan: { calories: Number(calTarget), proteinG: Number(proteinTarget) },
        newPr: prLift && prValue ? { lift: prLift, value: prValue } : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const pages: {
    id: CoachPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'punch', label: 'Location Punch & Overview', icon: MapPin },
    { id: 'calendar', label: 'Month Calendar & Leave', icon: CalendarDays },
    { id: 'clients', label: 'My Members', icon: Users },
    { id: 'history', label: 'Punch History & Pay Slips', icon: History },
    { id: 'itsupport', label: 'IT Support (NexaHub)', icon: Headphones },
  ];

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            Coach Portal • {coach.id}
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white">
            {coach.name}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {coach.title} • Shift: {coach.shift}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {coach.openLocationAllowed ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                <Globe className="h-3 w-3" />
                Open Location Authority (Any GPS Allowed)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                <ShieldCheck className="h-3 w-3" />
                Geofence Active: {state.gymInfo.geofenceRadiusMeters || 10}m Limit from Arena
              </span>
            )}
          </div>
        </div>

        <button
          onClick={handleGpsPunch}
          disabled={punching}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold transition ${
            coach.onDuty
              ? 'bg-rose-500 text-white hover:bg-rose-400'
              : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
          }`}
        >
          {punching ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          {coach.onDuty ? 'Punch Out (GPS Location)' : 'Punch In (GPS Location)'}
        </button>
      </div>

      {punchError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs font-semibold text-rose-700 dark:text-rose-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">Location Punch Rejected</p>
            <p className="mt-0.5 font-normal">{punchError}</p>
          </div>
        </div>
      )}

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

      {page === 'punch' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      coach.onDuty ? 'bg-emerald-500' : 'bg-zinc-400'
                    }`}
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Current Status: {coach.onDuty ? 'Punched In (On Floor)' : 'Punched Out'}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  {latestPunch
                    ? `Last ${latestPunch.action} at ${latestPunch.time} (${latestPunch.date})`
                    : 'No GPS punch recorded yet today'}
                </h3>
                {latestPunch && (
                  <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                    <MapPin className="h-3.5 w-3.5" />
                    {latestPunch.locationLabel} • [{latestPunch.latitude}, {latestPunch.longitude}]
                  </p>
                )}
              </div>

              <button
                onClick={handleGpsPunch}
                disabled={punching}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
              >
                <Clock className="h-4 w-4" />
                {coach.onDuty ? 'Record GPS Punch-Out Now' : 'Record GPS Punch-In Now'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <Users className="h-5 w-5 text-amber-500" />
              <p className="mt-2 font-mono text-2xl font-black text-zinc-900 dark:text-white">
                {assignedMembers.length}
              </p>
              <p className="text-xs text-zinc-500">Assigned Members</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <Dumbbell className="h-5 w-5 text-emerald-500" />
              <p className="mt-2 font-mono text-2xl font-black text-zinc-900 dark:text-white">
                {coach.sessionsCompletedMonth}
              </p>
              <p className="text-xs text-zinc-500">PT Sessions</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <Star className="h-5 w-5 text-amber-400" />
              <p className="mt-2 font-mono text-2xl font-black text-zinc-900 dark:text-white">
                {coach.rating}
              </p>
              <p className="text-xs text-zinc-500">Rating</p>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
              <Award className="h-5 w-5 text-sky-500" />
              <p className="mt-2 font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400">
                ₹{(coach.baseSalary + coach.commission - coach.deductions).toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-zinc-500">Monthly Est. Pay</p>
            </div>
          </div>
        </div>
      )}

      {page === 'calendar' && (
        <StaffCalendar
          staffId={coach.id}
          entries={state.staffAttendanceCalendar || []}
          onSubmitRequest={(payload) => onSubmitAttendanceRequest(coach.id, payload)}
        />
      )}

      {page === 'clients' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-5">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">My Members</h3>
            <div className="mt-3 space-y-2">
              {assignedMembers.length === 0 ? (
                <p className="text-xs text-zinc-500">No members assigned yet.</p>
              ) : (
                assignedMembers.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMemberId(m.id)}
                    className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                      activeClient?.id === m.id
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-500/10'
                        : 'border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">{m.name}</p>
                      <p className="text-[11px] text-zinc-500">
                        {m.planName} • Streak {m.streakDays}d
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        m.checkedIn
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {m.checkedIn ? 'In Gym' : m.status}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {activeClient && (
            <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                    Assign Workout &amp; PR for {activeClient.name}
                  </h3>
                  <p className="text-xs text-zinc-500">Goal: {activeClient.goal}</p>
                </div>
                <span className="font-mono text-xs text-amber-600 dark:text-amber-400">
                  {activeClient.id}
                </span>
              </div>

              <form onSubmit={handleAddWorkoutBlock} className="space-y-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    placeholder="Day"
                    className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  />
                  <input
                    type="text"
                    value={focus}
                    onChange={(e) => setFocus(e.target.value)}
                    placeholder="Focus"
                    className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white sm:col-span-2"
                  />
                </div>
                <textarea
                  rows={2}
                  value={exercises}
                  onChange={(e) => setExercises(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Push Workout to Member
                </button>
              </form>

              <div className="grid grid-cols-1 gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-zinc-500">Calories &amp; Protein</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={calTarget}
                      onChange={(e) => setCalTarget(Number(e.target.value))}
                      className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    />
                    <input
                      type="number"
                      value={proteinTarget}
                      onChange={(e) => setProteinTarget(Number(e.target.value))}
                      className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="flex items-center gap-1 text-xs font-bold text-zinc-500">
                    <Trophy className="h-3.5 w-3.5 text-amber-500" /> Log New PR
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={prLift}
                      onChange={(e) => setPrLift(e.target.value)}
                      className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    />
                    <input
                      type="text"
                      value={prValue}
                      onChange={(e) => setPrValue(e.target.value)}
                      className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveDietAndPr}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-emerald-400"
              >
                <Save className="h-3.5 w-3.5" />
                Save Diet &amp; PR
              </button>
            </div>
          )}
        </div>
      )}

      {page === 'history' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-7">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              My Location Punch-In / Punch-Out History
            </h3>
            <div className="mt-3 space-y-2.5">
              {myPunchLogs.length === 0 ? (
                <p className="text-xs text-zinc-500">No punch logs yet.</p>
              ) : (
                myPunchLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950 sm:flex-row sm:items-center"
                  >
                    <div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          log.action === 'Punch-In'
                            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/20 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {log.action}
                      </span>
                      <p className="mt-1.5 flex items-center gap-1 text-zinc-700 dark:text-zinc-300">
                        <MapPin className="h-3.5 w-3.5 text-amber-500" />
                        {log.locationLabel}
                      </p>
                      <p className="font-mono text-[10px] text-zinc-500">
                        GPS: {log.latitude}, {log.longitude}
                      </p>
                    </div>
                    <div className="text-left font-mono sm:text-right">
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">{log.time}</p>
                      <p className="text-[11px] text-zinc-500">{log.date}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-5">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              My Payment &amp; Salary Slips
            </h3>
            <div className="mt-3 space-y-2.5">
              {mySlips.length === 0 ? (
                <p className="text-xs text-zinc-500">No payment slips generated yet.</p>
              ) : (
                mySlips.map((slip) => (
                  <div
                    key={slip.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">{slip.month}</p>
                      <p className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                        Net ₹{slip.netPay.toLocaleString('en-IN')}
                      </p>
                      <p className="font-mono text-[10px] text-zinc-500">{slip.id}</p>
                    </div>
                    <button
                      onClick={() => onOpenSlip({ type: 'salary', slip, staff: coach })}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Payment Slip
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {page === 'itsupport' && (
        <ItSupportPanel
          tickets={state.itSupportTickets || []}
          currentUserId={coach.id}
          currentUserName={coach.name}
          currentUserRole="coach"
          onRaiseTicket={onRaiseItTicket}
          onOpenSlip={onOpenSlip}
        />
      )}
    </div>
  );
};
