package com.mahabaligym.app.data.model

data class Coords(
    val lat: Double = 28.495,
    val lng: Double = 77.0895
)

data class GymInfo(
    val name: String = "Mahabali Gym",
    val tagline: String = "",
    val address: String = "",
    val phone: String = "",
    val email: String = "",
    val gstin: String = "",
    val maxCapacity: Int = 120,
    val currentOccupancy: Int = 0,
    val coords: Coords = Coords(),
    val geofenceRadiusMeters: Int = 10
)

data class AuthSession(
    val role: String = "member",
    val userId: String = "",
    val name: String = "",
    val email: String? = null,
    val phone: String? = null,
    val token: String? = null,
    val expiresAtUtc: String? = null
)

data class AuthResponse(
    val session: AuthSession
)

data class ForgotPasswordResponse(
    val userId: String = "",
    val role: String = "",
    val name: String = ""
)

data class Plan(
    val id: String = "",
    val name: String = "",
    val durationDays: Int = 30,
    val price: Int = 0,
    val badge: String = "",
    val description: String = "",
    val features: List<String> = emptyList(),
    val isRecommended: Boolean = false
)

data class Staff(
    val id: String = "",
    val role: String = "",
    val name: String = "",
    val title: String = "",
    val phone: String = "",
    val email: String = "",
    val shift: String = "",
    val specialty: String = "",
    val experienceYears: Int = 0,
    val rating: Double = 0.0,
    val baseSalary: Int = 0,
    val commission: Int = 0,
    val deductions: Int = 0,
    val onDuty: Boolean = false,
    val sessionsCompletedMonth: Int = 0,
    val avatarInitials: String = "",
    val openLocationAllowed: Boolean = false
)

data class WorkoutItem(
    val day: String = "",
    val focus: String = "",
    val exercises: String = "",
    val completed: Boolean = false
)

data class DietPlan(
    val calories: Int = 0,
    val proteinG: Int = 0,
    val carbsG: Int = 0,
    val fatsG: Int = 0,
    val notes: String = ""
)

data class PersonalRecord(
    val lift: String = "",
    val value: String = "",
    val date: String = ""
)

data class Member(
    val id: String = "",
    val name: String = "",
    val phone: String = "",
    val email: String = "",
    val planId: String = "",
    val planName: String = "",
    val status: String = "Active",
    val joinDate: String = "",
    val expiryDate: String = "",
    val coachId: String = "UNASSIGNED",
    val coachName: String = "",
    val checkedIn: Boolean = false,
    val streakDays: Int = 0,
    val totalCheckins: Int = 0,
    val goal: String = "",
    val weightKg: Double? = null,
    val heightCm: Double? = null,
    val bodyFatPct: Double? = null,
    val qrToken: String = "",
    val workoutPlan: List<WorkoutItem> = emptyList(),
    val dietPlan: DietPlan = DietPlan(),
    val prs: List<PersonalRecord> = emptyList(),
    val onboardingComplete: Boolean = false,
    val emergencyContactName: String = "",
    val emergencyContactPhone: String = "",
    val aadhaarNo: String = "",
    val address: String = "",
    val restingBpm: Int? = null,
    val healthDeclarationAccepted: Boolean = false,
    val termsAccepted: Boolean = false,
    val signedName: String = ""
)

data class Transaction(
    val id: String = "",
    val receiptNo: String = "",
    val memberId: String = "",
    val memberName: String = "",
    val item: String = "",
    val gateway: String = "",
    val methodDetail: String = "",
    val baseAmount: Int = 0,
    val gstAmount: Int = 0,
    val amount: Int = 0,
    val status: String = "Captured",
    val createdAt: String = ""
)

data class SalarySlip(
    val id: String = "",
    val staffId: String = "",
    val staffName: String = "",
    val role: String = "",
    val month: String = "",
    val basePay: Int = 0,
    val bonusOrCommission: Int = 0,
    val deductions: Int = 0,
    val netPay: Int = 0,
    val status: String = "Paid",
    val paidAt: String = "",
    val paymentMode: String = ""
)

data class HousekeepingTask(
    val id: String = "",
    val zone: String = "",
    val task: String = "",
    val assignedTo: String = "",
    val shiftSlot: String = "",
    val priority: String = "",
    val completed: Boolean = false,
    val lastUpdated: String = ""
)

data class MaintenanceIssue(
    val id: String = "",
    val zone: String = "",
    val equipment: String = "",
    val description: String = "",
    val severity: String = "",
    val reportedBy: String = "",
    val status: String = "Open",
    val estimatedCost: Int = 0,
    val createdAt: String = ""
)

data class NotificationItem(
    val id: String = "",
    val title: String = "",
    val message: String = "",
    val severity: String = "info",
    val audience: String = "all",
    val targetUserId: String? = null,
    val read: Boolean = false,
    val createdAt: String = ""
)

data class GatewayConfig(
    val id: String = "",
    val name: String = "",
    val subtitle: String = "",
    val enabled: Boolean = true,
    val mode: String = "LIVE",
    val feePercent: Double = 0.0,
    val merchantId: String = "",
    val vpa: String = "",
    val settlementCycle: String = ""
)

data class AttendanceLog(
    val id: String = "",
    val memberId: String = "",
    val memberName: String = "",
    val type: String = "",
    val date: String = "",
    val time: String = "",
    val zone: String = ""
)

data class StaffPunchLog(
    val id: String = "",
    val staffId: String = "",
    val staffName: String = "",
    val role: String = "",
    val action: String = "",
    val date: String = "",
    val time: String = "",
    val latitude: Double = 0.0,
    val longitude: Double = 0.0,
    val locationLabel: String = ""
)

