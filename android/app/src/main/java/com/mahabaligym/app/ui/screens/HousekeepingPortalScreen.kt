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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mahabaligym.app.data.model.GymState
import com.mahabaligym.app.ui.components.StatusPill
import com.mahabaligym.app.ui.components.formatInr
import com.mahabaligym.app.ui.theme.*
import kotlin.math.roundToInt

enum class HousekeepingTab(val label: String) {
    DUTIES("Checklist"),
    OPERATIONS("Materials & Repairs"),
    CALENDAR("Calendar & Leave"),
    SLIPS("Slips & Support")
}

@Composable
fun HousekeepingPortalScreen(
    state: GymState,
    loggedStaffId: String,
    selectedTab: HousekeepingTab,
    busy: Boolean,
    punchError: String?,
    onGpsPunch: (staffId: String, openLocationAllowed: Boolean) -> Unit,
    onToggleTask: (taskId: String) -> Unit,
    onCreateTask: (zone: String, task: String, assignedTo: String) -> Unit,
    onRequestMaterial: (
        itemName: String,
        category: String,
        quantity: String,
        urgency: String,
        notes: String,
        requestedBy: String
    ) -> Unit,
    onReportIssue: (
        zone: String,
        equipment: String,
        description: String,
        severity: String,
        reportedBy: String,
        estimatedCost: Int?
    ) -> Unit,
    onSubmitAttendanceRequest: (staffId: String, workDate: String, requestType: String, reason: String) -> Unit,
    onRaiseItTicket: (title: String, category: String, priority: String, description: String) -> Unit,
    modifier: Modifier = Modifier
) {
    val hkStaff = state.staff.filter { it.role.equals("housekeeping", ignoreCase = true) }
    val activeStaff = hkStaff.find { it.id == loggedStaffId } ?: hkStaff.firstOrNull()
    if (activeStaff == null) {
        Box(modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("Housekeeping profile not found.")
        }
        return
    }

    val completedCount = state.housekeepingTasks.count { it.completed }
    val totalTasks = state.housekeepingTasks.size.coerceAtLeast(1)
    val hygienePct = ((completedCount.toFloat() / totalTasks.toFloat()) * 100f).roundToInt()
    val myPunchLogs = state.staffPunchLogs.filter { it.staffId == activeStaff.id }
    val mySlips = state.salarySlips.filter { it.staffId == activeStaff.id }
    val myCalendar = state.staffAttendanceCalendar.filter { it.staffId == activeStaff.id }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header + GPS Punch
        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        "HOUSEKEEPING PORTAL • ${activeStaff.id}",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = Emerald
                    )
                    Text(activeStaff.name, fontWeight = FontWeight.Black, fontSize = 21.sp)
                    Text(
                        "${activeStaff.title} • Shift: ${activeStaff.shift}",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    StatusPill(
                        text = if (activeStaff.openLocationAllowed) {
                            "Open Location Authority Enabled"
                        } else {
                            "Geofence Active: ${state.gymInfo.geofenceRadiusMeters}m Arena Limit"
                        },
                        color = if (activeStaff.openLocationAllowed) Sky else AmberGold
                    )

                    Button(
                        onClick = { onGpsPunch(activeStaff.id, activeStaff.openLocationAllowed) },
                        enabled = !busy,
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (activeStaff.onDuty) Rose else Emerald,
                            contentColor = if (activeStaff.onDuty) MaterialTheme.colorScheme.onPrimary else Obsidian
                        ),
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Icon(Icons.Rounded.MyLocation, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(
                            if (activeStaff.onDuty) "Punch Out (GPS)" else "Punch In (GPS)",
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
            HousekeepingTab.DUTIES -> {
                // Sanitization Score
                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Emerald.copy(alpha = 0.10f),
                        border = BorderStroke(1.dp, Emerald.copy(alpha = 0.35f))
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text("Today's Sanitization Score", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                    Text(
                                        "$completedCount of ${state.housekeepingTasks.size} zones cleaned",
                                        fontSize = 12.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Text("$hygienePct%", fontWeight = FontWeight.Black, fontSize = 26.sp, color = Emerald)
                            }
                            LinearProgressIndicator(
                                progress = { (hygienePct / 100f).coerceIn(0f, 1f) },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(8.dp)
                                    .clip(RoundedCornerShape(999.dp)),
                                color = Emerald
                            )
                        }
                    }
                }

                items(state.housekeepingTasks, key = { it.id }) { task ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = if (task.completed) Emerald.copy(alpha = 0.1f) else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(
                            1.dp,
                            if (task.completed) Emerald.copy(alpha = 0.5f) else MaterialTheme.colorScheme.outline
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onToggleTask(task.id) }
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.Top,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Icon(
                                imageVector = if (task.completed) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                                contentDescription = null,
                                tint = if (task.completed) Emerald else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(task.zone, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                    Text(task.shiftSlot, fontSize = 11.sp, color = AmberGold, fontWeight = FontWeight.SemiBold)
                                }
                                Spacer(Modifier.height(4.dp))
                                Text(task.task, fontSize = 13.sp)
                            }
                        }
                    }
                }

                item {
                    AddHousekeepingTaskCard(
                        staffName = activeStaff.name,
                        busy = busy,
                        onAdd = onCreateTask
                    )
                }
            }

            HousekeepingTab.OPERATIONS -> {
                item {
                    RequestMaterialCard(
                        staffName = activeStaff.name,
                        busy = busy,
                        onSubmit = onRequestMaterial
                    )
                }

                if (state.materialRequirements.isNotEmpty()) {
                    item {
                        Text("Recent Material Requests", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    }
                    items(state.materialRequirements.take(8), key = { it.id }) { req ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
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
                                    Text("${req.itemName} (${req.quantity})", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                    Text("${req.category} • ${req.urgency}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                StatusPill(req.status, if (req.status == "Delivered") Emerald else AmberGold)
                            }
                        }
                    }
                }

                item {
                    ReportMaintenanceCard(
                        staffName = activeStaff.name,
                        busy = busy,
                        onSubmit = onReportIssue
                    )
                }

                if (state.maintenanceIssues.isNotEmpty()) {
                    item {
                        Text("Reported Equipment Issues", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    }
                    items(state.maintenanceIssues.take(8), key = { it.id }) { issue ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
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
                                    Text("${issue.equipment} • ${issue.zone}", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                    Text(issue.description, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                StatusPill(issue.status, if (issue.status == "Resolved") Emerald else Rose)
                            }
                        }
                    }
                }
            }

            HousekeepingTab.CALENDAR -> {
                item {
                    StaffLeaveRequestCard(
                        staffId = activeStaff.id,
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
                                    "In: ${entry.punchInTime ?: "--"} | Out: ${entry.punchOutTime ?: "--"}",
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            StatusPill(
                                text = entry.dayStatus,
                                color = if (entry.dayStatus == "Present") Emerald else AmberGold
                            )
                        }
                    }
                }
            }

            HousekeepingTab.SLIPS -> {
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
                                Text("Base ${formatInr(slip.basePay)} • ${slip.paymentMode}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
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
private fun AddHousekeepingTaskCard(
    staffName: String,
    busy: Boolean,
    onAdd: (zone: String, task: String, assignedTo: String) -> Unit
) {
    var zone by remember { mutableStateOf("Cardio Deck & Rowers") }
    var desc by remember { mutableStateOf("") }

    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Add Quick Zone Duty", fontWeight = FontWeight.Bold, fontSize = 14.sp)
            OutlinedTextField(
                value = zone,
                onValueChange = { zone = it },
                label = { Text("Zone") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = desc,
                onValueChange = { desc = it },
                label = { Text("Task Description") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Button(
                onClick = {
                    onAdd(zone.trim(), desc.trim(), staffName)
                    desc = ""
                },
                enabled = !busy && desc.isNotBlank(),
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Add Task", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun RequestMaterialCard(
    staffName: String,
    busy: Boolean,
    onSubmit: (String, String, String, String, String, String) -> Unit
) {
    var itemName by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("Sanitization") }
    var quantity by remember { mutableStateOf("") }
    var urgency by remember { mutableStateOf("Urgent") }
    var notes by remember { mutableStateOf("") }

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Request Supplies / Materials", fontWeight = FontWeight.Bold, fontSize = 15.sp)
            OutlinedTextField(
                value = itemName,
                onValueChange = { itemName = it },
                label = { Text("Item Name *") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = category,
                    onValueChange = { category = it },
                    label = { Text("Category") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = quantity,
                    onValueChange = { quantity = it },
                    label = { Text("Quantity *") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Normal", "High", "Urgent").forEach { u ->
                    FilterChip(selected = urgency == u, onClick = { urgency = u }, label = { Text(u) })
                }
            }
            OutlinedTextField(
                value = notes,
                onValueChange = { notes = it },
                label = { Text("Notes") },
                modifier = Modifier.fillMaxWidth()
            )
            Button(
                onClick = {
                    onSubmit(itemName.trim(), category.trim(), quantity.trim(), urgency, notes.trim(), staffName)
                    itemName = ""
                    quantity = ""
                    notes = ""
                },
                enabled = !busy && itemName.isNotBlank() && quantity.isNotBlank(),
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Submit Material Request", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun ReportMaintenanceCard(
    staffName: String,
    busy: Boolean,
    onSubmit: (String, String, String, String, String, Int?) -> Unit
) {
    var zone by remember { mutableStateOf("Free Weights & Power Racks") }
    var equipment by remember { mutableStateOf("") }
    var description by remember { mutableStateOf("") }
    var severity by remember { mutableStateOf("High") }
    var estCost by remember { mutableStateOf("1500") }

    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Report Equipment / Facility Issue", fontWeight = FontWeight.Bold, fontSize = 15.sp)
            OutlinedTextField(
                value = zone,
                onValueChange = { zone = it },
                label = { Text("Zone") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = equipment,
                onValueChange = { equipment = it },
                label = { Text("Equipment / Fixture *") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = description,
                onValueChange = { description = it },
                label = { Text("Issue Description *") },
                modifier = Modifier.fillMaxWidth()
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Medium", "High", "Critical").forEach { s ->
                    FilterChip(selected = severity == s, onClick = { severity = s }, label = { Text(s) })
                }
            }
            OutlinedTextField(
                value = estCost,
                onValueChange = { estCost = it },
                label = { Text("Estimated Repair Cost (₹)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Button(
                onClick = {
                    onSubmit(
                        zone.trim(),
                        equipment.trim(),
                        description.trim(),
                        severity,
                        staffName,
                        estCost.toIntOrNull()
                    )
                    equipment = ""
                    description = ""
                },
                enabled = !busy && equipment.isNotBlank() && description.isNotBlank(),
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = Rose, contentColor = MaterialTheme.colorScheme.onPrimary),
                shape = RoundedCornerShape(12.dp)
            ) {
                Text("Report Maintenance Issue", fontWeight = FontWeight.Bold)
            }
        }
    }
}
