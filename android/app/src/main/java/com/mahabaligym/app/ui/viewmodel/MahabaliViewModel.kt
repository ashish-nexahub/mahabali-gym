package com.mahabaligym.app.ui.viewmodel

import android.app.Application
import android.content.Context
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.mahabaligym.app.data.local.SessionStore
import com.mahabaligym.app.data.model.*
import com.mahabaligym.app.data.remote.NetworkModule
import com.mahabaligym.app.data.repository.GymRepository
import com.mahabaligym.app.util.LocationHelper
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class ChatMessageUi(
    val isUser: Boolean,
    val text: String,
    val intent: String? = null
)

data class MainUiState(
    val loading: Boolean = true,
    val refreshing: Boolean = false,
    val errorMessage: String? = null,
    val toastMessage: String? = null,
    val darkTheme: Boolean = false,
    val serverBaseUrl: String = "",
    val session: AuthSession? = null,
    val gymState: GymState? = null,
    val showLoginSheet: Boolean = false,
    val showRegisterSheet: Boolean = false,
    val showOnboardingSheet: Boolean = false,
    val onboardingMember: Member? = null,
    val paymentInitialPlanId: String? = null,
    val paymentInitialMemberId: String? = null,
    val showPaymentSheet: Boolean = false,
    val lastReceiptTxn: Transaction? = null,
    val showNotificationsSheet: Boolean = false,
    val showChatSheet: Boolean = false,
    val showServerSettingsDialog: Boolean = false,
    val chatMessages: List<ChatMessageUi> = listOf(
        ChatMessageUi(
            isUser = false,
            text = "Namaste! I am Mahabali Gym Support. Ask me about memberships, timings, coaches, QR passes, or check-in help."
        )
    ),
    val chatLoading: Boolean = false,
    val busyAction: Boolean = false,
    val punchError: String? = null
)

class MahabaliViewModel(application: Application) : AndroidViewModel(application) {
    private val sessionStore = SessionStore(application)
    private val repository = GymRepository(sessionStore)

    private val _ui = MutableStateFlow(
        MainUiState(
            darkTheme = sessionStore.isDarkTheme(),
            serverBaseUrl = sessionStore.getBaseUrl(),
            session = sessionStore.getSession()
        )
    )
    val ui: StateFlow<MainUiState> = _ui.asStateFlow()

    init {
        refreshState(initial = true)
    }

    fun refreshState(initial: Boolean = false) {
        viewModelScope.launch {
            _ui.update {
                it.copy(
                    loading = initial && it.gymState == null,
                    refreshing = !initial,
                    errorMessage = if (initial) null else it.errorMessage
                )
            }
            repository.getGymState().fold(
                onSuccess = { state ->
                    val currentSession = sessionStore.getSession()
                    val needsOnboardingMember = if (currentSession?.role == "member") {
                        state.members.find { it.id == currentSession.userId }
                            ?.takeIf { !it.onboardingComplete }
                    } else null

                    _ui.update {
                        it.copy(
                            loading = false,
                            refreshing = false,
                            errorMessage = null,
                            session = currentSession,
                            gymState = state,
                            onboardingMember = needsOnboardingMember,
                            showOnboardingSheet = needsOnboardingMember != null
                        )
                    }
                },
                onFailure = { err ->
                    _ui.update {
                        it.copy(
                            loading = false,
                            refreshing = false,
                            errorMessage = err.message ?: "Unable to connect to Mahabali Server"
                        )
                    }
                }
            )
        }
    }

    fun consumeToast() {
        _ui.update { it.copy(toastMessage = null) }
    }

    fun clearPunchError() {
        _ui.update { it.copy(punchError = null) }
    }

    fun toggleTheme() {
        val next = !_ui.value.darkTheme
        sessionStore.saveDarkTheme(next)
        _ui.update { it.copy(darkTheme = next) }
    }

    fun setShowLoginSheet(show: Boolean) {
        _ui.update { it.copy(showLoginSheet = show) }
    }

