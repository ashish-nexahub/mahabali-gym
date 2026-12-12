package com.mahabaligym.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mahabaligym.app.data.model.GymState
import com.mahabaligym.app.ui.components.StatusPill
import com.mahabaligym.app.ui.components.formatInr
import com.mahabaligym.app.ui.theme.AmberGold
import com.mahabaligym.app.ui.theme.Emerald
import com.mahabaligym.app.ui.theme.Obsidian

@Composable
fun PublicHomeScreen(
    state: GymState,
    onSignIn: () -> Unit,
    onJoinNow: (planId: String?) -> Unit,
    onRegisterFree: () -> Unit,
    modifier: Modifier = Modifier
) {
    val coaches = state.staff.filter { it.role.equals("coach", ignoreCase = true) }
    val occupancyRatio = if (state.gymInfo.maxCapacity > 0) {
        (state.gymInfo.currentOccupancy.toFloat() / state.gymInfo.maxCapacity.toFloat()).coerceIn(0f, 1f)
    } else 0f

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Hero Banner
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(24.dp))
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF18181B), Color(0xFF27272A), Color(0xFF451A03))
                        )
                    )
                    .padding(20.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    StatusPill(text = "POWER • DISCIPLINE • LEGACY", color = AmberGold)
                    Text(
                        text = state.gymInfo.name.ifBlank { "Mahabali Gym" },
                        fontSize = 28.sp,
                        fontWeight = FontWeight.Black,
                        color = Color.White
                    )
                    Text(
                        text = state.gymInfo.tagline.ifBlank {
                            "Train with championship coaches, instant QR gate pass, and personalized diet & strength plans."
                        },
                        fontSize = 13.sp,
                        color = Color(0xFFD4D4D8)
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Button(
                            onClick = onSignIn,
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = AmberGold,
                                contentColor = Obsidian
                            ),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Icon(Icons.Rounded.Login, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Sign In", fontWeight = FontWeight.ExtraBold)
                        }

                        OutlinedButton(
                            onClick = onRegisterFree,
                            modifier = Modifier.weight(1f),
                            border = BorderStroke(1.dp, AmberGold),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = AmberGold),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Icon(Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("New Member", fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }

        // Live Floor Occupancy Card
        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Rounded.Groups, contentDescription = null, tint = Emerald)
                            Text("Live Arena Occupancy", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                        }
                        Text(
                            text = "${state.gymInfo.currentOccupancy} / ${state.gymInfo.maxCapacity}",
                            fontWeight = FontWeight.Black,
                            color = Emerald
                        )
                    }
                    LinearProgressIndicator(
                        progress = { occupancyRatio },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(999.dp)),
                        color = Emerald,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant
                    )
                    if (state.gymInfo.address.isNotBlank()) {
                        Text(
                            text = "${state.gymInfo.address} • ${state.gymInfo.phone}",
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        // Membership Plans
        item {
            Text(
                text = "Membership Plans",
                fontWeight = FontWeight.ExtraBold,
                fontSize = 18.sp
            )
        }

        items(state.plans, key = { it.id }) { plan ->
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(
                    width = if (plan.isRecommended) 1.5.dp else 1.dp,
                    color = if (plan.isRecommended) AmberGold else MaterialTheme.colorScheme.outline
                )
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            if (plan.badge.isNotBlank()) {
                                StatusPill(
                                    text = plan.badge.uppercase(),
                                    color = if (plan.isRecommended) AmberGold else Emerald
                                )
                                Spacer(Modifier.height(6.dp))
                            }
                            Text(plan.name, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                            Text(
                                "${plan.durationDays} Days Validity",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        Text(
                            text = formatInr(plan.price),
                            fontSize = 22.sp,
                            fontWeight = FontWeight.Black,
                            color = MaterialTheme.colorScheme.primary
                        )
                    }

                    if (plan.description.isNotBlank()) {
                        Text(
                            text = plan.description,
                            fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    plan.features.take(4).forEach { feature ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                Icons.Rounded.CheckCircle,
                                contentDescription = null,
                                tint = Emerald,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(feature, fontSize = 12.sp)
                        }
                    }

                    Button(
                        onClick = { onJoinNow(plan.id) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (plan.isRecommended) AmberGold else MaterialTheme.colorScheme.secondary,
                            contentColor = if (plan.isRecommended) Obsidian else MaterialTheme.colorScheme.onSecondary
                        )
                    ) {
                        Text("Join with ${plan.name}", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Coaches Showcase
        if (coaches.isNotEmpty()) {
            item {
                Text(
                    text = "Head Coaches",
                    fontWeight = FontWeight.ExtraBold,
                    fontSize = 18.sp,
                    modifier = Modifier.padding(top = 4.dp)
                )
            }
            items(coaches, key = { it.id }) { coach ->
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(46.dp)
                                .clip(CircleShape)
                                .background(AmberGold.copy(alpha = 0.18f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = coach.avatarInitials.ifBlank { coach.name.take(2).uppercase() },
                                fontWeight = FontWeight.Black,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(coach.name, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                            Text(
                                "${coach.title} • ${coach.specialty}",
                                fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                "${coach.experienceYears} yrs exp • ★ ${coach.rating}",
                                fontSize = 11.sp,
                                color = AmberGold,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        StatusPill(
                            text = if (coach.onDuty) "On Floor" else coach.shift,
                            color = if (coach.onDuty) Emerald else Color(0xFF71717A)
                        )
                    }
                }
            }
        }

        item { Spacer(Modifier.height(24.dp)) }
    }
}
