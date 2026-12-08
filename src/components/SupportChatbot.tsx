import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Headphones,
  MessageCircle,
  Send,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { AuthSession, GymState, PortalRole } from '../types';

interface SupportChatbotProps {
  role: PortalRole;
  session: AuthSession | null;
  state: GymState;
  onNavigateToItSupport?: () => void;
  onOpenAuthModal?: (mode: 'login' | 'register') => void;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
  action?: 'it-support' | 'register' | 'login';
}

const nowTime = () =>
  new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

export const SupportChatbot: React.FC<SupportChatbotProps> = ({
  role,
  session,
  state,
  onNavigateToItSupport,
  onOpenAuthModal,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const activeMember = useMemo(() => {
    if (role === 'member' && session) {
      return state.members.find((m) => m.id === session.userId) || null;
    }
    return null;
  }, [role, session, state.members]);

  const activeStaff = useMemo(() => {
    if ((role === 'coach' || role === 'housekeeping') && session) {
      return state.staff.find((s) => s.id === session.userId) || null;
    }
    return null;
  }, [role, session, state.staff]);

  const greetingText = useMemo(() => {
    const userName = session?.name ? `, ${session.name}` : '';
    if (role === 'member' && activeMember) {
      return `Namaste${userName}! I'm Mahabali 24/7 Assistant. Your ${activeMember.planName} (${activeMember.status}) is active through ${activeMember.expiryDate}. Ask me about your pass, Week-1 plan, coach, renewals, or gym hours.`;
    }
    if (role === 'coach') {
      return `Namaste${userName}! I'm your 24/7 Coach Assistant. Ask me about GPS punch-in, monthly attendance/leaves, payment slips, assigned members, or raising an IT ticket to NexaHub.`;
    }
    if (role === 'housekeeping') {
      return `Namaste${userName}! I'm your 24/7 Operations Assistant. Ask me about checklist zones, material requirement requests, attendance/leaves, or raising an IT ticket to NexaHub.`;
    }
    if (role === 'admin') {
      return `Welcome Admin${userName}! I'm your 24/7 Command Assistant. Ask me about today's revenue, check-ins, plan management (max 4 plans), Excel reports, or NexaHub IT Support tickets.`;
    }
    return `Namaste! Welcome to ${state.gymInfo.name} 24/7 Assistant. Ask me about membership plans & pricing, gym timings, registration, Week-1 beginner guide, or phone login.`;
  }, [role, session?.name, activeMember, state.gymInfo.name]);

  // Reset welcome message when user role or logged-in account changes
  useEffect(() => {
    setMessages([
      {
        id: `bot-init-${role}-${session?.userId || 'guest'}`,
        sender: 'bot',
        text: greetingText,
        time: nowTime(),
      },
    ]);
  }, [role, session?.userId, greetingText]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const quickPrompts = useMemo(() => {
    if (role === 'public') {
      return [
        'Plans & Pricing',
        'Gym Timings & Address',
        'How to Join?',
        'Phone Login & Password',
      ];
    }
    if (role === 'member') {
      return [
        'My Expiry & Status',
        'Coach & Week-1 Guide',
        'Gym Timings',
        'Contact Front Desk',
      ];
    }
    if (role === 'coach' || role === 'housekeeping') {
      return [
        'Raise IT Ticket to NexaHub',
        'GPS Punch & Monthly Hours',
        'Salary Slip & Leaves',
        'Open IT Support Tickets',
      ];
    }
    return [
      'Today Gym Summary',
      'Raise IT Ticket to NexaHub',
      'Plan Limit (Max 4)',
      'Excel Reports Help',
    ];
  }, [role]);

  const generateReply = (query: string): Omit<ChatMessage, 'id' | 'time' | 'sender'> => {
    const q = query.toLowerCase().trim();

    // Staff & Admin IT Support / NexaHub escalation
    if (
      q.includes('it ') ||
      q.includes('it support') ||
      q.includes('nexahub') ||
      q.includes('ticket') ||
      q.includes('bug') ||
      q.includes('error') ||
      q.includes('issue') ||
      q.includes('printer') ||
      q.includes('software') ||
      q.includes('server')
    ) {
      const openCount = state.itSupportTickets.filter((t) => t.status !== 'Resolved').length;
      if (role === 'coach' || role === 'housekeeping' || role === 'admin') {
        return {
          text: `NexaHub IT Support Desk is active 24/7. Currently ${openCount} ticket(s) are Open or In Review by NexaHub. You can raise a priority IT ticket (NXH-XXXX) directly from the "IT Support (NexaHub)" tab in your portal.`,
          action: onNavigateToItSupport ? 'it-support' : undefined,
        };
      }
      return {
        text: `For app or login issues, try refreshing or resetting via "Forgot Password". Our technical partner NexaHub monitors the platform 24/7 — you can also call the front desk at ${state.gymInfo.phone} or email ${state.gymInfo.email}.`,
      };
    }

    // Plans & pricing
    if (
      q.includes('plan') ||
      q.includes('price') ||
      q.includes('cost') ||
      q.includes('fee') ||
      q.includes('package') ||
      q.includes('membership')
    ) {
      const list = state.plans
        .map(
          (p) =>
            `• ${p.name}${p.isRecommended ? ' (Most Recommended)' : ''}: ₹${p.price.toLocaleString('en-IN')} / ${p.durationDays} days`
        )
        .join('\n');
      if (role === 'admin') {
        return {
          text: `Active Packages (${state.plans.length}/4 max capacity):\n${list}\n\nManage names, prices, and Most Recommended tags in Admin -> Plans & Pricing.`,
        };
      }
      return {
        text: `Here are our live Mahabali Gym membership plans:\n${list}\n\nNote: 18% GST applies at checkout.`,
        action: role === 'public' && onOpenAuthModal ? 'register' : undefined,
      };
    }

    // Registration / how to join / onboarding
    if (q.includes('join') || q.includes('register') || q.includes('admission') || q.includes('signup')) {
      return {
        text: `Joining is quick:\n1. Click "New Member Join" (phone defaults to +91, editable) and create your password.\n2. Complete admission payment to receive your unique MEM-XXXX ID & Receipt.\n3. Fill Personal Details, Resting BPM, and sign the Health Declaration & Terms.\n4. Start immediately with your Week-1 Beginner Guide — the Admin assigns your dedicated Coach after week 1!`,
        action: role === 'public' && onOpenAuthModal ? 'register' : undefined,
      };
    }

    // Login / phone / forgot password
    if (q.includes('login') || q.includes('password') || q.includes('phone') || q.includes('forgot')) {
      return {
        text: `All users (Members, Coaches, Housekeeping, Admin) can sign in using their User ID (e.g. MEM-1001) OR their 10-digit phone number (no need to type +91), plus password. Use "Forgot Password" on the Login screen to reset your password anytime.`,
        action: role === 'public' && onOpenAuthModal ? 'login' : undefined,
      };
    }

    // Timings & Location
    if (
      q.includes('timing') ||
      q.includes('time') ||
      q.includes('open') ||
      q.includes('hour') ||
      q.includes('address') ||
      q.includes('location') ||
      q.includes('contact') ||
      q.includes('desk')
    ) {
      return {
        text: `${state.gymInfo.name} is open daily 5:30 AM – 10:30 PM (24/7 digital portal & chat support).\nAddress: ${state.gymInfo.address}\nPhone: ${state.gymInfo.phone}\nEmail: ${state.gymInfo.email}`,
      };
    }

    // Member-specific queries
    if (role === 'member' && activeMember) {
      if (q.includes('expiry') || q.includes('valid') || q.includes('status') || q.includes('pass') || q.includes('renew')) {
        return {
          text: `Member ID: ${activeMember.id}\nPlan: ${activeMember.planName} (${activeMember.status})\nJoined: ${activeMember.joinDate}\nExpiry: ${activeMember.expiryDate}\nCheck-ins: ${activeMember.totalCheckins} (Streak: ${activeMember.streakDays} days). You can view/print your Digital Pass from the Overview tab.`,
        };
      }
      if (q.includes('coach') || q.includes('week') || q.includes('workout') || q.includes('guide') || q.includes('diet')) {
        const coachLabel =
          activeMember.coachName && activeMember.coachName !== 'Pending Assignment'
            ? `Your assigned coach is ${activeMember.coachName}.`
            : 'Your coach will be assigned by the Admin after your first week of onboarding.';
        return {
          text: `${coachLabel}\nGoal: ${activeMember.goal}\nDiet target: ${activeMember.dietPlan.calories} kcal (${activeMember.dietPlan.proteinG}g protein).\nCheck the "Week-1 & Plan" tab for your daily routine!`,
        };
      }
    }

    // Coach / Housekeeping queries
    if (role === 'coach' || role === 'housekeeping') {
      if (q.includes('punch') || q.includes('gps') || q.includes('calendar') || q.includes('leave') || q.includes('regularize') || q.includes('hour')) {
        return {
          text: `Use the GPS Punch-In / Punch-Out card in your portal to verify your gym coordinates and log daily hours. Open the "Monthly Calendar" tab to inspect Present, Absent, Half-Day, Leave, or Regularize entries and submit new Leave/Regularization requests to Admin.`,
        };
      }
      if (q.includes('salary') || q.includes('slip') || q.includes('pay')) {
        const slips = state.salarySlips.filter((s) => s.staffId === session?.userId);
        const latest = slips[0];
        return {
          text: latest
            ? `Your latest salary slip (${latest.month}) is ₹${latest.netPay.toLocaleString('en-IN')} (${latest.status}). Open the Payslips tab to print or download it.`
            : `Your monthly salary breakdown (${activeStaff ? `Base ₹${activeStaff.baseSalary.toLocaleString('en-IN')}` : 'viewable in Payslips'}) is available in the Salary / Payslips tab.`,
        };
      }
      if (q.includes('material') || q.includes('requirement') || q.includes('cleaning')) {
        return {
          text: `Go to the "Material Requirements" tab in the Housekeeping Portal to raise supply requests directly to Admin and track Approved / Ordered / Delivered status.`,
        };
      }
    }

    // Admin queries
    if (role === 'admin') {
      if (q.includes('summary') || q.includes('today') || q.includes('revenue') || q.includes('occupancy') || q.includes('excel') || q.includes('report')) {
        const totalRevenue = state.transactions
          .filter((t) => t.status === 'Captured')
          .reduce((acc, t) => acc + t.amount, 0);
        const checkedIn = state.members.filter((m) => m.checkedIn).length;
        const staffOnDuty = state.staff.filter((s) => s.onDuty).length;
        const pendingReq = state.materialRequirements.filter((r) => r.status === 'Pending').length;
        const openIt = state.itSupportTickets.filter((t) => t.status !== 'Resolved').length;
        return {
          text: `Live Gym Snapshot:\n• Active Floor Occupancy: ${checkedIn} member(s) checked in\n• Staff On Duty: ${staffOnDuty}/${state.staff.length}\n• Captured Revenue: ₹${totalRevenue.toLocaleString('en-IN')}\n• Pending Material Requests: ${pendingReq}\n• Open NexaHub IT Tickets: ${openIt}\n\nExcel (.xlsx/.csv) exports are ready in Admin -> Reports & Excel.`,
        };
      }
    }

    // Fallback smart response
    return {
      text: `I'm here 24/7! You can ask me about:\n• Plans & pricing (${state.plans.length} active packages)\n• Registration, Week-1 guide & phone login\n• Gym timings & contact (${state.gymInfo.phone})${
        role === 'coach' || role === 'housekeeping' || role === 'admin'
          ? '\n• Attendance, payslips & raising IT Support tickets to NexaHub'
          : ''
      }`,
      action:
        role === 'coach' || role === 'housekeeping' || role === 'admin'
          ? onNavigateToItSupport
            ? 'it-support'
            : undefined
          : undefined,
    };
  };

  const handleSend = (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      time: nowTime(),
    };
    const reply = generateReply(trimmed);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      time: nowTime(),
      action: reply.action,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!textOverride) setInput('');
  };

  const isStaffOrAdmin = role === 'coach' || role === 'housekeeping' || role === 'admin';

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 flex h-[480px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  <span>Mahabali 24/7 Support</span>
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-300" />
                </div>
                <p className="text-[11px] text-amber-100">
                  Always Online • Powered by NexaHub
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close 24/7 Chatbot"
              className="rounded-lg p-1.5 text-white/90 transition hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Quick IT escalation bar for Staff & Admin */}
          {isStaffOrAdmin && onNavigateToItSupport && (
            <div className="flex items-center justify-between border-b border-amber-200/70 bg-amber-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/80">
              <span className="flex items-center gap-1.5 font-medium text-amber-900 dark:text-amber-300">
                <Headphones className="h-3.5 w-3.5" />
                Facing a technical issue?
              </span>
              <button
                type="button"
                onClick={() => {
                  onNavigateToItSupport();
                  setOpen(false);
                }}
                className="rounded-md bg-amber-600 px-2.5 py-1 font-semibold text-white transition hover:bg-amber-700"
              >
                NexaHub IT Ticket
              </button>
            </div>
          )}

          {/* Message Feed */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3.5 dark:bg-slate-950/60"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-2 ${
                  m.sender === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${
                    m.sender === 'user'
                      ? 'bg-slate-800 text-white dark:bg-amber-500 dark:text-slate-950'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                  }`}
                >
                  {m.sender === 'user' ? (
                    <User className="h-3.5 w-3.5" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                </div>
                <div
                  className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                    m.sender === 'user'
                      ? 'rounded-tr-sm bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                      : 'rounded-tl-sm border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.action === 'it-support' && onNavigateToItSupport && (
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateToItSupport();
                        setOpen(false);
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-amber-700"
                    >
                      <Wrench className="h-3 w-3" />
                      Open NexaHub IT Support
                    </button>
                  )}
                  {m.action === 'register' && onOpenAuthModal && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAuthModal('register');
                        setOpen(false);
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-amber-700"
                    >
                      New Member Join
                    </button>
                  )}
                  {m.action === 'login' && onOpenAuthModal && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAuthModal('login');
                        setOpen(false);
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-700 dark:bg-amber-500 dark:text-slate-950"
                    >
                      Open Login
                    </button>
                  )}
                  <div
                    className={`mt-1 text-[10px] ${
                      m.sender === 'user'
                        ? 'text-slate-300 dark:text-slate-800'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {m.time}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
            {quickPrompts.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-500 dark:hover:text-amber-300"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything 24/7..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white transition hover:bg-amber-700 disabled:opacity-50"
              disabled={!input.trim()}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-amber-500/25 transition hover:scale-105 hover:shadow-amber-500/40"
      >
        <div className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
          {open ? <X className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-orange-600 bg-emerald-400" />
        </div>
        <span>24/7 Support Chat</span>
      </button>
    </div>
  );
};