    fun setShowRegisterSheet(show: Boolean, planId: String? = null) {
        _ui.update {
            it.copy(
                showRegisterSheet = show,
                paymentInitialPlanId = planId ?: it.paymentInitialPlanId
            )
        }
    }

    fun openPaymentSheet(memberId: String? = null, planId: String? = null) {
        _ui.update {
            it.copy(
                showPaymentSheet = true,
                paymentInitialMemberId = memberId,
                paymentInitialPlanId = planId,
                lastReceiptTxn = null
            )
        }
    }

    fun closePaymentSheet() {
        _ui.update { it.copy(showPaymentSheet = false, lastReceiptTxn = null) }
    }

    fun openOnboarding(member: Member) {
        _ui.update { it.copy(onboardingMember = member, showOnboardingSheet = true) }
    }

    fun closeOnboarding() {
        _ui.update { it.copy(showOnboardingSheet = false) }
    }

    fun setShowNotificationsSheet(show: Boolean) {
        _ui.update { it.copy(showNotificationsSheet = show) }
    }

    fun setShowChatSheet(show: Boolean) {
        _ui.update { it.copy(showChatSheet = show) }
    }

    fun setShowServerSettings(show: Boolean) {
        _ui.update { it.copy(showServerSettingsDialog = show) }
    }

    fun updateServerUrl(newUrl: String) {
        sessionStore.saveBaseUrl(newUrl)
        NetworkModule.resetClient()
        _ui.update {
            it.copy(
                serverBaseUrl = sessionStore.getBaseUrl(),
                showServerSettingsDialog = false,
                toastMessage = "Server URL updated"
            )
        }
        refreshState(initial = true)
    }

