package com.mahabaligym.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mahabaligym.app.data.model.GymState
import com.mahabaligym.app.data.model.WorkoutItem
import com.mahabaligym.app.ui.components.StatTile
import com.mahabaligym.app.ui.components.StatusPill
import com.mahabaligym.app.ui.components.formatInr
import com.mahabaligym.app.ui.theme.*
import java.time.LocalDate

enum class CoachTab(val label: String) {
    PUNCH("Overview & GPS"),
    CLIENTS("My Members"),
    CALENDAR("Calendar & Leave"),
    SLIPS("Slips & Support")
}

@Composable
fun CoachPortalScreen(
    state: GymState,
    loggedCoachId: String,
    selectedTab: CoachTab,
    busy: Boolean,
    punchError: String?,
    onGpsPunch: (staffId: String, openLocationAllowed: Boolean) -> Unit,
    onUpdateWorkout: (memberId: String, updatedPlan: List<WorkoutItem>) -> Unit,
    onUpdateDietAndPr: (
        memberId: String,
        calories: Int,
        proteinG: Int,
        carbsG: Int,
        fatsG: Int,
        notes: String,
        prLift: String?,
        prValue: String?
    ) -> Unit,
    onSubmitAttendanceRequest: (staffId: String, workDate: String, requestType: String, reason: String) -> Unit,
    onRaiseItTicket: (title: String, category: String, priority: String, description: String) -> Unit,
    modifier: Modifier = Modifier
) {
    val coaches = state.staff.filter { it.role.equals("coach", ignoreCase = true) }
    val coach = coaches.find { it.id == loggedCoachId } ?: coaches.firstOrNull()
    if (coach == null) {
        Box(modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("Coach profile not found.")
        }
        return
    }

    val assignedMembers = state.members.filter { it.coachId == coach.id }
    var selectedMemberId by remember(coach.id, assignedMembers.size) {
        mutableStateOf(assignedMembers.firstOrNull()?.id ?: state.members.firstOrNull()?.id.orEmpty())
    }
    val activeClient = assignedMembers.find { it.id == selectedMemberId }
        ?: assignedMembers.firstOrNull()
        ?: state.members.firstOrNull()

    val myPunchLogs = state.staffPunchLogs.filter { it.staffId == coach.id }
    val latestPunch = myPunchLogs.firstOrNull()
    val mySlips = state.salarySlips.filter { it.staffId == coach.id }
    val myCalendar = state.staffAttendanceCalendar.filter { it.staffId == coach.id }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Coach Header + GPS Punch CTA
        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        "COACH PORTAL • ${coach.id}",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(coach.name, fontWeight = FontWeight.Black, fontSize = 21.sp)
                    Text(
                        "${coach.title} • Shift: ${coach.shift}",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    StatusPill(
                        text = if (coach.openLocationAllowed) {
                            "Open Location Authority Enabled"
                        } else {
                            "Geofence Active: ${state.gymInfo.geofenceRadiusMeters}m Arena Limit"
                        },
                        color = if (coach.openLocationAllowed) Sky else AmberGold
                    )

                    Button(
                        onClick = { onGpsPunch(coach.id, coach.openLocationAllowed) },
                        enabled = !busy,
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (coach.onDuty) Rose else Emerald,
                            contentColor = if (coach.onDuty) MaterialTheme.colorScheme.onPrimary else Obsidian
                        ),
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Icon(Icons.Rounded.MyLocation, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(
                            if (coach.onDuty) "Punch Out (GPS Location)" else "Punch In (GPS Location)",
                            fontWeight = FontWeight.ExtraBold
                        )
                    }

                    if (!punchError.isNullOrBlank()) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = Rose.copy(alpha = 0.14f)
                        ) {
                            Text(
                                punchError,
                                color = Rose,
                                fontSize = 12.sp,
                                modifier = Modifier.padding(10.dp)
                            )
                        }
                    }
                }
            }
        }

        when (selectedTab) {
            CoachTab.PUNCH -> {
                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            StatusPill(
                                text = if (coach.onDuty) "Punched In (On Floor)" else "Punched Out",
                                color = if (coach.onDuty) Emerald else AmberGold
                            )
                            Text(
                                text = latestPunch?.let {
                                    "Last ${it.action} at ${it.time} (${it.date})"
                                } ?: "No GPS punch recorded yet today",
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp
                            )
                            if (latestPunch != null) {
                                Text(
                                    latestPunch.locationLabel,
                                    fontSize = 12.sp,
                                    color = Emerald
                                )
                            }
                        }
                    }
                }

                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        StatTile(
                            title = "Assigned Members",
                            value = assignedMembers.size.toString(),
                            icon = Icons.Rounded.Groups,
                            tint = AmberGold,
                            modifier = Modifier.weight(1f)
                        )
                        StatTile(
                            title = "PT Sessions",
                            value = coach.sessionsCompletedMonth.toString(),
                            icon = Icons.Rounded.FitnessCenter,
                            tint = Emerald,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }

                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        StatTile(
                            title = "Coach Rating",
                            value = "★ ${coach.rating}",
                            icon = Icons.Rounded.Star,
                            tint = AmberGold,
                            modifier = Modifier.weight(1f)
                        )
                        StatTile(
                            title = "Est. Monthly Pay",
                            value = formatInr(coach.baseSalary + coach.commission - coach.deductions),
                            icon = Icons.Rounded.AccountBalanceWallet,
                            tint = Sky,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }

            CoachTab.CLIENTS -> {
                item {
                    Text("Assigned Athletes (${assignedMembers.size})", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                }

                items(assignedMembers, key = { it.id }) { m ->
                    val selected = activeClient?.id == m.id
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = if (selected) AmberGold.copy(alpha = 0.12f) else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(
                            1.dp,
                            if (selected) AmberGold else MaterialTheme.colorScheme.outline
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { selectedMemberId = m.id }
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(m.name, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                Text("${m.planName} • Streak ${m.streakDays}d", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            StatusPill(
                                text = if (m.checkedIn) "In Gym" else "Away",
                                color = if (m.checkedIn) Emerald else Sky
                            )
                        }
                    }
                }

                if (activeClient != null) {
                    item {
                        CoachClientEditor(
                            client = activeClient,
                            busy = busy,
                            onSaveWorkout = { newPlan -> onUpdateWorkout(activeClient.id, newPlan) },
                            onSaveDietAndPr = { cal, prot, carbs, fats, notes, lift, value ->
                                onUpdateDietAndPr(activeClient.id, cal, prot, carbs, fats, notes, lift, value)
                            }
                        )
                    }
                }
            }

            CoachTab.CALENDAR -> {
                item {
                    StaffLeaveRequestCard(
                        staffId = coach.id,
                        busy = busy,
                        onSubmit = onSubmitAttendanceRequest
                    )
                }
                item {
                    Text("Monthly Attendance Calendar", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                }
                items(myCalendar, key = { it.id }) { entry ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("${entry.workDate} • ${entry.dayStatus}", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text(
                                    "In: ${entry.punchInTime ?: "--"} | Out: ${entry.punchOutTime ?: "--"} (${entry.hoursWorked}h)",
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (entry.requestType != "None") {
                                    Text(
                                        "Request: ${entry.requestType} (${entry.requestStatus})",
                                        fontSize = 11.sp,
                                        color = AmberGold
                                    )
                                }
                            }
                            StatusPill(
                                text = entry.dayStatus,
                                color = if (entry.dayStatus == "Present") Emerald else AmberGold
                            )
                        }
                    }
                }
            }

            CoachTab.SLIPS -> {
                item {
                    Text("Salary Slips", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                }
                items(mySlips, key = { it.id }) { slip ->
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(14.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(slip.month, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                Text(
                                    "Base ${formatInr(slip.basePay)} + Bonus ${formatInr(slip.bonusOrCommission)} - Ded ${formatInr(slip.deductions)}",
                                    fontSize = 11.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Text(formatInr(slip.netPay), fontWeight = FontWeight.Black, color = Emerald, fontSize = 16.sp)
                        }
                    }
                }

                item {
                    Text("Recent GPS Punches", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                }
                items(myPunchLogs.take(10), key = { it.id }) { p ->
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text("${p.action} • ${p.date} at ${p.time}", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text(p.locationLabel, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }

                item {
                    ItSupportFormCard(busy = busy, onRaiseTicket = onRaiseItTicket)
                }
            }
        }

        item { Spacer(Modifier.height(20.dp)) }
    }
}

@Composable
private fun CoachClientEditor(
    client: com.mahabaligym.app.data.model.Member,
    busy: Boolean,
    onSaveWorkout: (List<WorkoutItem>) -> Unit,
    onSaveDietAndPr: (Int, Int, Int, Int, String, String?, String?) -> Unit
) {
    var day by remember(client.id) { mutableStateOf("Fri") }
    var focus by remember(client.id) { mutableStateOf("Hypertrophy & Core") }
    var exercises by remember(client.id) {
        mutableStateOf("Incline DB Press 4x10, Weighted Pull-ups 4x8, Hanging Leg Raise 3x15")
    }
    var calories by remember(client.id) { mutableStateOf(client.dietPlan.calories.toString()) }
    var protein by remember(client.id) { mutableStateOf(client.dietPlan.proteinG.toString()) }
    var prLift by remember(client.id) { mutableStateOf("Deadlift") }
    var prValue by remember(client.id) { mutableStateOf("") }

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Edit Plan for ${client.name}", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
            OutlinedTextField(
                value = day,
                onValueChange = { day = it },
                label = { Text("Day (e.g. Mon, Tue, Fri)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = focus,
                onValueChange = { focus = it },
                label = { Text("Workout Focus") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = exercises,
                onValueChange = { exercises = it },
                label = { Text("Exercises & Sets") },
                modifier = Modifier.fillMaxWidth()
            )
            Button(
                onClick = {
                    val updated = client.workoutPlan.filterNot { it.day.equals(day.trim(), ignoreCase = true) } +
                        WorkoutItem(day.trim(), focus.trim(), exercises.trim(), completed = false)
                    onSaveWorkout(updated)
                },
                enabled = !busy && day.isNotBlank() && exercises.isNotBlank(),
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Assign Workout Block", fontWeight = FontWeight.Bold)
            }

            HorizontalDivider()

            Text("Diet Target & Personal Record", fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = calories,
                    onValueChange = { calories = it },
                    label = { Text("Calories") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = protein,
                    onValueChange = { protein = it },
                    label = { Text("Protein (g)") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = prLift,
                    onValueChange = { prLift = it },
                    label = { Text("PR Lift") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = prValue,
                    onValueChange = { prValue = it },
                    label = { Text("PR Value (e.g. 170 kg)") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
            }
            OutlinedButton(
                onClick = {
                    onSaveDietAndPr(
                        calories.toIntOrNull() ?: client.dietPlan.calories,
                        protein.toIntOrNull() ?: client.dietPlan.proteinG,
                        client.dietPlan.carbsG,
                        client.dietPlan.fatsG,
                        client.dietPlan.notes,
                        prLift.takeIf { prValue.isNotBlank() },
                        prValue.takeIf { prValue.isNotBlank() }
                    )
                },
                enabled = !busy,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Update Diet & Log PR", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun StaffLeaveRequestCard(
    staffId: String,
    busy: Boolean,
    onSubmit: (staffId: String, workDate: String, requestType: String, reason: String) -> Unit
) {
    var workDate by remember { mutableStateOf(LocalDate.now().toString()) }
    var requestType by remember { mutableStateOf("Leave") }
    var reason by remember { mutableStateOf("") }

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Submit Leave / Regularize Request", fontWeight = FontWeight.Bold, fontSize = 15.sp)
            OutlinedTextField(
                value = workDate,
                onValueChange = { workDate = it },
                label = { Text("Date (YYYY-MM-DD)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Leave", "Regularize", "Half-Day").forEach { type ->
                    FilterChip(
                        selected = requestType == type,
                        onClick = { requestType = type },
                        label = { Text(type) }
                    )
                }
            }
            OutlinedTextField(
                value = reason,
                onValueChange = { reason = it },
                label = { Text("Reason") },
                modifier = Modifier.fillMaxWidth()
            )
            Button(
                onClick = {
                    onSubmit(staffId, workDate.trim(), requestType, reason.trim())
                    reason = ""
                },
                enabled = !busy && workDate.isNotBlank() && reason.isNotBlank(),
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Submit Request", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun ItSupportFormCard(
    busy: Boolean,
    onRaiseTicket: (title: String, category: String, priority: String, description: String) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("App / Portal Bug") }
    var priority by remember { mutableStateOf("Medium") }
    var description by remember { mutableStateOf("") }

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("IT Support (NexaHub)", fontWeight = FontWeight.Bold, fontSize = 15.sp)
            OutlinedTextField(
                value = title,
                onValueChange = { title = it },
                label = { Text("Issue Title") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Low", "Medium", "High").forEach { p ->
                    FilterChip(selected = priority == p, onClick = { priority = p }, label = { Text(p) })
                }
            }
            OutlinedTextField(
                value = description,
                onValueChange = { description = it },
                label = { Text("Describe the issue") },
                modifier = Modifier.fillMaxWidth()
            )
            Button(
                onClick = {
                    onRaiseTicket(title.trim(), category, priority, description.trim())
                    title = ""
                    description = ""
                },
                enabled = !busy && title.isNotBlank() && description.isNotBlank(),
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Raise IT Ticket", fontWeight = FontWeight.Bold)
            }
        }
    }
}
