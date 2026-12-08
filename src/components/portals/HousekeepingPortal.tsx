import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  FileText,
  Globe,
  Headphones,
  History,
  Loader2,
  MapPin,
  PackagePlus,
  Plus,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { GymState, SlipPayload } from '../../types';
import { capturePunchLocation } from '../../utils/location';
import { StaffCalendar } from '../StaffCalendar';
import { ItSupportPanel } from '../ItSupportPanel';

interface HousekeepingPortalProps {
  state: GymState;
  loggedStaffId: string;
  onToggleTask: (taskId: string) => Promise<void>;
  onCreateTask: (payload: {
    zone: string;
    task: string;
    assignedTo: string;
    shiftSlot: string;
    priority: string;
  }) => Promise<void>;
  onReportIssue: (payload: {
    zone: string;
    equipment: string;
    description: string;
    severity: string;
    reportedBy: string;
    estimatedCost?: number;
  }) => Promise<void>;
  onRequestMaterial: (payload: {
    itemName: string;
    category: string;
    quantity: string;
    urgency: string;
    notes: string;
    requestedBy: string;
  }) => Promise<void>;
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

type HkPage = 'duties' | 'requirements' | 'calendar' | 'issues' | 'history' | 'itsupport';

export const HousekeepingPortal: React.FC<HousekeepingPortalProps> = ({
  state,
  loggedStaffId,
  onToggleTask,
  onCreateTask,
  onReportIssue,
  onRequestMaterial,
  onPunchLocation,
  onSubmitAttendanceRequest,
  onRaiseItTicket,
  itSupportSignal,
  onOpenSlip,
}) => {
  const [page, setPage] = useState<HkPage>('duties');
  const [punching, setPunching] = useState(false);
  const [punchError, setPunchError] = useState('');

  const hkStaff = state.staff.filter((s) => s.role === 'housekeeping');
  const activeStaff = hkStaff.find((s) => s.id === loggedStaffId) || hkStaff[0];

  const [zone, setZone] = useState('Free Weights & Power Racks');
  const [equipment, setEquipment] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('High');
  const [estimatedCost, setEstimatedCost] = useState(1500);
  const [newTaskZone, setNewTaskZone] = useState('Cardio Deck & Rowers');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Material Requirement state
  const [reqItem, setReqItem] = useState('');
  const [reqCategory, setReqCategory] = useState('Sanitization');
  const [reqQty, setReqQty] = useState('');
  const [reqUrgency, setReqUrgency] = useState('Urgent');
  const [reqNotes, setReqNotes] = useState('');

  React.useEffect(() => {
    if (itSupportSignal && itSupportSignal > 0) {
      setPage('itsupport');
    }
  }, [itSupportSignal]);

  if (!activeStaff) return null;

  const completedTasks = state.housekeepingTasks.filter((t) => t.completed).length;
  const hygienePct = Math.round(
    (completedTasks / Math.max(1, state.housekeepingTasks.length)) * 100
  );
  const mySlips = state.salarySlips.filter((s) => s.staffId === activeStaff.id);
  const myPunchLogs = state.staffPunchLogs.filter((p) => p.staffId === activeStaff.id);

  const handleGpsPunch = async () => {
    setPunching(true);
    setPunchError('');
    try {
      const gps = await capturePunchLocation(
        state.gymInfo.coords,
        Boolean(activeStaff.openLocationAllowed)
      );
      await onPunchLocation(activeStaff.id, gps);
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

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipment.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      await onReportIssue({
        zone,
        equipment: equipment.trim(),
        description: description.trim(),
        severity,
        reportedBy: activeStaff.name,
        estimatedCost,
      });
      setEquipment('');
      setDescription('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqItem.trim() || !reqQty.trim()) return;
    setSubmitting(true);
    try {
      await onRequestMaterial({
        itemName: reqItem.trim(),
        category: reqCategory,
        quantity: reqQty.trim(),
        urgency: reqUrgency,
        notes: reqNotes.trim(),
        requestedBy: activeStaff.name,
      });
      setReqItem('');
      setReqQty('');
      setReqNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskDesc.trim()) return;
    await onCreateTask({
      zone: newTaskZone,
      task: newTaskDesc.trim(),
      assignedTo: activeStaff.name,
      shiftSlot: 'Now',
      priority: 'High',
    });
    setNewTaskDesc('');
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Housekeeping Portal • {activeStaff.id}
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-zinc-900 dark:text-white">
            {activeStaff.name}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {activeStaff.title} • Shift: {activeStaff.shift}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {activeStaff.openLocationAllowed ? (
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
            activeStaff.onDuty
              ? 'bg-rose-500 text-white hover:bg-rose-400'
              : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
          }`}
        >
          {punching ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          {activeStaff.onDuty ? 'Punch Out (GPS)' : 'Punch In (GPS)'}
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

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'duties', label: 'Daily Checklist', icon: ClipboardCheck },
            { id: 'requirements', label: 'Material Requirements', icon: PackagePlus },
            { id: 'calendar', label: 'Month Calendar & Leave', icon: CalendarDays },
            { id: 'issues', label: 'Report Maintenance', icon: Wrench },
            { id: 'history', label: 'Punch History & Slips', icon: History },
            { id: 'itsupport', label: 'IT Support (NexaHub)', icon: Headphones },
          ] as const
        ).map((p) => {
          const Icon = p.icon;
          const active = page === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setPage(p.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'bg-amber-500 text-zinc-950 shadow-sm'
                  : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              {p.label}
            </button>
          );
        })}
      </div>

      {page === 'duties' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50/70 p-5 dark:bg-emerald-500/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    Today&apos;s Sanitization Score
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    {completedTasks} of {state.housekeepingTasks.length} zones cleaned
                  </p>
                </div>
              </div>
              <span className="font-mono text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {hygienePct}%
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${hygienePct}%` }}
                className="h-full rounded-full bg-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            {state.housekeepingTasks.map((t) => (
              <button
                key={t.id}
                onClick={() => onToggleTask(t.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                  t.completed
                    ? 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10'
                    : 'border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/70'
                }`}
              >
                {t.completed ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400" />
                )}
                <div className="flex-1">
                  <div className="flex justify-between">
                    <span className="text-xs font-extrabold text-zinc-900 dark:text-white">
                      {t.zone}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                      {t.shiftSlot}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">{t.task}</p>
                </div>
              </button>
            ))}

            <form onSubmit={handleAddTask} className="flex flex-col gap-2 pt-2 sm:flex-row">
              <select
                value={newTaskZone}
                onChange={(e) => setNewTaskZone(e.target.value)}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                <option>Cardio Deck &amp; Rowers</option>
                <option>Free Weights &amp; Power Racks</option>
                <option>Men &amp; Women Locker Rooms</option>
                <option>Steam, Sauna &amp; Ice Bath</option>
              </select>
              <input
                type="text"
                value={newTaskDesc}
                onChange={(e) => setNewTaskDesc(e.target.value)}
                placeholder="Add task..."
                className="flex-1 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MATERIAL REQUIREMENTS PAGE -> TO ADMIN */}
      {page === 'requirements' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleMaterialSubmit}
            className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-5"
          >
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <PackagePlus className="h-5 w-5" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Request Housekeeping Materials (To Admin)
              </h3>
            </div>
            <p className="text-xs text-zinc-500">
              Submit supply requests for disinfectants, towels, soap, mops, or steam oils directly
              to Admin.
            </p>
            <input
              type="text"
              value={reqItem}
              onChange={(e) => setReqItem(e.target.value)}
              placeholder="Material / Item Name (e.g. Disinfectant Liquid)"
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={reqCategory}
                onChange={(e) => setReqCategory(e.target.value)}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                <option>Sanitization</option>
                <option>Linen &amp; Towels</option>
                <option>Locker Supplies</option>
                <option>Cleaning Tools</option>
                <option>Steam &amp; Aroma</option>
              </select>
              <select
                value={reqUrgency}
                onChange={(e) => setReqUrgency(e.target.value)}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Normal">Normal</option>
              </select>
            </div>
            <input
              type="text"
              value={reqQty}
              onChange={(e) => setReqQty(e.target.value)}
              placeholder="Quantity (e.g. 10 Liters, 2 Packs)"
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <textarea
              rows={2}
              value={reqNotes}
              onChange={(e) => setReqNotes(e.target.value)}
              placeholder="Notes / Zone usage..."
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-400"
            >
              Send Requirement to Admin
            </button>
          </form>

          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-7">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Submitted Material Requests
            </h3>
            <div className="space-y-2.5">
              {(state.materialRequirements || []).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-white">
                      {req.itemName}{' '}
                      <span className="font-mono text-amber-600 dark:text-amber-400">
                        ({req.quantity})
                      </span>
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {req.category} • {req.urgency} • By {req.requestedBy}
                    </p>
                    {req.notes && <p className="mt-1 text-zinc-600 dark:text-zinc-300">{req.notes}</p>}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                      req.status === 'Delivered' || req.status === 'Approved'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : req.status === 'Ordered'
                          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {page === 'calendar' && (
        <StaffCalendar
          staffId={activeStaff.id}
          entries={state.staffAttendanceCalendar || []}
          onSubmitRequest={(payload) => onSubmitAttendanceRequest(activeStaff.id, payload)}
        />
      )}

      {page === 'issues' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <form
            onSubmit={handleIssueSubmit}
            className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-6"
          >
            <div className="flex items-center gap-2 text-rose-500">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                Report Equipment Fault (Alerts Admin)
              </h3>
            </div>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            >
              <option>Free Weights &amp; Power Racks</option>
              <option>Cardio Deck &amp; Rowers</option>
              <option>Men &amp; Women Locker Rooms</option>
              <option>Steam, Sauna &amp; Ice Bath</option>
            </select>
            <input
              type="text"
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              placeholder="Equipment name"
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Issue description"
              className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
              <input
                type="number"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(Number(e.target.value))}
                className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-rose-500 py-2.5 text-xs font-extrabold text-white hover:bg-rose-400"
            >
              Send Alert to Admin
            </button>
          </form>

          <div className="space-y-2.5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-6">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">Logged Tickets</h3>
            {state.maintenanceIssues.map((issue) => (
              <div
                key={issue.id}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div>
                  <p className="font-bold text-zinc-900 dark:text-white">{issue.equipment}</p>
                  <p className="text-[11px] text-zinc-500">
                    {issue.severity} • {issue.status}
                  </p>
                </div>
                <button
                  onClick={() => onOpenSlip({ type: 'maintenance', issue })}
                  className="rounded-lg border border-zinc-300 px-2.5 py-1 text-[11px] font-semibold text-amber-600 dark:border-zinc-700 dark:text-amber-300"
                >
                  Slip
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {page === 'history' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-7">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              My Location Punch History
            </h3>
            <div className="mt-3 space-y-2.5">
              {myPunchLogs.length === 0 ? (
                <p className="text-xs text-zinc-500">No punch records yet.</p>
              ) : (
                myPunchLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {log.action}
                      </span>
                      <p className="text-[11px] text-zinc-500">{log.locationLabel}</p>
                    </div>
                    <div className="text-right font-mono">
                      <p className="font-bold text-zinc-900 dark:text-white">{log.time}</p>
                      <p className="text-[10px] text-zinc-500">{log.date}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-5">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">My Payment Slips</h3>
            <div className="mt-3 space-y-2.5">
              {mySlips.length === 0 ? (
                <p className="text-xs text-zinc-500">No slips issued yet.</p>
              ) : (
                mySlips.map((slip) => (
                  <div
                    key={slip.id}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div>
                      <p className="text-sm font-bold text-zinc-900 dark:text-white">{slip.month}</p>
                      <p className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                        ₹{slip.netPay.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <button
                      onClick={() => onOpenSlip({ type: 'salary', slip, staff: activeStaff })}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-zinc-950"
                    >
                      <FileText className="h-3.5 w-3.5" /> Slip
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
          currentUserId={activeStaff.id}
          currentUserName={activeStaff.name}
          currentUserRole="housekeeping"
          onRaiseTicket={onRaiseItTicket}
          onOpenSlip={onOpenSlip}
        />
      )}
    </div>
  );
};
