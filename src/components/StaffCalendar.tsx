import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Send } from 'lucide-react';
import type { StaffAttendanceCalendarEntry } from '../types';

interface StaffCalendarProps {
  staffId: string;
  entries: StaffAttendanceCalendarEntry[];
  onSubmitRequest: (payload: {
    workDate: string;
    requestType: string;
    reason: string;
  }) => Promise<void>;
}

const STATUS_STYLE: Record<
  StaffAttendanceCalendarEntry['dayStatus'],
  { bg: string; dot: string; label: string }
> = {
  Present: {
    bg: 'border-emerald-500/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    label: 'Present',
  },
  Absent: {
    bg: 'border-rose-500/30 bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
    dot: 'bg-rose-500',
    label: 'Absent',
  },
  'Half-Day': {
    bg: 'border-amber-500/30 bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    dot: 'bg-amber-500',
    label: 'Half-Day',
  },
  Regularize: {
    bg: 'border-sky-500/30 bg-sky-50 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
    dot: 'bg-sky-500',
    label: 'Regularize',
  },
  Leave: {
    bg: 'border-violet-500/30 bg-violet-50 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300',
    dot: 'bg-violet-500',
    label: 'Leave',
  },
};

export const StaffCalendar: React.FC<StaffCalendarProps> = ({
  staffId,
  entries,
  onSubmitRequest,
}) => {
  const [yearMonth, setYearMonth] = useState({ year: 2026, month: 11 }); // Dec 2026 (0-indexed 11)
  const [reqDate, setReqDate] = useState('2026-12-06');
  const [reqType, setReqType] = useState<'Leave' | 'Regularize' | 'Half-Day'>('Regularize');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const myEntries = useMemo(
    () => entries.filter((e) => e.staffId === staffId),
    [entries, staffId]
  );

  const monthPrefix = `${yearMonth.year}-${String(yearMonth.month + 1).padStart(2, '0')}`;
  const monthEntries = useMemo(
    () => myEntries.filter((e) => e.workDate.startsWith(monthPrefix)),
    [myEntries, monthPrefix]
  );

  const entryMap = useMemo(() => {
    const map = new Map<string, StaffAttendanceCalendarEntry>();
    monthEntries.forEach((e) => map.set(e.workDate, e));
    return map;
  }, [monthEntries]);

  const counts = useMemo(() => {
    const c = { Present: 0, Absent: 0, 'Half-Day': 0, Regularize: 0, Leave: 0, totalHours: 0 };
    monthEntries.forEach((e) => {
      c[e.dayStatus] = (c[e.dayStatus] || 0) + 1;
      c.totalHours += Number(e.hoursWorked) || 0;
    });
    return c;
  }, [monthEntries]);

  const daysInMonth = new Date(yearMonth.year, yearMonth.month + 1, 0).getDate();
  const firstDayOfWeek = new Date(yearMonth.year, yearMonth.month, 1).getDay(); // 0=Sun
  const monthTitle = new Date(yearMonth.year, yearMonth.month, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    const d = new Date(yearMonth.year, yearMonth.month + delta, 1);
    setYearMonth({ year: d.getFullYear(), month: d.getMonth() });
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqDate || !reason.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitRequest({ workDate: reqDate, requestType: reqType, reason: reason.trim() });
      setReason('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Monthly Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-3 dark:bg-emerald-500/10">
          <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Present</p>
          <p className="mt-1 font-mono text-xl font-black text-emerald-800 dark:text-white">
            {counts.Present}
          </p>
        </div>
        <div className="rounded-xl border border-rose-500/30 bg-rose-50 p-3 dark:bg-rose-500/10">
          <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">Absent</p>
          <p className="mt-1 font-mono text-xl font-black text-rose-800 dark:text-white">
            {counts.Absent}
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-3 dark:bg-amber-500/10">
          <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">Half-Days</p>
          <p className="mt-1 font-mono text-xl font-black text-amber-800 dark:text-white">
            {counts['Half-Day']}
          </p>
        </div>
        <div className="rounded-xl border border-sky-500/30 bg-sky-50 p-3 dark:bg-sky-500/10">
          <p className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">Regularized</p>
          <p className="mt-1 font-mono text-xl font-black text-sky-800 dark:text-white">
            {counts.Regularize}
          </p>
        </div>
        <div className="rounded-xl border border-violet-500/30 bg-violet-50 p-3 dark:bg-violet-500/10">
          <p className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">Leaves</p>
          <p className="mt-1 font-mono text-xl font-black text-violet-800 dark:text-white">
            {counts.Leave}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-zinc-500">
            <Clock className="h-3 w-3 text-amber-500" /> Monthly Hrs
          </p>
          <p className="mt-1 font-mono text-xl font-black text-zinc-900 dark:text-white">
            {counts.totalHours.toFixed(1)}h
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Month Calendar Grid */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-amber-500" />
              <h3 className="text-base font-bold text-zinc-900 dark:text-white">{monthTitle}</h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => shiftMonth(-1)}
                className="rounded-lg border border-zinc-200 p-1.5 hover:border-amber-500 dark:border-zinc-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => shiftMonth(1)}
                className="rounded-lg border border-zinc-200 p-1.5 hover:border-amber-500 dark:border-zinc-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase text-zinc-500">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-20 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/30" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateKey = `${monthPrefix}-${String(dayNum).padStart(2, '0')}`;
              const rec = entryMap.get(dateKey);
              const style = rec ? STATUS_STYLE[rec.dayStatus] : null;

              return (
                <button
                  type="button"
                  key={dateKey}
                  onClick={() => setReqDate(dateKey)}
                  className={`flex h-20 flex-col justify-between rounded-xl border p-1.5 text-left transition hover:border-amber-500 ${
                    style
                      ? style.bg
                      : 'border-zinc-200 bg-zinc-50/70 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300'
                  } ${reqDate === dateKey ? 'ring-2 ring-amber-500' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold">{dayNum}</span>
                    {style && <span className={`h-2 w-2 rounded-full ${style.dot}`} />}
                  </div>
                  {rec ? (
                    <div className="space-y-0.5">
                      <p className="truncate text-[10px] font-extrabold">{rec.dayStatus}</p>
                      <p className="font-mono text-[10px]">
                        {rec.hoursWorked > 0 ? `${rec.hoursWorked}h` : '0h'}
                      </p>
                      {rec.requestStatus === 'Pending' && (
                        <span className="block text-[9px] font-bold uppercase text-amber-600 dark:text-amber-300">
                          Pending
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-[9px] text-zinc-400">—</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Apply Leave / Regularize / Half-Day Form */}
        <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50 lg:col-span-4">
          <h3 className="text-base font-bold text-zinc-900 dark:text-white">
            Apply Leave / Regularize
          </h3>
          <p className="text-xs text-zinc-500">
            Click any date on the calendar or pick below to submit a Leave, Half-Day, or Regularize request to Admin.
          </p>

          <form onSubmit={handleApply} className="space-y-3">
            <div>
              <label className="text-[11px] font-bold uppercase text-zinc-500">Selected Date</label>
              <input
                type="date"
                value={reqDate}
                onChange={(e) => setReqDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-zinc-500">Request Type</label>
              <select
                value={reqType}
                onChange={(e) => setReqType(e.target.value as 'Leave' | 'Regularize' | 'Half-Day')}
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                <option value="Regularize">Regularize Attendance (8h)</option>
                <option value="Leave">Apply Full-Day Leave</option>
                <option value="Half-Day">Apply Half-Day (4h)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase text-zinc-500">Reason</label>
              <textarea
                rows={2}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for leave or regularizing..."
                className="mt-1 w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-zinc-950 hover:bg-amber-400"
            >
              <Send className="h-3.5 w-3.5" />
              Submit to Admin
            </button>
          </form>

          {/* Daily Hours Log List */}
          <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
            <p className="mb-2 text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Recent Daily Hours Log
            </p>
            <div className="max-h-48 space-y-2 overflow-y-auto">
              {monthEntries.map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div>
                    <span className="font-mono font-bold text-zinc-900 dark:text-white">
                      {e.workDate}
                    </span>
                    <span className="ml-2 text-zinc-500">{e.dayStatus}</span>
                    {e.requestStatus === 'Pending' && (
                      <span className="ml-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-300">
                        Pending
                      </span>
                    )}
                  </div>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {e.hoursWorked}h
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
