package com.mahabaligym.app.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.mahabaligym.app.ui.theme.AmberGold
import com.mahabaligym.app.ui.theme.Obsidian

@Composable
fun AdminWebNoticeScreen(
    adminName: String,
    onSignOut: () -> Unit,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Icon(
            Icons.Rounded.AdminPanelSettings,
            contentDescription = null,
            tint = AmberGold,
            modifier = Modifier.size(56.dp)
        )
        Spacer(Modifier.height(14.dp))
        Text(
            "Admin Console is on Web",
            fontWeight = FontWeight.Black,
            fontSize = 22.sp
        )
        Spacer(Modifier.height(8.dp))
        Text(
            "Signed in as $adminName. Full Admin management (Payroll, GST Expenses, Audit Trail, Staff Creation) lives on the Mahabali Gym Web Dashboard. This mobile app is tailored for Members, Coaches, and Housekeeping.",
            fontSize = 13.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(Modifier.height(20.dp))
        Button(
            onClick = onSignOut,
            colors = ButtonDefaults.buttonColors(containerColor = AmberGold, contentColor = Obsidian),
            shape = RoundedCornerShape(14.dp)
        ) {
            Text("Sign Out & Switch Account", fontWeight = FontWeight.Bold)
        }
    }
}
