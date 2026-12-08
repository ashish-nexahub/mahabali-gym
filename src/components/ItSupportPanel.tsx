import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Headphones,
  PlusCircle,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { ItSupportTicket, SlipPayload } from '../types';

interface ItSupportPanelProps {
  tickets: ItSupportTicket[];
  currentUserId: string;
  currentUserName: string;
  currentUserRole: 'coach' | 'housekeeping' | 'admin';
  onRaiseTicket: (payload: {
    title: string;
    category: string;
    priority: string;
    description: string;
    raisedById: string;
    raisedByName: string;
    raisedByRole: string;
  }) => Promise<void>;
  onUpdateTicket?: (
    ticketId: string,
    payload: { status: string; resolutionNote?: string }
  ) => Promise<void>;
  onOpenSlip: (slip: SlipPayload) => void;
}

const CATEGORIES = [
  'Portal / Login Issue',
  'Payment Gateway / Receipt',
  'Biometric / GPS Attendance',
  'SQL Server / Data Sync',
  'Hardware / Kiosk / Printer',
  'Excel Export / Reports',
  'Other',
];

const PRIORITIES: ItSupportTicket['priority'][] = ['Critical', 'High', 'Medium', 'Low'];

const STATUSES: ItSupportTicket['status'][] = [
  'Open',
  'In Review by NexaHub',
  'Resolved',
];

export const ItSupportPanel: React.FC<ItSupportPanelProps> = ({
  tickets,
  currentUserId,
  currentUserName,
  currentUserRole,
  onRaiseTicket,
  onUpdateTicket,
  onOpenSlip,
}) => {
  const isAdmin = currentUserRole === 'admin';
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState<ItSupportTicket['priority']>('High');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'ALL' | ItSupportTicket['status']>('ALL');
  const [scopeFilter, setScopeFilter] = useState<'mine' | 'all'>(isAdmin ? 'all' : 'mine');

  // Admin inline editing drafts for resolution note + status
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const visibleTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (scopeFilter === 'mine' && t.raisedById !== currentUserId) return false;
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      return true;
    });
  }, [tickets, scopeFilter, statusFilter, currentUserId]);

  const counts = useMemo(() => {
    const base = scopeFilter === 'mine' ? tickets.filter((t) => t.raisedById === currentUserId) : tickets;
    return {
      total: base.length,
      open: base.filter((t) => t.status === 'Open').length,
      review: base.filter((t) => t.status === 'In Review by NexaHub').length,
      resolved: base.filter((t) => t.status === 'Resolved').length,
    };
  }, [tickets, scopeFilter, currentUserId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      await onRaiseTicket({
        title: title.trim(),
        category,
        priority,
        description: description.trim(),
        raisedById: currentUserId,
        raisedByName: currentUserName,
        raisedByRole:
          currentUserRole === 'admin'
            ? 'Admin'
            : currentUserRole === 'coach'
              ? 'Coach'
              : 'Housekeeping',
      });
      setTitle('');
      setDescription('');
      setPriority('High');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminStatusChange = async (
    ticket: ItSupportTicket,
    newStatus: ItSupportTicket['status']
  ) => {
    if (!onUpdateTicket) return;
    setUpdatingId(ticket.id);
    try {
      const note =
        noteDrafts[ticket.id] !== undefined
          ? noteDrafts[ticket.id]
          : ticket.resolutionNote;
      await onUpdateTicket(ticket.id, { status: newStatus, resolutionNote: note });
    } finally {
      setUpdatingId(null);
    }
  };

  const priorityBadge = (p: ItSupportTicket['priority']) => {
    if (p === 'Critical') {
      return 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30';
    }
    if (p === 'High') {
      return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
    }
    if (p === 'Medium') {
      return 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  };

  const statusBadge = (s: ItSupportTicket['status']) => {
    if (s === 'Resolved') {
      return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    }
    if (s === 'In Review by NexaHub') {
      return 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30';
    }
    return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg dark:border-indigo-500/30">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30">
              <Headphones className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight">
                  NexaHub IT Support Desk
                </h2>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                  24/7 Escalation Active
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Raise software, payment gateway, biometric/GPS attendance, SQL sync, or hardware issues directly to NexaHub engineering. Every ticket generates an auditable NXH reference & printable slip.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-white/10 px-3 py-2">
              <div className="text-lg font-extrabold text-amber-300">{counts.open}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-300">Open</div>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2">
              <div className="text-lg font-extrabold text-indigo-300">{counts.review}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-300">NexaHub Review</div>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2">
              <div className="text-lg font-extrabold text-emerald-300">{counts.resolved}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-300">Resolved</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Raise Ticket Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <PlusCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Raise Issue to NexaHub
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Submitting as {currentUserName} ({currentUserId})
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Issue Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Biometric gate scanner timeout at Reception"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ItSupportTicket['priority'])}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Detailed Issue Description *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe steps, error message, screen/tab affected, and urgency..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !title.trim() || !description.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Generating NexaHub Ticket...' : 'Generate Ticket & Raise to NexaHub'}
          </button>
        </form>

        {/* Right: Ticket History & Admin Controls */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                NexaHub IT Ticket Queue ({visibleTickets.length})
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Escalated to NexaHub Technical Support
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setScopeFilter('mine')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    scopeFilter === 'mine'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  My Tickets
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter('all')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    scopeFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  All Gym Tickets
                </button>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="ALL">All Statuses</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {visibleTickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              No NexaHub IT Support tickets match the current filter.
            </div>
          ) : (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {visibleTickets.map((t) => {
                const draftNote =
                  noteDrafts[t.id] !== undefined ? noteDrafts[t.id] : t.resolutionNote;
                return (
                  <div
                    key={t.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-400 dark:bg-amber-500/20 dark:text-amber-300">
                            {t.id}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${priorityBadge(t.priority)}`}
                          >
                            {t.priority}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadge(t.status)}`}
                          >
                            {t.status === 'Resolved' ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : t.status === 'In Review by NexaHub' ? (
                              <Clock className="h-3 w-3" />
                            ) : (
                              <AlertTriangle className="h-3 w-3" />
                            )}
                            {t.status}
                          </span>
                        </div>
                        <h4 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                          {t.title}
                        </h4>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {t.category} • Raised by {t.raisedByName} ({t.raisedByRole} • {t.raisedById}) • {t.createdAt}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenSlip({ type: 'itsupport', ticket: t })}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-amber-400 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-500 dark:hover:text-amber-300"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Ticket Slip
                      </button>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {t.description}
                    </p>

                    {t.resolutionNote && !isAdmin && (
                      <div className="mt-2.5 rounded-lg border border-indigo-200/80 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200">
                        <span className="font-semibold">NexaHub / Admin Note: </span>
                        {t.resolutionNote}
                      </div>
                    )}

                    {isAdmin && onUpdateTicket && (
                      <div className="mt-3 flex flex-col gap-2 border-t border-slate-200/80 pt-3 sm:flex-row sm:items-center dark:border-slate-800">
                        <input
                          type="text"
                          value={draftNote}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                          }
                          placeholder="Add NexaHub / Admin resolution note..."
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                        <div className="flex items-center gap-1.5">
                          <select
                            value={t.status}
                            disabled={updatingId === t.id}
                            onChange={(e) =>
                              handleAdminStatusChange(
                                t,
                                e.target.value as ItSupportTicket['status']
                              )
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={updatingId === t.id}
                            onClick={() => handleAdminStatusChange(t, t.status)}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
