package com.mahabaligym.app

import android.Manifest
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.mahabaligym.app.ui.components.MahabaliTopBar
import com.mahabaligym.app.ui.components.filterNotificationsForUser
import com.mahabaligym.app.ui.screens.*
import com.mahabaligym.app.ui.theme.AmberGold
import com.mahabaligym.app.ui.theme.MahabaliGymTheme
import com.mahabaligym.app.ui.theme.Obsidian
import com.mahabaligym.app.ui.viewmodel.MahabaliViewModel
import com.mahabaligym.app.util.LocationHelper

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MahabaliApp()
        }
    }
}

@Composable
fun MahabaliApp(vm: MahabaliViewModel = viewModel()) {
    val ui by vm.ui.collectAsState()
    val context = LocalContext.current
    val snackbarHostState = remember { SnackbarHostState() }

    var memberTab by remember { mutableStateOf(MemberTab.PASS) }
    var coachTab by remember { mutableStateOf(CoachTab.PUNCH) }
    var hkTab by remember { mutableStateOf(HousekeepingTab.DUTIES) }

    var pendingPunch by remember { mutableStateOf<Pair<String, Boolean>?>(null) }
    val locationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { _ ->
        val pending = pendingPunch
        pendingPunch = null
        if (pending != null) {
            vm.punchStaff(context, pending.first, pending.second)
        }
    }

    fun triggerStaffPunch(staffId: String, openLocationAllowed: Boolean) {
        if (LocationHelper.hasLocationPermission(context) || openLocationAllowed) {
            vm.punchStaff(context, staffId, openLocationAllowed)
        } else {
            pendingPunch = staffId to openLocationAllowed
            locationPermissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION
                )
            )
        }
    }

    LaunchedEffect(ui.toastMessage) {
        val msg = ui.toastMessage
        if (!msg.isNullOrBlank()) {
            snackbarHostState.showSnackbar(msg)
            vm.consumeToast()
        }
    }

    MahabaliGymTheme(darkTheme = ui.darkTheme) {
        val session = ui.session
        val state = ui.gymState
        val visibleNotifications = remember(state?.notifications, session) {
            filterNotificationsForUser(
                notifications = state?.notifications.orEmpty(),
                role = session?.role,
                userId = session?.userId
            )
        }
        val unreadCount = visibleNotifications.count { !it.read }

        Scaffold(
            snackbarHost = { SnackbarHost(snackbarHostState) },
            topBar = {
                MahabaliTopBar(
                    session = session,
                    unreadCount = unreadCount,
                    darkTheme = ui.darkTheme,
                    isRefreshing = ui.refreshing,
                    onToggleTheme = { vm.toggleTheme() },
                    onOpenNotifications = { vm.setShowNotificationsSheet(true) },
                    onOpenChat = { vm.setShowChatSheet(true) },
                    onOpenSettings = { vm.setShowServerSettings(true) },
                    onAuthAction = {
                        if (session != null) vm.logout() else vm.setShowLoginSheet(true)
                    },
                    onRefresh = { vm.refreshState() }
                )
            },
            bottomBar = {
                when (session?.role?.lowercase()) {
                    "member" -> {
                        val currentMember = state?.members?.find { it.id == session.userId }
                        if (currentMember?.onboardingComplete != false) {
                            NavigationBar {
                                MemberTab.entries.forEach { tab ->
                                    val icon = when (tab) {
                                        MemberTab.PASS -> Icons.Rounded.QrCode2
                                        MemberTab.WORKOUTS -> Icons.Rounded.FitnessCenter
                                        MemberTab.HISTORY -> Icons.Rounded.History
                                    }
                                    NavigationBarItem(
                                        selected = memberTab == tab,
                                        onClick = { memberTab = tab },
                                        icon = { Icon(icon, contentDescription = tab.label) },
                                        label = { Text(tab.label, fontSize = 11.sp) }
                                    )
                                }
                            }
                        }
                    }

                    "coach" -> {
                        NavigationBar {
                            CoachTab.entries.forEach { tab ->
                                val icon = when (tab) {
                                    CoachTab.PUNCH -> Icons.Rounded.MyLocation
                                    CoachTab.CLIENTS -> Icons.Rounded.Groups
                                    CoachTab.CALENDAR -> Icons.Rounded.CalendarMonth
                                    CoachTab.SLIPS -> Icons.Rounded.ReceiptLong
                                }
                                NavigationBarItem(
                                    selected = coachTab == tab,
                                    onClick = { coachTab = tab },
                                    icon = { Icon(icon, contentDescription = tab.label) },
                                    label = { Text(tab.label, fontSize = 10.sp) }
                                )
                            }
                        }
                    }

                    "housekeeping" -> {
                        NavigationBar {
                            HousekeepingTab.entries.forEach { tab ->
                                val icon = when (tab) {
                                    HousekeepingTab.DUTIES -> Icons.Rounded.Checklist
                                    HousekeepingTab.OPERATIONS -> Icons.Rounded.Build
                                    HousekeepingTab.CALENDAR -> Icons.Rounded.CalendarMonth
                                    HousekeepingTab.SLIPS -> Icons.Rounded.ReceiptLong
                                }
                                NavigationBarItem(
                                    selected = hkTab == tab,
                                    onClick = { hkTab = tab },
                                    icon = { Icon(icon, contentDescription = tab.label) },
                                    label = { Text(tab.label, fontSize = 10.sp) }
                                )
                            }
                        }
                    }
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                when {
                    ui.loading -> {
                        Column(
                            modifier = Modifier.align(Alignment.Center),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            CircularProgressIndicator(color = AmberGold)
                            Text("Connecting to Mahabali Server...", fontSize = 13.sp)
                        }
                    }

                    state == null -> {
                        Column(
                            modifier = Modifier
                                .align(Alignment.Center)
                                .padding(24.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Icon(Icons.Rounded.CloudOff, contentDescription = null, modifier = Modifier.size(48.dp))
                            Text("Unable to Connect", fontWeight = FontWeight.Black, fontSize = 19.sp)
                            Text(
                                text = "${ui.errorMessage ?: "Server unreachable"}\nCurrent URL: ${ui.serverBaseUrl}",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Button(
                                    onClick = { vm.refreshState(initial = true) },
                                    colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Text("Retry", fontWeight = FontWeight.Bold)
                                }
                                OutlinedButton(
                                    onClick = { vm.setShowServerSettings(true) },
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Text("Server URL")
                                }
                            }
                        }
                    }

                    session == null -> {
                        PublicHomeScreen(
                            state = state,
                            onSignIn = { vm.setShowLoginSheet(true) },
                            onJoinNow = { planId -> vm.openPaymentSheet(memberId = null, planId = planId) },
                            onRegisterFree = { vm.setShowRegisterSheet(true) }
                        )
                    }

                    session.role.equals("member", ignoreCase = true) -> {
                        MemberPortalScreen(
                            state = state,
                            loggedMemberId = session.userId,
                            selectedTab = memberTab,
                            busy = ui.busyAction,
                            onToggleCheckin = { vm.toggleCheckin(it) },
                            onToggleWorkout = { memberId, day -> vm.toggleWorkout(memberId, day) },
                            onOpenPayment = { memberId, planId -> vm.openPaymentSheet(memberId, planId) },
                            onOpenOnboarding = { vm.openOnboarding(it) }
                        )
                    }

                    session.role.equals("coach", ignoreCase = true) -> {
                        CoachPortalScreen(
                            state = state,
                            loggedCoachId = session.userId,
                            selectedTab = coachTab,
                            busy = ui.busyAction,
                            punchError = ui.punchError,
                            onGpsPunch = ::triggerStaffPunch,
                            onUpdateWorkout = { memberId, plan -> vm.updateMemberWorkout(memberId, plan) },
                            onUpdateDietAndPr = { memberId, cal, prot, carbs, fats, notes, lift, value ->
                                vm.updateMemberDietAndPr(memberId, cal, prot, carbs, fats, notes, lift, value)
                            },
                            onSubmitAttendanceRequest = { staffId, date, type, reason ->
                                vm.submitAttendanceRequest(staffId, date, type, reason)
                            },
                            onRaiseItTicket = { title, cat, prio, desc ->
                                vm.raiseItTicket(title, cat, prio, desc)
                            }
                        )
                    }

                    session.role.equals("housekeeping", ignoreCase = true) -> {
                        HousekeepingPortalScreen(
                            state = state,
                            loggedStaffId = session.userId,
                            selectedTab = hkTab,
                            busy = ui.busyAction,
                            punchError = ui.punchError,
                            onGpsPunch = ::triggerStaffPunch,
                            onToggleTask = { vm.toggleHousekeepingTask(it) },
                            onCreateTask = { zone, task, assignedTo ->
                                vm.createHousekeepingTask(zone, task, assignedTo)
                            },
                            onRequestMaterial = { item, cat, qty, urg, notes, by ->
                                vm.requestMaterialRequirement(item, cat, qty, urg, notes, by)
                            },
                            onReportIssue = { zone, eq, desc, sev, by, cost ->
                                vm.reportMaintenanceIssue(zone, eq, desc, sev, by, cost)
                            },
                            onSubmitAttendanceRequest = { staffId, date, type, reason ->
                                vm.submitAttendanceRequest(staffId, date, type, reason)
                            },
                            onRaiseItTicket = { title, cat, prio, desc ->
                                vm.raiseItTicket(title, cat, prio, desc)
                            }
                        )
                    }

                    else -> {
                        AdminWebNoticeScreen(
                            adminName = session.name,
                            onSignOut = { vm.logout() }
                        )
                    }
                }
            }
        }

        if (ui.showLoginSheet) {
            LoginBottomSheet(
                busy = ui.busyAction,
                onDismiss = { vm.setShowLoginSheet(false) },
                onLogin = { id, pass, cb -> vm.login(id, pass, cb) },
                onForgotPassword = { id, phoneEmail, newPass, cb ->
                    vm.forgotPassword(id, phoneEmail, newPass, cb)
                }
            )
        }

        if (ui.showRegisterSheet && state != null) {
            RegisterMemberBottomSheet(
                plans = state.plans,
                initialPlanId = ui.paymentInitialPlanId,
                busy = ui.busyAction,
                onDismiss = { vm.setShowRegisterSheet(false) },
                onRegister = { req, onErr -> vm.registerMember(req, onErr) }
            )
        }

        if (ui.showOnboardingSheet && ui.onboardingMember != null) {
            MemberOnboardingSheet(
                member = ui.onboardingMember!!,
                busy = ui.busyAction,
                onDismiss = { vm.closeOnboarding() },
                onSubmit = { id, req, onErr -> vm.completeOnboarding(id, req, onErr) }
            )
        }

        if (ui.showPaymentSheet && state != null) {
            val targetMember = ui.paymentInitialMemberId?.let { id ->
                state.members.find { it.id == id }
            }
            PaymentCheckoutSheet(
                plans = state.plans,
                gateways = state.gateways,
                targetMember = targetMember,
                initialPlanId = ui.paymentInitialPlanId,
                lastReceiptTxn = ui.lastReceiptTxn,
                busy = ui.busyAction,
                onCheckout = { req, onErr -> vm.checkoutPayment(req, onErr) },
                onDismiss = { vm.closePaymentSheet() }
            )
        }

        if (ui.showNotificationsSheet) {
            NotificationsSheet(
                notifications = visibleNotifications,
                onMarkAllRead = { vm.markNotificationsRead(null) },
                onMarkOneRead = { vm.markNotificationsRead(it) },
                onDismiss = { vm.setShowNotificationsSheet(false) }
            )
        }

        if (ui.showChatSheet) {
            SupportChatSheet(
                messages = ui.chatMessages,
                loading = ui.chatLoading,
                onSend = { vm.sendChat(it) },
                onDismiss = { vm.setShowChatSheet(false) }
            )
        }

        if (ui.showServerSettingsDialog) {
            ServerSettingsDialog(
                currentUrl = ui.serverBaseUrl,
                onSave = { vm.updateServerUrl(it) },
                onDismiss = { vm.setShowServerSettings(false) }
            )
        }
    }
}
