package com.mahabaligym.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mahabaligym.app.data.model.GymState
import com.mahabaligym.app.data.model.Member
import com.mahabaligym.app.ui.components.QrCodeImage
import com.mahabaligym.app.ui.components.StatTile
import com.mahabaligym.app.ui.components.StatusPill
import com.mahabaligym.app.ui.components.formatInr
import com.mahabaligym.app.ui.theme.*

enum class MemberTab(val label: String) {
    PASS("Member Pass"),
    WORKOUTS("Workouts & Diet"),
    HISTORY("History & Slips")
}

@Composable
fun MemberPortalScreen(
    state: GymState,
    loggedMemberId: String,
    selectedTab: MemberTab,
    busy: Boolean,
    onToggleCheckin: (String) -> Unit,
    onToggleWorkout: (memberId: String, day: String) -> Unit,
    onOpenPayment: (memberId: String, planId: String?) -> Unit,
    onOpenOnboarding: (Member) -> Unit,
    modifier: Modifier = Modifier
) {
    val member = state.members.find { it.id == loggedMemberId } ?: state.members.firstOrNull()
    if (member == null) {
        Box(modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("Member profile not found.")
        }
        return
    }

    if (!member.onboardingComplete) {
        Column(
            modifier = modifier
                .fillMaxSize()
                .padding(20.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, AmberGold.copy(alpha = 0.5f))
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Icon(
                        Icons.Rounded.VerifiedUser,
                        contentDescription = null,
                        tint = AmberGold,
                        modifier = Modifier.size(48.dp)
                    )
                    Text(
                        "Complete Admission & Health Declaration",
                        fontWeight = FontWeight.Black,
                        fontSize = 19.sp
                    )
                    Text(
                        "Submit your Emergency Contact, Aadhaar No, Address, Physical & Resting BPM baseline, and sign the Health Declaration to unlock your QR Member Pass & Workouts.",
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Button(
                        onClick = { onOpenOnboarding(member) },
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Text("Complete Admission Profile", fontWeight = FontWeight.ExtraBold)
                    }
                }
            }
        }
        return
    }

    val memberTxns = state.transactions.filter { it.memberId == member.id }
    val myAttendance = state.attendanceLogs.filter { it.memberId == member.id }
    val completedCount = member.workoutPlan.count { it.completed }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header Card
        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            "MEMBER ACCOUNT • ${member.id}",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text("Welcome, ${member.name}", fontWeight = FontWeight.Black, fontSize = 20.sp)
                        Text(
                            "${member.planName} • Coach: ${member.coachName}",
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    FilledTonalButton(
                        onClick = { onOpenPayment(member.id, member.planId) },
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.CreditCard, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Renew", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        when (selectedTab) {
            MemberTab.PASS -> {
                // Digital Boarding Pass + QR
                item {
                    Surface(
                        shape = RoundedCornerShape(24.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.5.dp, AmberGold.copy(alpha = 0.5f))
                    ) {
                        Column {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(
                                        Brush.horizontalGradient(listOf(AmberGold, Color(0xFFF97316)))
                                    )
                                    .padding(horizontal = 16.dp, vertical = 12.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        "MAHABALI GYM • MEMBER PASS",
                                        fontWeight = FontWeight.Black,
                                        color = Obsidian,
                                        fontSize = 13.sp
                                    )
                                    Surface(
                                        shape = RoundedCornerShape(999.dp),
                                        color = Obsidian
                                    ) {
                                        Text(
                                            member.status.uppercase(),
                                            color = AmberGold,
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.Bold,
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                        )
                                    }
                                }
                            }

                            Column(
                                modifier = Modifier.padding(16.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(14.dp)
                            ) {
                                QrCodeImage(value = member.qrToken, sizeDp = 156.dp)
                                Text(
                                    text = member.qrToken,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 13.sp,
                                    color = MaterialTheme.colorScheme.primary
                                )

                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(14.dp))
                                        .background(MaterialTheme.colorScheme.surfaceVariant)
                                        .padding(12.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column {
                                        Text("JOIN DATE", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        Text(member.joinDate, fontWeight = FontWeight.Black, color = Emerald)
                                    }
                                    Column(horizontalAlignment = Alignment.End) {
                                        Text("EXPIRY DATE", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        Text(member.expiryDate, fontWeight = FontWeight.Black, color = Rose)
                                    }
                                }

                                Button(
                                    onClick = { onToggleCheckin(member.id) },
                                    enabled = !busy,
                                    modifier = Modifier.fillMaxWidth(),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = if (member.checkedIn) Emerald else AmberGold,
                                        contentColor = Obsidian
                                    ),
                                    shape = RoundedCornerShape(14.dp)
                                ) {
                                    Icon(Icons.Rounded.QrCodeScanner, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(8.dp))
                                    Text(
                                        if (member.checkedIn) "Checked In (Tap to Check Out)" else "QR Check-In to Gym",
                                        fontWeight = FontWeight.ExtraBold
                                    )
                                }
                            }
                        }
                    }
                }

                // Physical & Streak Tiles
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        StatTile(
                            title = "Weight",
                            value = member.weightKg?.let { "$it kg" } ?: "Pending",
                            icon = Icons.Rounded.MonitorWeight,
                            tint = Color(0xFFF97316),
                            modifier = Modifier.weight(1f)
                        )
                        StatTile(
                            title = "Resting BPM",
                            value = member.restingBpm?.let { "$it bpm" } ?: "Pending",
                            icon = Icons.Rounded.Favorite,
                            tint = Rose,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        StatTile(
                            title = "Streak (${member.totalCheckins} visits)",
                            value = "${member.streakDays} days",
                            icon = Icons.Rounded.LocalFireDepartment,
                            tint = AmberGold,
                            modifier = Modifier.weight(1f)
                        )
                        StatTile(
                            title = "Daily Kcal Target",
                            value = "${member.dietPlan.calories} kcal",
                            icon = Icons.Rounded.Restaurant,
                            tint = Sky,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }

                // Admission & KYC Card
                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Admission & Contact Profile", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                            Text("Mobile: ${member.phone}", fontSize = 13.sp)
                            Text("Email: ${member.email}", fontSize = 13.sp)
                            Text(
                                "Emergency: ${member.emergencyContactName} (${member.emergencyContactPhone})",
                                fontSize = 13.sp
                            )
                            Text("Goal: ${member.goal}", fontSize = 13.sp)
                        }
                    }
                }
            }

            MemberTab.WORKOUTS -> {
                item {
                    Text(
                        text = if (member.coachId == "UNASSIGNED") {
                            "Week-1 Starter Guide ($completedCount/${member.workoutPlan.size})"
                        } else {
                            "Coach Workout Plan ($completedCount/${member.workoutPlan.size})"
                        },
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 17.sp
                    )
                }

                items(member.workoutPlan, key = { it.day }) { item ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = if (item.completed) Emerald.copy(alpha = 0.1f) else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(
                            1.dp,
                            if (item.completed) Emerald.copy(alpha = 0.5f) else MaterialTheme.colorScheme.outline
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onToggleWorkout(member.id, item.day) }
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.Top,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Icon(
                                imageVector = if (item.completed) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                                contentDescription = null,
                                tint = if (item.completed) Emerald else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    "${item.day.uppercase()} • ${item.focus}",
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 13.sp,
                                    color = MaterialTheme.colorScheme.primary
                                )
                                Spacer(Modifier.height(4.dp))
                                Text(item.exercises, fontSize = 13.sp)
                            }
                        }
                    }
                }

                // Diet Macros Card
                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Daily Diet & Macros", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                MacroBadge("Calories", "${member.dietPlan.calories}")
                                MacroBadge("Protein", "${member.dietPlan.proteinG}g")
                                MacroBadge("Carbs", "${member.dietPlan.carbsG}g")
                                MacroBadge("Fats", "${member.dietPlan.fatsG}g")
                            }
                            if (member.dietPlan.notes.isNotBlank()) {
                                Text(
                                    member.dietPlan.notes,
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }

                // Personal Records
                item {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Personal Records (PRs)", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                            if (member.prs.isEmpty()) {
                                Text("No PRs logged yet. Ask your coach to record your lifts!", fontSize = 12.sp)
                            } else {
                                member.prs.forEach { pr ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text(pr.lift, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                        Text("${pr.value} (${pr.date})", fontWeight = FontWeight.Bold, color = AmberGold, fontSize = 13.sp)
                                    }
                                }
                            }
                        }
                    }
                }
            }

            MemberTab.HISTORY -> {
                item {
                    Text("Recent Attendance", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                }
                if (myAttendance.isEmpty()) {
                    item {
                        Text("No check-ins recorded yet.", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                } else {
                    items(myAttendance.take(15), key = { it.id }) { log ->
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
                                Column {
                                    Text(log.type, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                    Text("${log.date} at ${log.time} • ${log.zone}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                StatusPill(
                                    text = log.type,
                                    color = if (log.type == "Check-In") Emerald else Sky
                                )
                            }
                        }
                    }
                }

                item {
                    Text("Payment Receipts", fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                }
                if (memberTxns.isEmpty()) {
                    item {
                        Text("No transactions found.", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                } else {
                    items(memberTxns, key = { it.id }) { txn ->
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
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(txn.item, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                    Text(
                                        "${txn.receiptNo} • ${txn.gateway} • ${txn.createdAt}",
                                        fontSize = 11.sp,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Column(horizontalAlignment = Alignment.End) {
                                    Text(formatInr(txn.amount), fontWeight = FontWeight.Black, color = Emerald)
                                    Text(txn.status, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                        }
                    }
                }
            }
        }

        item { Spacer(Modifier.height(20.dp)) }
    }
}

@Composable
private fun MacroBadge(label: String, value: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value, fontWeight = FontWeight.Black, fontSize = 16.sp, color = MaterialTheme.colorScheme.primary)
        Text(label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}
