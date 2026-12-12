package com.mahabaligym.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mahabaligym.app.data.model.*
import com.mahabaligym.app.ui.theme.AmberGold
import com.mahabaligym.app.ui.theme.Emerald
import com.mahabaligym.app.ui.theme.Obsidian
import com.mahabaligym.app.ui.theme.Rose

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LoginBottomSheet(
    busy: Boolean,
    onDismiss: () -> Unit,
    onLogin: (userId: String, password: String, onResult: (String?) -> Unit) -> Unit,
    onForgotPassword: (
        userId: String,
        phoneOrEmail: String,
        newPassword: String,
        onResult: (Result<ForgotPasswordResponse>) -> Unit
    ) -> Unit
) {
    var isForgotMode by remember { mutableStateOf(false) }
    var userId by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var showPassword by remember { mutableStateOf(false) }
    var phoneOrEmail by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }
    var error by remember { mutableStateOf<String?>(null) }
    var success by remember { mutableStateOf<String?>(null) }

    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(
                text = if (isForgotMode) "Reset Password" else "Sign In to Mahabali Gym",
                fontWeight = FontWeight.Black,
                fontSize = 20.sp
            )
            Text(
                text = "Member, Coach & Housekeeping Mobile Portal",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            if (!success.isNullOrBlank()) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Emerald.copy(alpha = 0.14f)
                ) {
                    Text(
                        text = success!!,
                        color = Emerald,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }

            if (!error.isNullOrBlank()) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = Rose.copy(alpha = 0.14f)
                ) {
                    Text(
                        text = error!!,
                        color = Rose,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(12.dp)
                    )
                }
            }

            OutlinedTextField(
                value = userId,
                onValueChange = { userId = it },
                label = { Text("User ID or Mobile Number") },
                placeholder = { Text("e.g. MEM-101, COACH-01, HK-01") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )

            if (!isForgotMode) {
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password") },
                    singleLine = true,
                    visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    trailingIcon = {
                        IconButton(onClick = { showPassword = !showPassword }) {
                            Icon(
                                if (showPassword) Icons.Rounded.VisibilityOff else Icons.Rounded.Visibility,
                                contentDescription = "Toggle password"
                            )
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                )

                TextButton(
                    onClick = {
                        isForgotMode = true
                        error = null
                        success = null
                    },
                    modifier = Modifier.align(Alignment.End)
                ) {
                    Text("Forgot Password?")
                }

                Button(
                    onClick = {
                        error = null
                        if (userId.isBlank() || password.isBlank()) {
                            error = "Please enter your User ID and Password."
                            return@Button
                        }
                        onLogin(userId, password) { errMsg ->
                            if (errMsg != null) error = errMsg
                        }
                    },
                    enabled = !busy,
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    if (busy) {
                        CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                    } else {
                        Text("Sign In", fontWeight = FontWeight.ExtraBold)
                    }
                }
            } else {
                OutlinedTextField(
                    value = phoneOrEmail,
                    onValueChange = { phoneOrEmail = it },
                    label = { Text("Registered Phone or Email") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = newPassword,
                    onValueChange = { newPassword = it },
                    label = { Text("New Password") },
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation(),
                    modifier = Modifier.fillMaxWidth()
                )

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(
                        onClick = { isForgotMode = false; error = null },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Back")
                    }
                    Button(
                        onClick = {
                            error = null
                            if (userId.isBlank() || phoneOrEmail.isBlank() || newPassword.isBlank()) {
                                error = "Fill all fields to reset password."
                                return@Button
                            }
                            onForgotPassword(userId, phoneOrEmail, newPassword) { res ->
                                res.fold(
                                    onSuccess = {
                                        success = "Password updated for ${it.name} (${it.userId}). Please sign in."
                                        isForgotMode = false
                                        password = ""
                                        newPassword = ""
                                    },
                                    onFailure = { err ->
                                        error = err.message ?: "Verification failed"
                                    }
                                )
                            }
                        },
                        enabled = !busy,
                        modifier = Modifier.weight(1f),
                        colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Text("Update Password", fontWeight = FontWeight.Bold)
                    }
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RegisterMemberBottomSheet(
    plans: List<Plan>,
    initialPlanId: String?,
    busy: Boolean,
    onDismiss: () -> Unit,
    onRegister: (RegisterMemberRequest, onError: (String) -> Unit) -> Unit
) {
    var name by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("+91 ") }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var goal by remember { mutableStateOf("Strength & Conditioning") }
    var selectedPlanId by remember { mutableStateOf(initialPlanId ?: plans.firstOrNull()?.id.orEmpty()) }
    var error by remember { mutableStateOf<String?>(null) }

    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Register as New Member", fontWeight = FontWeight.Black, fontSize = 20.sp)
            if (!error.isNullOrBlank()) {
                Text(error!!, color = Rose, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            }
            OutlinedTextField(
                value = name,
                onValueChange = { name = it },
                label = { Text("Full Name *") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = phone,
                onValueChange = { phone = it },
                label = { Text("Mobile Number *") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = email,
                onValueChange = { email = it },
                label = { Text("Email (Optional)") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = password,
                onValueChange = { password = it },
                label = { Text("Create Password *") },
                visualTransformation = PasswordVisualTransformation(),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = goal,
                onValueChange = { goal = it },
                label = { Text("Fitness Goal") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )

            if (plans.isNotEmpty()) {
                Text("Select Plan", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                plans.forEach { p ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        RadioButton(
                            selected = selectedPlanId == p.id,
                            onClick = { selectedPlanId = p.id }
                        )
                        Text("${p.name} (₹${p.price} / ${p.durationDays}d)", fontSize = 13.sp)
                    }
                }
            }

            Button(
                onClick = {
                    error = null
                    if (name.isBlank() || phone.isBlank() || password.isBlank()) {
                        error = "Name, mobile number, and password are required."
                        return@Button
                    }
                    onRegister(
                        RegisterMemberRequest(
                            name = name.trim(),
                            phone = phone.trim(),
                            email = email.trim().ifBlank { null },
                            password = password,
                            planId = selectedPlanId,
                            goal = goal.trim()
                        )
                    ) { msg -> error = msg }
                },
                enabled = !busy,
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                shape = RoundedCornerShape(14.dp)
            ) {
                Text("Create Account", fontWeight = FontWeight.ExtraBold)
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MemberOnboardingSheet(
    member: Member,
    busy: Boolean,
    onDismiss: () -> Unit,
    onSubmit: (String, CompleteOnboardingRequest, onError: (String) -> Unit) -> Unit
) {
    var emergencyName by remember { mutableStateOf(member.emergencyContactName) }
    var emergencyPhone by remember { mutableStateOf(member.emergencyContactPhone) }
    var aadhaarNo by remember { mutableStateOf(member.aadhaarNo) }
    var address by remember { mutableStateOf(member.address) }
    var weightKg by remember { mutableStateOf(member.weightKg?.toString().orEmpty()) }
    var heightCm by remember { mutableStateOf(member.heightCm?.toString().orEmpty()) }
    var restingBpm by remember { mutableStateOf(member.restingBpm?.toString().orEmpty()) }
    var signedName by remember { mutableStateOf(member.name) }
    var healthAccepted by remember { mutableStateOf(false) }
    var termsAccepted by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text("Admission & Health Declaration", fontWeight = FontWeight.Black, fontSize = 20.sp)
            Text(
                "Complete your KYC, physical baseline & health waiver to unlock your Member Pass (${member.id}).",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            if (!error.isNullOrBlank()) {
                Text(error!!, color = Rose, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            }

            OutlinedTextField(
                value = emergencyName,
                onValueChange = { emergencyName = it },
                label = { Text("Emergency Contact Name *") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = emergencyPhone,
                onValueChange = { emergencyPhone = it },
                label = { Text("Emergency Contact Phone *") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = aadhaarNo,
                onValueChange = { aadhaarNo = it },
                label = { Text("Aadhaar Number *") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            OutlinedTextField(
                value = address,
                onValueChange = { address = it },
                label = { Text("Residential Address *") },
                modifier = Modifier.fillMaxWidth()
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(
                    value = weightKg,
                    onValueChange = { weightKg = it },
                    label = { Text("Weight (kg)") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = heightCm,
                    onValueChange = { heightCm = it },
                    label = { Text("Height (cm)") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = restingBpm,
                    onValueChange = { restingBpm = it },
                    label = { Text("BPM") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    modifier = Modifier.weight(0.9f)
                )
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(checked = healthAccepted, onCheckedChange = { healthAccepted = it })
                Text(
                    "I confirm I am medically fit for gym & strength training.",
                    fontSize = 12.sp
                )
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(checked = termsAccepted, onCheckedChange = { termsAccepted = it })
                Text(
                    "I accept Mahabali Gym Rules, Safety & Terms.",
                    fontSize = 12.sp
                )
            }

            OutlinedTextField(
                value = signedName,
                onValueChange = { signedName = it },
                label = { Text("Digital Signature (Full Name) *") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )

            Button(
                onClick = {
                    error = null
                    val w = weightKg.toDoubleOrNull()
                    val h = heightCm.toDoubleOrNull()
                    val bpm = restingBpm.toIntOrNull()
                    if (emergencyName.isBlank() || emergencyPhone.isBlank() || aadhaarNo.isBlank() || address.isBlank()) {
                        error = "Please complete Emergency Contact, Aadhaar, and Address."
                        return@Button
                    }
                    if (w == null || h == null || bpm == null) {
                        error = "Enter valid Weight (kg), Height (cm), and Resting BPM."
                        return@Button
                    }
                    if (!healthAccepted || !termsAccepted || signedName.isBlank()) {
                        error = "Accept Health Declaration, Terms, and sign your name."
                        return@Button
                    }
                    onSubmit(
                        member.id,
                        CompleteOnboardingRequest(
                            emergencyContactName = emergencyName.trim(),
                            emergencyContactPhone = emergencyPhone.trim(),
                            aadhaarNo = aadhaarNo.trim(),
                            address = address.trim(),
                            weightKg = w,
                            heightCm = h,
                            restingBpm = bpm,
                            signedName = signedName.trim()
                        )
                    ) { msg -> error = msg }
                },
                enabled = !busy,
                modifier = Modifier.fillMaxWidth(),
                colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
                shape = RoundedCornerShape(14.dp)
            ) {
                Text("Submit & Unlock Member Pass", fontWeight = FontWeight.ExtraBold)
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}
