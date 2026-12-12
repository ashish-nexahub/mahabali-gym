package com.mahabaligym.app.data.repository

import com.google.gson.Gson
import com.mahabaligym.app.data.local.SessionStore
import com.mahabaligym.app.data.model.*
import com.mahabaligym.app.data.remote.NetworkModule
import retrofit2.Response

class GymRepository(private val sessionStore: SessionStore) {
    private val gson = Gson()

    private fun api() = NetworkModule.getApi(sessionStore)

    private suspend fun <T> safeCall(block: suspend () -> Response<T>): Result<T> {
        return try {
            val res = block()
            if (res.isSuccessful) {
                val body = res.body()
                if (body != null) {
                    Result.success(body)
                } else {
                    Result.failure(Exception("Empty server response"))
                }
            } else {
                val rawErr = res.errorBody()?.string()
                val parsed = runCatching {
                    gson.fromJson(rawErr, ApiErrorResponse::class.java)?.error
                }.getOrNull()
                Result.failure(Exception(parsed ?: "Server error (${res.code()})"))
            }
        } catch (e: Exception) {
            Result.failure(Exception(e.message ?: "Unable to connect to Mahabali Gym server"))
        }
    }

    suspend fun getGymState(): Result<GymState> = safeCall { api().getGymState() }

    suspend fun login(userId: String, password: String): Result<AuthSession> =
        safeCall { api().login(LoginRequest(userId.trim(), password)) }.map { it.session }

    suspend fun forgotPassword(
        userId: String,
        phoneOrEmail: String,
        newPassword: String
    ): Result<ForgotPasswordResponse> = safeCall {
        api().forgotPassword(
            ForgotPasswordRequest(
                userId = userId.trim(),
                phoneOrEmail = phoneOrEmail.trim(),
                newPassword = newPassword
            )
        )
    }

    suspend fun registerMember(request: RegisterMemberRequest): Result<RegisterMemberResponse> =
        safeCall { api().registerMember(request) }

    suspend fun completeOnboarding(
        memberId: String,
        request: CompleteOnboardingRequest
    ): Result<OnboardingResponse> = safeCall { api().completeOnboarding(memberId, request) }

    suspend fun toggleCheckin(memberId: String): Result<Map<String, Any>> =
        safeCall { api().toggleCheckin(memberId) }

    suspend fun toggleWorkout(memberId: String, day: String): Result<OkResponse> =
        safeCall { api().toggleWorkout(memberId, ToggleWorkoutRequest(day)) }

    suspend fun updateMemberProfile(
        memberId: String,
        request: UpdateMemberProfileRequest
    ): Result<OkResponse> = safeCall { api().updateMemberProfile(memberId, request) }

    suspend fun checkoutPayment(request: CheckoutPaymentRequest): Result<CheckoutPaymentResponse> =
        safeCall { api().checkoutPayment(request) }

    suspend fun punchStaff(
        staffId: String,
        latitude: Double,
        longitude: Double,
        locationLabel: String
    ): Result<PunchStaffResponse> = safeCall {
        api().punchStaff(staffId, PunchStaffLocationRequest(latitude, longitude, locationLabel))
    }

    suspend fun submitAttendanceRequest(
        staffId: String,
        workDate: String,
        requestType: String,
        reason: String
    ): Result<AttendanceRequestResponse> = safeCall {
        api().submitAttendanceRequest(staffId, AttendanceRequestBody(workDate, requestType, reason))
    }

    suspend fun toggleHousekeepingTask(taskId: String): Result<HousekeepingTaskWrapper> =
        safeCall { api().toggleHousekeepingTask(taskId) }

    suspend fun createHousekeepingTask(
        request: CreateHousekeepingTaskRequest
    ): Result<HousekeepingTaskWrapper> = safeCall { api().createHousekeepingTask(request) }

    suspend fun reportMaintenanceIssue(
        request: ReportMaintenanceIssueRequest
    ): Result<MaintenanceIssueWrapper> = safeCall { api().reportMaintenanceIssue(request) }

    suspend fun requestMaterialRequirement(
        request: MaterialRequirementRequest
    ): Result<MaterialRequirementWrapper> = safeCall { api().requestMaterialRequirement(request) }

    suspend fun markNotificationsRead(id: String? = null): Result<OkResponse> =
        safeCall { api().markNotificationsRead(MarkReadRequest(id)) }

    suspend fun raiseItTicket(request: RaiseItTicketRequest): Result<ItTicketWrapper> =
        safeCall { api().raiseItTicket(request) }

    suspend fun analyzeChat(
        prompt: String,
        userId: String?,
        role: String?,
        userName: String?
    ): Result<ChatResponse> = safeCall {
        api().analyzeChat(ChatRequest(prompt, userId, role, userName))
    }
}
