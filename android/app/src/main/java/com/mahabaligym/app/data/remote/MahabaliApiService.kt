package com.mahabaligym.app.data.remote

import com.mahabaligym.app.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface MahabaliApiService {

    @GET("api/queries/gym-state")
    suspend fun getGymState(): Response<GymState>

    @POST("api/commands/auth/login")
    suspend fun login(@Body body: LoginRequest): Response<AuthResponse>

    @POST("api/commands/auth/forgot-password")
    suspend fun forgotPassword(@Body body: ForgotPasswordRequest): Response<ForgotPasswordResponse>

    @POST("api/commands/members/register")
    suspend fun registerMember(@Body body: RegisterMemberRequest): Response<RegisterMemberResponse>

    @POST("api/commands/members/{id}/onboarding")
    suspend fun completeOnboarding(
        @Path("id") memberId: String,
        @Body body: CompleteOnboardingRequest
    ): Response<OnboardingResponse>

    @POST("api/commands/members/{id}/checkin")
    suspend fun toggleCheckin(@Path("id") memberId: String): Response<Map<String, Any>>

    @POST("api/commands/members/{id}/workout-toggle")
    suspend fun toggleWorkout(
        @Path("id") memberId: String,
        @Body body: ToggleWorkoutRequest
    ): Response<OkResponse>

    @PATCH("api/commands/members/{id}")
    suspend fun updateMemberProfile(
        @Path("id") memberId: String,
        @Body body: UpdateMemberProfileRequest
    ): Response<OkResponse>

    @POST("api/commands/payments/checkout")
    suspend fun checkoutPayment(@Body body: CheckoutPaymentRequest): Response<CheckoutPaymentResponse>

    @POST("api/commands/staff/{id}/punch")
    suspend fun punchStaff(
        @Path("id") staffId: String,
        @Body body: PunchStaffLocationRequest
    ): Response<PunchStaffResponse>

    @POST("api/commands/staff/{id}/attendance-request")
    suspend fun submitAttendanceRequest(
        @Path("id") staffId: String,
        @Body body: AttendanceRequestBody
    ): Response<AttendanceRequestResponse>

    @POST("api/commands/housekeeping/tasks/{id}/toggle")
    suspend fun toggleHousekeepingTask(@Path("id") taskId: String): Response<HousekeepingTaskWrapper>

    @POST("api/commands/housekeeping/tasks")
    suspend fun createHousekeepingTask(@Body body: CreateHousekeepingTaskRequest): Response<HousekeepingTaskWrapper>

    @POST("api/commands/housekeeping/issues")
    suspend fun reportMaintenanceIssue(@Body body: ReportMaintenanceIssueRequest): Response<MaintenanceIssueWrapper>

    @POST("api/commands/housekeeping/requirements")
    suspend fun requestMaterialRequirement(@Body body: MaterialRequirementRequest): Response<MaterialRequirementWrapper>

    @POST("api/commands/notifications/mark-read")
    suspend fun markNotificationsRead(@Body body: MarkReadRequest): Response<OkResponse>

    @POST("api/commands/it-support/tickets")
    suspend fun raiseItTicket(@Body body: RaiseItTicketRequest): Response<ItTicketWrapper>

    @POST("api/chat/analyze")
    suspend fun analyzeChat(@Body body: ChatRequest): Response<ChatResponse>
}