    fun login(userId: String, password: String, onResult: (String?) -> Unit) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.login(userId, password).fold(
                onSuccess = { session ->
                    sessionStore.saveSession(session)
                    _ui.update {
                        it.copy(
                            busyAction = false,
                            session = session,
                            showLoginSheet = false,
                            toastMessage = "Signed in as ${session.name}"
                        )
                    }
                    refreshState()
                    onResult(null)
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false) }
                    onResult(err.message ?: "Login failed")
                }
            )
        }
    }

    fun forgotPassword(
        userId: String,
        phoneOrEmail: String,
        newPassword: String,
        onResult: (Result<ForgotPasswordResponse>) -> Unit
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            val result = repository.forgotPassword(userId, phoneOrEmail, newPassword)
            _ui.update { it.copy(busyAction = false) }
            onResult(result)
        }
    }

    fun registerMember(
        request: RegisterMemberRequest,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.registerMember(request).fold(
                onSuccess = { resp ->
                    sessionStore.saveSession(resp.credentials)
                    _ui.update {
                        it.copy(
                            busyAction = false,
                            session = resp.credentials,
                            showRegisterSheet = false,
                            onboardingMember = resp.member,
                            showOnboardingSheet = !resp.member.onboardingComplete,
                            toastMessage = "Welcome ${resp.member.name}! ID: ${resp.member.id}"
                        )
                    }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false) }
                    onError(err.message ?: "Registration failed")
                }
            )
        }
    }

    fun completeOnboarding(
        memberId: String,
        request: CompleteOnboardingRequest,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.completeOnboarding(memberId, request).fold(
                onSuccess = {
                    _ui.update {
                        it.copy(
                            busyAction = false,
                            showOnboardingSheet = false,
                            onboardingMember = null,
                            toastMessage = "Admission profile & Health Declaration completed!"
                        )
                    }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false) }
                    onError(err.message ?: "Unable to save onboarding details")
                }
            )
        }
    }

    fun logout() {
        sessionStore.saveSession(null)
        _ui.update {
            it.copy(
                session = null,
                showOnboardingSheet = false,
                onboardingMember = null,
                showNotificationsSheet = false,
                punchError = null,
                toastMessage = "Signed out"
            )
        }
    }

    fun toggleCheckin(memberId: String) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.toggleCheckin(memberId).fold(
                onSuccess = {
                    _ui.update { it.copy(busyAction = false, toastMessage = "Check-in status updated") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false, toastMessage = err.message) }
                }
            )
        }
    }

    fun toggleWorkout(memberId: String, day: String) {
        viewModelScope.launch {
            repository.toggleWorkout(memberId, day).fold(
                onSuccess = {
                    _ui.update { it.copy(toastMessage = "$day workout updated") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(toastMessage = err.message) }
                }
            )
        }
    }

    fun checkoutPayment(
        request: CheckoutPaymentRequest,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.checkoutPayment(request).fold(
                onSuccess = { resp ->
                    val newCreds = resp.credentials
                    if (newCreds != null && _ui.value.session == null) {
                        sessionStore.saveSession(newCreds)
                    }
                    _ui.update {
                        it.copy(
                            busyAction = false,
                            session = _ui.value.session ?: newCreds,
                            lastReceiptTxn = resp.transaction,
                            toastMessage = "Payment captured: ${resp.transaction.receiptNo}"
                        )
                    }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false) }
                    onError(err.message ?: "Payment failed")
                }
            )
        }
    }

    fun punchStaff(context: Context, staffId: String, openLocationAllowed: Boolean) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true, punchError = null) }
            val coords = _ui.value.gymState?.gymInfo?.coords ?: Coords()
            val gpsResult = LocationHelper.capturePunchLocation(context, coords, openLocationAllowed)
            gpsResult.fold(
                onSuccess = { payload ->
                    repository.punchStaff(
                        staffId = staffId,
                        latitude = payload.latitude,
                        longitude = payload.longitude,
                        locationLabel = payload.locationLabel
                    ).fold(
                        onSuccess = { res ->
                            _ui.update {
                                it.copy(
                                    busyAction = false,
                                    punchError = null,
                                    toastMessage = "${res.punchLog.action} recorded at ${res.punchLog.time}"
                                )
                            }
                            refreshState()
                        },
                        onFailure = { err ->
                            _ui.update {
                                it.copy(
                                    busyAction = false,
                                    punchError = err.message ?: "Location punch rejected by server"
                                )
                            }
                        }
                    )
                },
                onFailure = { err ->
                    _ui.update {
                        it.copy(
                            busyAction = false,
                            punchError = err.message ?: "GPS capture failed"
                        )
                    }
                }
            )
        }
    }

    fun updateMemberWorkout(memberId: String, updatedPlan: List<WorkoutItem>) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.updateMemberProfile(
                memberId,
                UpdateMemberProfileRequest(workoutPlan = updatedPlan)
            ).fold(
                onSuccess = {
                    _ui.update { it.copy(busyAction = false, toastMessage = "Workout plan saved") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false, toastMessage = err.message) }
                }
            )
        }
    }

    fun updateMemberDietAndPr(
        memberId: String,
        calories: Int,
        proteinG: Int,
        carbsG: Int,
        fatsG: Int,
        notes: String,
        prLift: String?,
        prValue: String?
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            val newPr = if (!prLift.isNullOrBlank() && !prValue.isNullOrBlank()) {
                NewPrRequest(prLift.trim(), prValue.trim())
            } else null
            repository.updateMemberProfile(
                memberId,
                UpdateMemberProfileRequest(
                    dietPlan = DietPlanUpdate(calories, proteinG, carbsG, fatsG, notes),
                    newPr = newPr
                )
            ).fold(
                onSuccess = {
                    _ui.update { it.copy(busyAction = false, toastMessage = "Diet & PR updated") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false, toastMessage = err.message) }
                }
            )
        }
    }

    fun submitAttendanceRequest(
        staffId: String,
        workDate: String,
        requestType: String,
        reason: String
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.submitAttendanceRequest(staffId, workDate, requestType, reason).fold(
                onSuccess = {
                    _ui.update { it.copy(busyAction = false, toastMessage = "Request submitted for approval") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false, toastMessage = err.message) }
                }
            )
        }
    }

    fun toggleHousekeepingTask(taskId: String) {
        viewModelScope.launch {
            repository.toggleHousekeepingTask(taskId).fold(
                onSuccess = {
                    _ui.update { it.copy(toastMessage = "Zone task updated") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(toastMessage = err.message) }
                }
            )
        }
    }

    fun createHousekeepingTask(
        zone: String,
        task: String,
        assignedTo: String
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.createHousekeepingTask(
                CreateHousekeepingTaskRequest(
                    zone = zone,
                    task = task,
                    assignedTo = assignedTo,
                    shiftSlot = "Now",
                    priority = "High"
                )
            ).fold(
                onSuccess = {
                    _ui.update { it.copy(busyAction = false, toastMessage = "Task added") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false, toastMessage = err.message) }
                }
            )
        }
    }

    fun reportMaintenanceIssue(
        zone: String,
        equipment: String,
        description: String,
        severity: String,
        reportedBy: String,
        estimatedCost: Int?
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.reportMaintenanceIssue(
                ReportMaintenanceIssueRequest(
                    zone = zone,
                    equipment = equipment,
                    description = description,
                    severity = severity,
                    reportedBy = reportedBy,
                    estimatedCost = estimatedCost
                )
            ).fold(
                onSuccess = {
                    _ui.update { it.copy(busyAction = false, toastMessage = "Maintenance issue logged") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false, toastMessage = err.message) }
                }
            )
        }
    }

    fun requestMaterialRequirement(
        itemName: String,
        category: String,
        quantity: String,
        urgency: String,
        notes: String,
        requestedBy: String
    ) {
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.requestMaterialRequirement(
                MaterialRequirementRequest(
                    itemName = itemName,
                    category = category,
                    quantity = quantity,
                    urgency = urgency,
                    notes = notes,
                    requestedBy = requestedBy
                )
            ).fold(
                onSuccess = {
                    _ui.update { it.copy(busyAction = false, toastMessage = "Material request submitted") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false, toastMessage = err.message) }
                }
            )
        }
    }

    fun raiseItTicket(
        title: String,
        category: String,
        priority: String,
        description: String
    ) {
        val session = _ui.value.session ?: return
        viewModelScope.launch {
            _ui.update { it.copy(busyAction = true) }
            repository.raiseItTicket(
                RaiseItTicketRequest(
                    title = title,
                    category = category,
                    priority = priority,
                    description = description,
                    raisedById = session.userId,
                    raisedByName = session.name,
                    raisedByRole = session.role
                )
            ).fold(
                onSuccess = {
                    _ui.update { it.copy(busyAction = false, toastMessage = "IT ticket sent to NexaHub") }
                    refreshState()
                },
                onFailure = { err ->
                    _ui.update { it.copy(busyAction = false, toastMessage = err.message) }
                }
            )
        }
    }

    fun markNotificationsRead(id: String? = null) {
        viewModelScope.launch {
            repository.markNotificationsRead(id).onSuccess {
                refreshState()
            }
        }
    }

    fun sendChat(prompt: String) {
        val trimmed = prompt.trim()
        if (trimmed.isBlank()) return
        val session = _ui.value.session
        _ui.update {
            it.copy(
                chatLoading = true,
                chatMessages = it.chatMessages + ChatMessageUi(isUser = true, text = trimmed)
            )
        }
        viewModelScope.launch {
            repository.analyzeChat(
                prompt = trimmed,
                userId = session?.userId,
                role = session?.role,
                userName = session?.name
            ).fold(
                onSuccess = { resp ->
                    _ui.update {
                        it.copy(
                            chatLoading = false,
                            chatMessages = it.chatMessages + ChatMessageUi(
                                isUser = false,
                                text = resp.answer,
                                intent = resp.intent
                            )
                        )
                    }
                },
                onFailure = { err ->
                    _ui.update {
                        it.copy(
                            chatLoading = false,
                            chatMessages = it.chatMessages + ChatMessageUi(
                                isUser = false,
                                text = err.message ?: "Unable to reach support assistant right now."
                            )
                        )
                    }
                }
            )
        }
    }
}