data class MaterialRequirement(
    val id: String = "",
    val itemName: String = "",
    val category: String = "",
    val quantity: String = "",
    val urgency: String = "",
    val notes: String = "",
    val requestedBy: String = "",
    val status: String = "Pending",
    val createdAt: String = ""
)

data class StaffAttendanceCalendarEntry(
    val id: String = "",
    val staffId: String = "",
    val staffName: String = "",
    val role: String = "",
    val workDate: String = "",
    val dayStatus: String = "",
    val punchInTime: String? = null,
    val punchOutTime: String? = null,
    val hoursWorked: Double = 0.0,
    val requestType: String = "None",
    val requestStatus: String = "None",
    val reason: String = ""
)

data class ItSupportTicket(
    val id: String = "",
    val title: String = "",
    val category: String = "",
    val priority: String = "",
    val description: String = "",
    val raisedById: String = "",
    val raisedByName: String = "",
    val raisedByRole: String = "",
    val assignedVendor: String = "NexaHub IT Support",
    val status: String = "Open",
    val resolutionNote: String = "",
    val createdAt: String = ""
)

data class GymState(
    val gymInfo: GymInfo = GymInfo(),
    val plans: List<Plan> = emptyList(),
    val staff: List<Staff> = emptyList(),
    val members: List<Member> = emptyList(),
    val transactions: List<Transaction> = emptyList(),
    val salarySlips: List<SalarySlip> = emptyList(),
    val housekeepingTasks: List<HousekeepingTask> = emptyList(),
    val maintenanceIssues: List<MaintenanceIssue> = emptyList(),
    val notifications: List<NotificationItem> = emptyList(),
    val gateways: List<GatewayConfig> = emptyList(),
    val attendanceLogs: List<AttendanceLog> = emptyList(),
    val staffPunchLogs: List<StaffPunchLog> = emptyList(),
    val materialRequirements: List<MaterialRequirement> = emptyList(),
    val staffAttendanceCalendar: List<StaffAttendanceCalendarEntry> = emptyList(),
    val itSupportTickets: List<ItSupportTicket> = emptyList()
)

// Request DTOs
data class LoginRequest(val userId: String, val password: String)

data class ForgotPasswordRequest(
    val userId: String,
    val phoneOrEmail: String,
    val newPassword: String
)

data class RegisterMemberRequest(
    val name: String,
    val phone: String,
    val email: String? = null,
    val password: String,
    val planId: String,
    val coachId: String? = null,
    val goal: String? = null,
    val weightKg: Double? = null,
    val heightCm: Double? = null
)

data class RegisterMemberResponse(
    val member: Member,
    val credentials: AuthSession
)

data class CompleteOnboardingRequest(
    val emergencyContactName: String,
    val emergencyContactPhone: String,
    val aadhaarNo: String,
    val address: String,
    val weightKg: Double,
    val heightCm: Double,
    val restingBpm: Int,
    val signedName: String
)

data class OnboardingResponse(
    val memberId: String = "",
    val onboardingComplete: Boolean = false
)

data class ToggleWorkoutRequest(val day: String)

data class NewPrRequest(val lift: String, val value: String)

data class DietPlanUpdate(
    val calories: Int,
    val proteinG: Int,
    val carbsG: Int = 220,
    val fatsG: Int = 65,
    val notes: String = ""
)

data class UpdateMemberProfileRequest(
    val workoutPlan: List<WorkoutItem>? = null,
    val dietPlan: DietPlanUpdate? = null,
    val newPr: NewPrRequest? = null
)

data class CheckoutPaymentRequest(
    val memberId: String? = null,
    val memberName: String? = null,
    val memberPhone: String? = null,
    val memberEmail: String? = null,
    val password: String? = null,
    val planId: String,
    val gatewayId: String,
    val methodDetail: String? = null
)

data class CheckoutPaymentResponse(
    val transaction: Transaction,
    val member: Member? = null,
    val credentials: AuthSession? = null
)

data class PunchStaffLocationRequest(
    val latitude: Double,
    val longitude: Double,
    val locationLabel: String
)

data class PunchStaffResponse(
    val punchLog: StaffPunchLog
)

data class AttendanceRequestBody(
    val workDate: String,
    val requestType: String,
    val reason: String
)

data class AttendanceRequestResponse(
    val calendarEntry: StaffAttendanceCalendarEntry
)

data class CreateHousekeepingTaskRequest(
    val zone: String,
    val task: String,
    val assignedTo: String,
    val shiftSlot: String,
    val priority: String
)

data class HousekeepingTaskWrapper(val task: HousekeepingTask)

data class ReportMaintenanceIssueRequest(
    val zone: String,
    val equipment: String,
    val description: String,
    val severity: String,
    val reportedBy: String,
    val estimatedCost: Int? = null
)

data class MaintenanceIssueWrapper(val issue: MaintenanceIssue)

data class MaterialRequirementRequest(
    val itemName: String,
    val category: String,
    val quantity: String,
    val urgency: String,
    val notes: String,
    val requestedBy: String
)

data class MaterialRequirementWrapper(val requirement: MaterialRequirement)

data class RaiseItTicketRequest(
    val title: String,
    val category: String,
    val priority: String,
    val description: String,
    val raisedById: String,
    val raisedByName: String,
    val raisedByRole: String
)

data class ItTicketWrapper(val ticket: ItSupportTicket)

data class MarkReadRequest(val id: String? = null)

data class ChatRequest(
    val prompt: String,
    val userId: String? = null,
    val role: String? = null,
    val userName: String? = null
)

data class ChatResponse(
    val answer: String = "",
    val intent: String = "",
    val confidenceLevel: Int = 0
)

data class OkResponse(val ok: Boolean = true)

data class ApiErrorResponse(val error: String? = null)
