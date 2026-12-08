export type PortalRole = 'public' | 'member' | 'coach' | 'housekeeping' | 'admin';

export interface GymInfo {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  maxCapacity: number;
  currentOccupancy: number;
  coords?: { lat: number; lng: number };
  geofenceRadiusMeters?: number;
}

export interface AuthSession {
  role: Exclude<PortalRole, 'public'>;
  userId: string;
  name: string;
  email?: string;
  phone?: string;
  token?: string;
  expiresAtUtc?: string;
}

export interface Plan {
  id: string;
  name: string;
  durationDays: number;
  price: number;
  badge: string;
  description: string;
  features: string[];
  isRecommended?: boolean;
}

export interface Staff {
  id: string;
  role: 'coach' | 'housekeeping';
  name: string;
  title: string;
  phone: string;
  email: string;
  shift: string;
  specialty: string;
  experienceYears: number;
  rating: number;
  baseSalary: number;
  commission: number;
  deductions: number;
  onDuty: boolean;
  sessionsCompletedMonth: number;
  avatarInitials: string;
  openLocationAllowed?: boolean;
}

export interface WorkoutItem {
  day: string;
  focus: string;
  exercises: string;
  completed: boolean;
}

export interface DietPlan {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  notes: string;
}

export interface PersonalRecord {
  lift: string;
  value: string;
  date: string;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  email: string;
  planId: string;
  planName: string;
  status: 'Active' | 'Expiring Soon' | 'Overdue' | 'Frozen';
  joinDate: string;
  expiryDate: string;
  coachId: string;
  coachName: string;
  checkedIn: boolean;
  streakDays: number;
  totalCheckins: number;
  goal: string;
  weightKg: number | null;
  heightCm: number | null;
  bodyFatPct: number | null;
  qrToken: string;
  workoutPlan: WorkoutItem[];
  dietPlan: DietPlan;
  prs: PersonalRecord[];
  onboardingComplete?: boolean;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  aadhaarNo?: string;
  address?: string;
  restingBpm?: number | null;
  healthDeclarationAccepted?: boolean;
  termsAccepted?: boolean;
  signedName?: string;
}

export interface Transaction {
  id: string;
  receiptNo: string;
  memberId: string;
  memberName: string;
  item: string;
  gateway: string;
  methodDetail: string;
  baseAmount: number;
  gstAmount: number;
  amount: number;
  status: 'Captured' | 'Pending' | 'Refunded';
  createdAt: string;
}

export interface SalarySlip {
  id: string;
  staffId: string;
  staffName: string;
  role: 'coach' | 'housekeeping';
  month: string;
  basePay: number;
  bonusOrCommission: number;
  deductions: number;
  netPay: number;
  status: 'Paid' | 'Pending';
  paidAt: string;
  paymentMode: string;
}

export interface HousekeepingTask {
  id: string;
  zone: string;
  task: string;
  assignedTo: string;
  shiftSlot: string;
  priority: 'Critical' | 'High' | 'Medium';
  completed: boolean;
  lastUpdated: string;
}

export interface MaintenanceIssue {
  id: string;
  zone: string;
  equipment: string;
  description: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  reportedBy: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  estimatedCost: number;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: 'critical' | 'warning' | 'success' | 'info';
  audience: 'all' | 'admin' | 'member' | 'coach' | 'housekeeping';
  targetUserId?: string | null;
  read: boolean;
  createdAt: string;
}

export interface GatewayConfig {
  id: string;
  name: string;
  subtitle: string;
  enabled: boolean;
  mode: 'LIVE' | 'TEST' | 'COUNTER';
  feePercent: number;
  merchantId: string;
  vpa: string;
  settlementCycle: string;
}

export interface AttendanceLog {
  id: string;
  memberId: string;
  memberName: string;
  type: 'Check-In' | 'Check-Out';
  date?: string;
  time: string;
  zone: string;
}

export interface StaffPunchLog {
  id: string;
  staffId: string;
  staffName: string;
  role: 'coach' | 'housekeeping';
  action: 'Punch-In' | 'Punch-Out';
  date: string;
  time: string;
  latitude: number;
  longitude: number;
  locationLabel: string;
}

export interface MaterialRequirement {
  id: string;
  itemName: string;
  category: string;
  quantity: string;
  urgency: 'Urgent' | 'High' | 'Normal';
  notes: string;
  requestedBy: string;
  status: 'Pending' | 'Approved' | 'Ordered' | 'Delivered';
  createdAt: string;
}

export interface StaffAttendanceCalendarEntry {
  id: string;
  staffId: string;
  staffName: string;
  role: 'coach' | 'housekeeping';
  workDate: string;
  dayStatus: 'Present' | 'Absent' | 'Half-Day' | 'Regularize' | 'Leave';
  punchInTime: string | null;
  punchOutTime: string | null;
  hoursWorked: number;
  requestType: 'None' | 'Leave' | 'Regularize' | 'Half-Day';
  requestStatus: 'None' | 'Pending' | 'Approved' | 'Rejected';
  reason: string;
}

export interface ItSupportTicket {
  id: string;
  title: string;
  category: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  raisedById: string;
  raisedByName: string;
  raisedByRole: string;
  assignedVendor: string;
  status: 'Open' | 'In Review by NexaHub' | 'Resolved';
  resolutionNote: string;
  createdAt: string;
}

export interface ExpenseItem {
  id: string;
  expenseDate: string;
  category: string;
  title: string;
  vendor: string;
  invoiceRef: string;
  baseAmount: number;
  gstInputAmount: number;
  amount: number;
  paymentMode: string;
  notes: string;
  createdAt: string;
  createdBy?: string;
  modifiedBy?: string | null;
  modifiedDate?: string | null;
}

export interface AuditTrailEntry {
  entityType: string;
  recordId: string;
  recordLabel: string;
  isDeleted: boolean;
  createdAt: string | null;
  createdBy: string;
  modifiedDate: string | null;
  modifiedBy: string | null;
  deletedDate: string | null;
  deletedBy: string | null;
}

export interface GymState {
  gymInfo: GymInfo;
  plans: Plan[];
  staff: Staff[];
  members: Member[];
  transactions: Transaction[];
  salarySlips: SalarySlip[];
  housekeepingTasks: HousekeepingTask[];
  maintenanceIssues: MaintenanceIssue[];
  notifications: NotificationItem[];
  gateways: GatewayConfig[];
  attendanceLogs: AttendanceLog[];
  staffPunchLogs: StaffPunchLog[];
  materialRequirements: MaterialRequirement[];
  staffAttendanceCalendar: StaffAttendanceCalendarEntry[];
  itSupportTickets: ItSupportTicket[];
  expenses: ExpenseItem[];
}

export type SlipPayload =
  | { type: 'payment'; transaction: Transaction; member?: Member }
  | { type: 'salary'; slip: SalarySlip; staff?: Staff }
  | { type: 'gatepass'; member: Member }
  | { type: 'maintenance'; issue: MaintenanceIssue }
  | { type: 'itsupport'; ticket: ItSupportTicket };
