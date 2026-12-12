package com.mahabaligym.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mahabaligym.app.data.model.*
import com.mahabaligym.app.ui.components.StatusPill
import com.mahabaligym.app.ui.components.formatInr
import com.mahabaligym.app.ui.theme.AmberGold
import com.mahabaligym.app.ui.theme.Emerald
import com.mahabaligym.app.ui.theme.Obsidian
import com.mahabaligym.app.ui.theme.Rose
import com.mahabaligym.app.ui.viewmodel.ChatMessageUi

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NotificationsSheet(
    notifications: List<NotificationItem>,
    onMarkAllRead: () -> Unit,
    onMarkOneRead: (String) -> Unit,
    onDismiss: () -> Unit
) {
    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("Notifications", fontWeight = FontWeight.Black, fontSize = 20.sp)
                TextButton(onClick = onMarkAllRead) {
                    Text("Mark all read")
                }
            }

            if (notifications.isEmpty()) {
                Text(
                    "No notifications right now.",
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(vertical = 20.dp)
                )
            } else {
                LazyColumn(
                    modifier = Modifier.heightIn(max = 420.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(notifications, key = { it.id }) { item ->
                        Surface(
                            onClick = { if (!item.read) onMarkOneRead(item.id) },
                            shape = RoundedCornerShape(14.dp),
                            color = if (item.read) MaterialTheme.colorScheme.surface else AmberGold.copy(alpha = 0.08f),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(item.title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                    if (!item.read) StatusPill("NEW", AmberGold)
                                }
                                Text(
                                    item.message,
                                    fontSize = 12.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Text(
                                    item.createdAt,
                                    fontSize = 10.sp,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                }
            }
            Spacer(Modifier.height(20.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SupportChatSheet(
    messages: List<ChatMessageUi>,
    loading: Boolean,
    onSend: (String) -> Unit,
    onDismiss: () -> Unit
) {
    var input by remember { mutableStateOf("") }

    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text("Mahabali Support Assistant", fontWeight = FontWeight.Black, fontSize = 19.sp)
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(320.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(messages) { msg ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = if (msg.isUser) Arrangement.End else Arrangement.Start
                    ) {
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = if (msg.isUser) AmberGold else MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.widthIn(max = 290.dp)
                        ) {
                            Text(
                                text = msg.text,
                                color = if (msg.isUser) Obsidian else MaterialTheme.colorScheme.onSurface,
                                fontSize = 13.sp,
                                modifier = Modifier.padding(12.dp)
                            )
                        }
                    }
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = input,
                    onValueChange = { input = it },
                    placeholder = { Text("Ask about plans, timings, QR pass...") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                FilledIconButton(
                    onClick = {
                        if (input.isNotBlank() && !loading) {
                            onSend(input)
                            input = ""
                        }
                    },
                    enabled = !loading && input.isNotBlank(),
                    colors = IconButtonDefaults.filledIconButtonColors(
                        containerColor = AmberGold,
                        contentColor = Obsidian
                    )
                ) {
                    if (loading) {
                        CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                    } else {
                        Icon(Icons.Rounded.Send, contentDescription = "Send")
                    }
                }
            }
            Spacer(Modifier.height(20.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PaymentCheckoutSheet(
    plans: List<Plan>,
    gateways: List<GatewayConfig>,
    targetMember: Member?,
    initialPlanId: String?,
    lastReceiptTxn: Transaction?,
    busy: Boolean,
    onCheckout: (CheckoutPaymentRequest, onError: (String) -> Unit) -> Unit,
    onDismiss: () -> Unit
) {
    var selectedPlanId by remember {
        mutableStateOf(initialPlanId ?: targetMember?.planId ?: plans.firstOrNull()?.id.orEmpty())
    }
    val enabledGateways = gateways.filter { it.enabled }.ifEmpty { gateways }
    var selectedGatewayId by remember {
        mutableStateOf(enabledGateways.firstOrNull()?.id ?: "razorpay")
    }
    var guestName by remember { mutableStateOf("") }
    var guestPhone by remember { mutableStateOf("+91 ") }
    var methodDetail by remember { mutableStateOf("athlete@okicici") }
    var error by remember { mutableStateOf<String?>(null) }

    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (lastReceiptTxn != null) {
                Icon(Icons.Rounded.CheckCircle, contentDescription = null, tint = Emerald, modifier = Modifier.size(44.dp))
                Text("Payment Successful!", fontWeight = FontWeight.Black, fontSize = 22.sp)
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Receipt: ${lastReceiptTxn.receiptNo}", fontWeight = FontWeight.Bold)
                        Text("Item: ${lastReceiptTxn.item}", fontSize = 13.sp)
                        Text("Method: ${lastReceiptTxn.gateway} (${lastReceiptTxn.methodDetail})", fontSize = 12.sp)
                        Text("Base: ${formatInr(lastReceiptTxn.baseAmount)} + GST: ${formatInr(lastReceiptTxn.gstAmount)}", fontSize = 12.sp)
                        Text("Total Paid: ${formatInr(lastReceiptTxn.amount)}", fontWeight = FontWeight.Black, fontSize = 16.sp, color = Emerald)
                    }
                }
                Button(
                    onClick = onDismiss,
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text("Done", fontWeight = FontWeight.ExtraBold)
                }
            } else {
                Text(
                    if (targetMember != null) "Renew / Upgrade Plan" else "Join Mahabali Gym",
                    fontWeight = FontWeight.Black,
                    fontSize = 20.sp
                )
                if (!error.isNullOrBlank()) {
                    Text(error!!, color = Rose, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }

                if (targetMember == null) {
                    OutlinedTextField(
                        value = guestName,
                        onValueChange = { guestName = it },
                        label = { Text("Full Name *") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = guestPhone,
                        onValueChange = { guestPhone = it },
                        label = { Text("Mobile Number *") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                } else {
                    Text("Member: ${targetMember.name} (${targetMember.id})", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                }

                Text("Choose Plan", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                plans.forEach { p ->
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        RadioButton(selected = selectedPlanId == p.id, onClick = { selectedPlanId = p.id })
                        Text("${p.name} • ${formatInr(p.price)} (${p.durationDays}d)", fontSize = 13.sp)
                    }
                }

                Text("Payment Method", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                enabledGateways.forEach { gw ->
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        RadioButton(selected = selectedGatewayId == gw.id, onClick = { selectedGatewayId = gw.id })
                        Text("${gw.name} (${gw.subtitle})", fontSize = 13.sp)
                    }
                }

                OutlinedTextField(
                    value = methodDetail,
                    onValueChange = { methodDetail = it },
                    label = { Text("UPI VPA / Card / Reference") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                val selectedPlan = plans.find { it.id == selectedPlanId }
                Button(
                    onClick = {
                        error = null
                        if (targetMember == null && (guestName.isBlank() || guestPhone.isBlank())) {
                            error = "Please enter your name and mobile number."
                            return@Button
                        }
                        onCheckout(
                            CheckoutPaymentRequest(
                                memberId = targetMember?.id,
                                memberName = if (targetMember == null) guestName.trim() else null,
                                memberPhone = if (targetMember == null) guestPhone.trim() else null,
                                planId = selectedPlanId,
                                gatewayId = selectedGatewayId,
                                methodDetail = methodDetail.trim()
                            )
                        ) { msg -> error = msg }
                    },
                    enabled = !busy,
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text(
                        "Pay ${selectedPlan?.let { formatInr(it.price) } ?: ""}",
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
fun ServerSettingsDialog(
    currentUrl: String,
    onSave: (String) -> Unit,
    onDismiss: () -> Unit
) {
    var urlText by remember { mutableStateOf(currentUrl) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Backend Server URL", fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    "Use HTTP port 4000 (not HTTPS port 44374). Tap a preset or enter your PC IP:",
                    fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    AssistChip(
                        onClick = { urlText = "http://10.0.2.2:4000/" },
                        label = { Text("Emulator", fontSize = 11.sp) }
                    )
                    AssistChip(
                        onClick = { urlText = "http://localhost:4000/" },
                        label = { Text("ADB Tunnel", fontSize = 11.sp) }
                    )
                }
                OutlinedTextField(
                    value = urlText,
                    onValueChange = { urlText = it },
                    label = { Text("API Base URL") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { if (urlText.isNotBlank()) onSave(urlText) },
                colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian)
            ) {
                Text("Save & Connect", fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}
