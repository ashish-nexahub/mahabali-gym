import type { AuditTrailEntry, AuthSession, GymState } from './types';

function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem('mahabali_session');
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

function getCurrentActor(): string {
  const session = getStoredSession();
  if (!session) return 'PUBLIC-GUEST';
  return session?.userId ? `${session.userId} (${session.name})` : 'SYSTEM';
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const session = getStoredSession();
  const actor = getCurrentActor();
  const authHeaders: Record<string, string> = session?.token
    ? { Authorization: `Bearer ${session.token}` }
    : {};

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Actor': actor,
      ...authHeaders,
      ...(options?.headers || {}),
    },
  });
  if (!res.ok) {
    if (res.status === 401 && !url.includes('/auth/login')) {
      localStorage.removeItem('mahabali_session');
    }
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  // CQRS Queries
  getState: () => request<GymState>('/api/queries/gym-state'),
  getAuditTrail: () => request<{ auditTrail: AuditTrailEntry[] }>('/api/queries/audit-trail'),

  // CQRS Commands
  login: (payload: { userId: string; password: string }) =>
    request<{ session: AuthSession }>('/api/commands/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  forgotPassword: (payload: { userId: string; phoneOrEmail: string; newPassword: string }) =>
    request<{ userId: string; role: string; name: string }>(
      '/api/commands/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  registerMember: (payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
    planId: string;
    coachId?: string;
    goal?: string;
    weightKg?: number;
    heightCm?: number;
  }) =>
    request<{ member: GymState['members'][0]; credentials: AuthSession }>(
      '/api/commands/members/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  resetDemo: () => request<GymState>('/api/commands/reset', { method: 'POST' }),

  toggleCheckin: (memberId: string) =>
    request<{ member: { id: string; name: string; checkedIn: boolean } }>(
      `/api/commands/members/${memberId}/checkin`,
      { method: 'POST' }
    ),

  toggleWorkout: (memberId: string, day: string) =>
    request<{ ok: boolean }>(`/api/commands/members/${memberId}/workout-toggle`, {
      method: 'POST',
      body: JSON.stringify({ day }),
    }),

  createMember: (payload: {
    name: string;
    phone: string;
    email?: string;
    password?: string;
    planId: string;
    coachId?: string;
    goal?: string;
  }) =>
    request<{ member: GymState['members'][0] }>('/api/commands/members/register', {
      method: 'POST',
      body: JSON.stringify({ ...payload, password: payload.password || 'pass123' }),
    }),

  completeOnboarding: (
    memberId: string,
    payload: {
      emergencyContactName: string;
      emergencyContactPhone: string;
      aadhaarNo: string;
      address: string;
      weightKg: number;
      heightCm: number;
      restingBpm: number;
      signedName: string;
    }
  ) =>
    request<{ memberId: string; onboardingComplete: boolean }>(
      `/api/commands/members/${memberId}/onboarding`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  requestMaterialRequirement: (payload: {
    itemName: string;
    category: string;
    quantity: string;
    urgency: string;
    notes: string;
    requestedBy: string;
  }) =>
    request<{ requirement: GymState['materialRequirements'][0] }>(
      '/api/commands/housekeeping/requirements',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  updateMaterialRequirementStatus: (id: string, status: string) =>
    request<{ requirement: GymState['materialRequirements'][0] }>(
      `/api/commands/housekeeping/requirements/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    ),

  submitAttendanceRequest: (
    staffId: string,
    payload: { workDate: string; requestType: string; reason: string }
  ) =>
    request<{ calendarEntry: GymState['staffAttendanceCalendar'][0] }>(
      `/api/commands/staff/${staffId}/attendance-request`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  reviewAttendanceRequest: (calendarId: string, decision: 'Approved' | 'Rejected') =>
    request<{ calendarEntry: GymState['staffAttendanceCalendar'][0] }>(
      `/api/commands/staff/attendance-requests/${calendarId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ decision }),
      }
    ),

  updateMember: (id: string, payload: Record<string, unknown>) =>
    request<{ ok: boolean }>(`/api/commands/members/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  checkoutPayment: (payload: {
    memberId?: string;
    memberName?: string;
    memberPhone?: string;
    memberEmail?: string;
    password?: string;
    planId: string;
    gatewayId: string;
    methodDetail?: string;
    customAmount?: number;
    itemLabel?: string;
  }) =>
    request<{
      transaction: GymState['transactions'][0];
      member: GymState['members'][0] | null;
      credentials?: AuthSession | null;
    }>('/api/commands/payments/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateGateway: (id: string, payload: Record<string, unknown>) =>
    request<{ gateway: GymState['gateways'][0] }>(`/api/commands/gateways/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  createStaff: (payload: {
    role: 'coach' | 'housekeeping';
    name: string;
    title?: string;
    phone?: string;
    shift?: string;
    specialty?: string;
    baseSalary?: number;
    password?: string;
  }) =>
    request<{ staff: GymState['staff'][0] }>('/api/commands/staff', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  punchStaff: (
    id: string,
    payload: { latitude: number; longitude: number; locationLabel: string }
  ) =>
    request<{
      punchLog: GymState['staffPunchLogs'][0];
    }>(`/api/commands/staff/${id}/punch`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  generateSalarySlip: (payload: {
    staffId: string;
    month: string;
    bonusOrCommission?: number;
    deductions?: number;
    paymentMode?: string;
  }) =>
    request<{ slip: GymState['salarySlips'][0] }>('/api/commands/salary-slips', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  toggleHousekeepingTask: (id: string) =>
    request<{ task: GymState['housekeepingTasks'][0] }>(
      `/api/commands/housekeeping/tasks/${id}/toggle`,
      { method: 'POST' }
    ),

  createHousekeepingTask: (payload: {
    zone: string;
    task: string;
    assignedTo: string;
    shiftSlot: string;
    priority: string;
  }) =>
    request<{ task: GymState['housekeepingTasks'][0] }>('/api/commands/housekeeping/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  reportMaintenanceIssue: (payload: {
    zone: string;
    equipment: string;
    description: string;
    severity: string;
    reportedBy: string;
    estimatedCost?: number;
  }) =>
    request<{ issue: GymState['maintenanceIssues'][0] }>(
      '/api/commands/housekeeping/issues',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  updateMaintenanceIssue: (id: string, status: string) =>
    request<{ issue: GymState['maintenanceIssues'][0] }>(
      `/api/commands/housekeeping/issues/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    ),

  createNotification: (payload: {
    title: string;
    message: string;
    severity: string;
    audience: string;
  }) =>
    request<{ notification: GymState['notifications'][0] }>('/api/commands/notifications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  markNotificationsRead: (id?: string) =>
    request<{ ok: boolean }>('/api/commands/notifications/mark-read', {
      method: 'POST',
      body: JSON.stringify({ id }),
    }),

  savePlan: (payload: {
    id?: string;
    name: string;
    durationDays: number;
    price: number;
    badge: string;
    description: string;
    features: string[] | string;
    isRecommended: boolean;
  }) =>
    request<{ plan: GymState['plans'][0] }>('/api/commands/plans/save', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deletePlan: (planId: string) =>
    request<{ deletedId: string }>(`/api/commands/plans/${planId}`, {
      method: 'DELETE',
    }),

  raiseItTicket: (payload: {
    title: string;
    category: string;
    priority: string;
    description: string;
    raisedById: string;
    raisedByName: string;
    raisedByRole: string;
  }) =>
    request<{ ticket: GymState['itSupportTickets'][0] }>('/api/commands/it-support/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateItTicket: (ticketId: string, payload: { status: string; resolutionNote?: string }) =>
    request<{ ticket: GymState['itSupportTickets'][0] }>(
      `/api/commands/it-support/tickets/${ticketId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),

  updateGeofenceSettings: (payload: {
    lat: number;
    lng: number;
    geofenceRadiusMeters: number;
  }) =>
    request<{ gymInfo: { coords: { lat: number; lng: number }; geofenceRadiusMeters: number } }>(
      '/api/commands/gym/geofence',
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),

  setStaffOpenLocation: (staffId: string, openLocationAllowed: boolean) =>
    request<{ staff: { id: string; name: string; openLocationAllowed: boolean } }>(
      `/api/commands/staff/${staffId}/open-location`,
      {
        method: 'PATCH',
        body: JSON.stringify({ openLocationAllowed }),
      }
    ),

  addExpense: (payload: {
    expenseDate: string;
    category: string;
    title: string;
    vendor?: string;
    invoiceRef?: string;
    baseAmount: number;
    gstInputAmount?: number;
    paymentMode: string;
    notes?: string;
  }) =>
    request<{ expense: GymState['expenses'][0] }>('/api/commands/expenses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteExpense: (expenseId: string) =>
    request<{ deletedId: string }>(`/api/commands/expenses/${expenseId}`, {
      method: 'DELETE',
    }),

  updateTransactionStatus: (transactionId: string, status: 'Captured' | 'Pending' | 'Refunded') =>
    request<{ transaction: { id: string; status: string } }>(
      `/api/commands/transactions/${transactionId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    ),

  restoreSoftDeletedRecord: (entityType: string, recordId: string) =>
    request<{ entityType: string; recordId: string; restoredBy: string }>(
      '/api/commands/audit/restore',
      {
        method: 'POST',
        body: JSON.stringify({ entityType, recordId }),
      }
    ),

  analyzeChat: (payload: { prompt: string; userId?: string; role?: string; userName?: string }) =>
    request<{ answer: string; intent: string; confidenceLevel: number }>('/api/chat/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
