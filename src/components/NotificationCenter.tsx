import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Info,
  Megaphone,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import type { NotificationItem, PortalRole } from '../types';

interface NotificationCenterProps {
  open: boolean;
  notifications: NotificationItem[];
  currentRole: PortalRole;
  loggedUserId?: string;
  onClose: () => void;
  onMarkRead: (id?: string) => void;
  onBroadcast: (payload: {
    title: string;
    message: string;
    severity: string;
    audience: string;
  }) => Promise<void>;
}

export function filterNotificationsForUser(
  notifications: NotificationItem[],
  role: PortalRole,
  userId?: string
): NotificationItem[] {
  if (role === 'public') return [];
  if (role === 'admin') return notifications;
  if (role === 'member') {
    return notifications.filter(
      (n) =>
        (n.targetUserId && userId && n.targetUserId.toUpperCase() === userId.toUpperCase()) ||
        (!n.targetUserId && n.audience === 'all')
    );
  }
  // coach or housekeeping
  return notifications.filter(
    (n) =>
      n.audience === role ||
      (n.audience === 'all' && !n.targetUserId) ||
      (n.targetUserId && userId && n.targetUserId.toUpperCase() === userId.toUpperCase())
  );
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  open,
  notifications,
  currentRole,
  loggedUserId,
  onClose,
  onMarkRead,
  onBroadcast,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('all');
  const [showCompose, setShowCompose] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState('info');
  const [audience, setAudience] = useState('all');

  const scoped = filterNotificationsForUser(notifications, currentRole, loggedUserId);

  const visible = scoped.filter((n) => {
    if (filter === 'unread' && n.read) return false;
    if (filter === 'critical' && n.severity !== 'critical' && n.severity !== 'warning') return false;
    return true;
  });

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    await onBroadcast({ title: title.trim(), message: message.trim(), severity, audience });
    setTitle('');
    setMessage('');
    setShowCompose(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                    My Alerts &amp; Notifications
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {currentRole === 'member' ? `Personal feed (${loggedUserId})` : 'Live operations alerts'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800/80">
              <div className="flex gap-1.5">
                {(['all', 'unread', 'critical'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition ${
                      filter === f
                        ? 'bg-amber-500 text-zinc-950'
                        : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onMarkRead()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 transition hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark read
                </button>
                {currentRole === 'admin' && (
                  <button
                    onClick={() => setShowCompose((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-amber-300"
                  >
                    <Megaphone className="h-3.5 w-3.5" />
                    Broadcast
                  </button>
                )}
              </div>
            </div>

            {showCompose && currentRole === 'admin' && (
              <form
                onSubmit={handleSend}
                className="space-y-2.5 border-b border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <input
                  type="text"
                  placeholder="Alert Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <textarea
                  rows={2}
                  placeholder="Broadcast message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="all">All Gym Users</option>
                    <option value="coach">Coaches</option>
                    <option value="housekeeping">Housekeeping</option>
                    <option value="admin">Admins Only</option>
                  </select>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="info">Info</option>
                    <option value="warning">Warning</option>
                    <option value="critical">Critical</option>
                    <option value="success">Success</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send Instant Alert
                </button>
              </form>
            )}

            <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
              {visible.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center text-zinc-500">
                  <Bell className="mb-2 h-8 w-8 opacity-40" />
                  <p className="text-sm font-semibold">All caught up!</p>
                  <p className="text-xs">No alerts for your account.</p>
                </div>
              ) : (
                visible.map((n) => {
                  const Icon =
                    n.severity === 'critical'
                      ? ShieldAlert
                      : n.severity === 'warning'
                        ? AlertTriangle
                        : n.severity === 'success'
                          ? Sparkles
                          : Info;
                  const badgeColor =
                    n.severity === 'critical'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                      : n.severity === 'warning'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                        : n.severity === 'success'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                          : 'border-sky-500/30 bg-sky-500/10 text-sky-500';

                  return (
                    <motion.div
                      key={n.id}
                      layout
                      onClick={() => !n.read && onMarkRead(n.id)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition ${
                        n.read
                          ? 'border-zinc-200 bg-zinc-50 opacity-75 dark:border-zinc-800/70 dark:bg-zinc-900/30'
                          : 'border-amber-500/40 bg-amber-50/40 shadow-sm dark:bg-zinc-900/90'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 rounded-lg border p-1.5 ${badgeColor}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-zinc-900 dark:text-white">
                              {n.title}
                            </span>
                            {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {n.message}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-500">
                            <span className="uppercase tracking-wider">
                              {n.targetUserId ? `Account: ${n.targetUserId}` : `Target: ${n.audience}`}
                            </span>
                            <span>
                              {new Date(n.createdAt).toLocaleTimeString('en-IN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
